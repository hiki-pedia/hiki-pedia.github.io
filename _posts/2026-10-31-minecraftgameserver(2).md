---
title: "두 서버 홈랩에 Kubernetes 도입하기"
excerpt: "서버 2에서 Pod를 지우고 31.19초 뒤에 같은 파일을 읽었다. 서버 2의 전원을 꺼도 월드는 살아남을까? kind 실험을 바탕으로 Pod 교체, 서버 장애, 백업 복원의 차이를 정리했다."
categories:
  - projects
  - infrastructure
tags:
  - linux
  - docker
  - minecraft
  - performance
  - backup
  - prometheus
  - grafana
  - kubernetes
  - kind
toc: true
author_profile: false
sidebar:
  nav: "docs"
published: true
project_group: operations
project_order: 5
permalink: /projects/minecraft-kubernetes-lab/
project_topic: minecraft
project_list_title: "Kubernetes 도입"
---

서버 2에서 시험용 Pod 하나를 지웠다. **31.19초 뒤, 새 Pod에서 이전 Pod가 남긴 파일을 읽었다.**

여기서 한 가지 의문이 들었다. **Pod 대신 서버 2의 전원을 끄면, 누가 새 Pod를 만들고 어디서 월드를 읽어 올까?**

두 서버에서 운영하는 웹, 데이터 수집 작업, 게임 서버를 같은 방식으로 배포하고 복구하고 싶었다. Docker Compose로도 한 서버에 여러 컨테이너를 띄울 수 있다. Kubernetes를 도입할 이유가 있는지 판단하려면 우선 이번 실험에서 무엇이 살아남았는지부터 따져 봐야 했다.

## 서버는 두 대인데 왜 한 대만 썼을까?

![운영 게임 접속은 서버 1의 프록시에서 서버 2의 운영 Paper로 이어진다. 시험용 kind는 서버 2에서 운영 Paper와 별도로 실행한다.]({{ '/assets/images/minecraft/kubernetes-layout.svg' | relative_url }})

플레이어가 Calmland에 접속하면 서버 1의 프록시가 연결을 서버 2의 Paper로 전달한다. Paper는 마인크래프트 서버 프로그램이다. 서버 1은 관리자가 서버 2에 SSH로 접근할 때 거치는 점프 서버이기도 하다.

운영 월드에 영향을 주지 않으려고 서버 2에 시험 환경을 따로 만들었다. 이번 실험에서 **Kubernetes에 참여한 노드는 한 개**다. 서버 1은 게임 연결을 전달하지만, 서버 2가 꺼졌을 때 대신 Pod를 실행할 준비는 되어 있지 않다. 두 환경이 서버 2의 CPU와 메모리를 함께 쓰기 때문에 실험 중에는 운영 Paper의 상태도 확인했다.

## 컨테이너를 관리하는 Kubernetes가 왜 Docker 안에 있을까?

평소에는 Docker로 Paper를 실행했다. 이번에는 Docker로 **Paper를 실행할 서버 역할의 컨테이너**를 먼저 띄웠다. 이 일을 해 주는 도구가 [kind](https://kind.sigs.k8s.io/docs/user/quick-start/)다.

![서버 2의 Docker가 kind 노드 컨테이너 하나를 실행한다. 그 안에서 제어 영역이 Pod를 관리하고 containerd가 Pod의 Paper 컨테이너를 실행한다.]({{ '/assets/images/minecraft/kubernetes-kind.svg' | relative_url }})

Kubernetes에서 Pod가 배치되는 컴퓨터를 **노드(Node)**라고 부른다. 물리 서버나 가상 머신이 노드가 될 수 있고, 이번에는 Docker 컨테이너 하나가 그 역할을 맡았다.

이 노드 안에서 Kubernetes의 제어 영역이 어떤 Pod가 필요한지 판단하고 배치할 노드를 정한다. 노드의 관리 프로그램인 kubelet은 그 지시에 따라 containerd에 컨테이너 실행을 요청한다. **Pod는 Kubernetes가 하나 이상의 컨테이너를 함께 배치하고 관리하는 단위**다. 이 실험에서 Pod 안에 담은 애플리케이션이 Paper다.

같은 서버에 kind 노드를 세 개 만들면 노드 사이에 Pod를 배치하는 연습도 할 수 있다. 그래도 전원 플러그는 하나다. 서버 2를 끄면 세 노드가 모두 멈춘다. 단일 노드라면 서버 2에 Kubernetes를 직접 설치해도 이 한계는 같다.

## Pod를 지우면 파일도 사라질까?

시험용 Pod에서 저장소에 파일을 남긴 다음 Pod 삭제를 요청했다. 새로 생긴 Pod의 식별자(UID)를 비교하고, 같은 경로에서 기존 파일을 읽어 봤다.

![기존 Pod A가 쓴 파일을 UID가 다른 Pod B에서 읽었다. 두 Pod는 같은 PVC로 같은 저장 공간을 사용했다. 삭제 요청부터 파일 재확인까지 31.19초가 걸렸다.]({{ '/assets/images/minecraft/kubernetes-pod-recovery.svg' | relative_url }})

| 확인 항목 | 관찰 결과 |
| --- | --- |
| Pod 교체 | 새 Pod가 자동으로 생성됐고 UID가 달라졌다. |
| 파일 보존 | 새 Pod에서 이전에 저장한 파일을 읽었다. |
| 삭제 요청부터 파일 재확인까지 | **31.19초** |
| 같은 시점의 운영 Paper | healthy · TPS 20 |

두 가지가 각각 제 역할을 했다. 먼저 Pod를 관리하는 컨트롤러가 필요한 개수를 맞추기 위해 새 Pod를 만들었다. 직접 만든 단독 Pod를 지우면 이렇게 대신 만들어 줄 컨트롤러가 없을 수 있다.

파일이 남은 이유는 **새 Pod도 같은 저장 공간을 사용했기 때문**이다. PVC는 Pod가 저장 공간을 요청하는 문서에 가깝고, PV는 그 요청에 연결된 저장 공간을 Kubernetes에서 표현한 자원이다. 이 실험에서는 Pod를 바꿔도 PVC와 그 뒤의 저장 공간이 그대로 남았다. PVC를 만들었다고 다른 서버에 파일이 한 벌 더 생기지는 않는다.

처음 실행이 지연됐을 때는 이벤트에서 노드 배정, PVC 연결, 이미지 준비 상태를 살폈다. 교체 과정에서는 이전 Pod가 종료되는 시간과 새 Pod가 시작되는 시간이 겹쳤다. 이 기록만으로 두 프로세스가 동시에 파일을 썼다고 단정할 수는 없다. 실제 월드를 옮기기 전에는 **한 시점에 Paper 프로세스 하나만 월드에 쓰는지** 확인해야 한다.

## 시험용 Paper에는 어떻게 접속했을까?

![Mac에서 서버 1을 거쳐 서버 2로 SSH 접속했다. 서버 2에서 Service를 지정해 포트 포워딩을 열고 선택된 paper-0에 연결했다.]({{ '/assets/images/minecraft/kubernetes-paper-access.svg' | relative_url }})

시험용 Paper를 외부에 공개할 필요는 없었다. 클러스터 안에서 사용할 주소를 제공하는 ClusterIP 타입의 Service를 만들고, Mac에서 서버 1을 거쳐 서버 2에 SSH로 접속했다. 서버 2에서는 `kubectl port-forward`에 Service를 지정해 대상 Pod인 `paper-0`에 연결했다.

여기에는 주의할 점이 있다. Service의 주소는 유지돼도 포트 포워딩은 선택된 Pod가 종료되면 끊긴다. 새 Pod에 연결하려면 포트 포워딩을 다시 시작해야 한다. 그래서 접속이 끊겼을 때는 Paper와 터널 중 어느 쪽이 멈췄는지 구분해야 한다.

| 확인한 것 | 아직 확인하지 않은 것 |
| --- | --- |
| Pod Ready, PVC Bound, Paper 26.3 상태 응답 | 실제 로그인, 교체 후 월드와 플레이어 상태 보존, 백업 복원 |

**31.19초는 파일을 다시 읽기까지 걸린 시간이다.** 플레이어가 다시 로그인해 자신이 지은 건물을 볼 수 있을 때까지 걸린 시간은 아직 측정하지 않았다.

## 서버 2가 꺼지면 누가 월드를 복구할까?

현재 구성에서 서버 2가 꺼지면 Pod를 다시 만들 제어 영역과 실행할 노드가 함께 멈춘다. 시험 파일도 그 서버의 kind 노드 안에 있어 서버 1에서는 바로 읽을 수 없다. 전원을 다시 켰을 때 디스크가 멀쩡하다면 데이터는 남아 있을 수 있다.

그렇다면 서버 1에도 Kubernetes를 설치하고 같은 클러스터에 참여시키면 될까? 서버 1에 정상 동작하는 제어 영역이 있고 새 Pod를 실행할 여유도 있다고 가정해 보자. 그래도 **서버 2의 SSD에만 있는 월드**를 서버 1에서 어떻게 읽을지가 남는다. 저장소가 서버 2에 묶여 있으면 새 Pod가 시작조차 못 할 수 있다.

![백업 위치별로 대비할 수 있는 장애가 달라진다. 같은 SSD의 사본은 디스크 고장에 취약하고 서버 1의 사본은 집 전체 사고에 취약하다. 외부 사본은 별도 장소에 남는다.]({{ '/assets/images/minecraft/kubernetes-backup.svg' | relative_url }})

원본과 백업본의 위치를 바꿔 가며 어떤 장애에 대응할 수 있을지 정리했다. 아래 표는 장애를 가정한 설계 비교다.

| 장애 상황 | 서비스와 데이터에 생기는 일 |
| --- | --- |
| Pod만 삭제 | 이번 실험에서는 새 Pod가 기존 파일을 읽었다. |
| 원본과 백업본이 든 SSD가 완전히 손상 | 같은 SSD의 두 사본을 모두 잃는다. 서버 1에 복사해 둔 정상 백업본이 있다면 그 시점으로 복원할 수 있다. |
| 집 인터넷 회선 단절 | 외부 접속이 끊긴다. 로컬 디스크의 월드가 사라지는 것은 아니다. |
| 집 전체 정전 | 두 서버가 함께 멈춘다. 전원 복구 후 자동 기동 여부와 마지막 저장 상태를 확인해야 한다. |
| 화재로 두 서버 모두 소실 | 집 밖에 보관한 정상 백업본이 있어야 월드를 되살릴 수 있다. |

하나의 사고로 함께 영향을 받는 범위를 **장애 도메인**이라고 한다. 두 서버는 서로 다른 SSD를 쓰지만 같은 집의 전원과 인터넷 회선을 공유한다. 서버 1에 백업을 두면 서버 2의 디스크 고장에는 대비할 수 있다. 집 전체가 피해를 입는 사고까지 고려한다면 외부 사본도 필요하다.

## 새벽 3시에 백업하고 오후 5시에 장애가 났다면?

서버 1에 새벽 3시 기준의 정상 백업본이 하나 있고, 오후 5시에 서버 2의 원본 디스크가 완전히 손상됐다고 가정했다. 더 최근의 기록이 없다면 **14시간 동안 플레이어들이 만든 변경 사항**을 잃는다.

![가정한 사례에서 03시 백업과 17시 장애 사이의 14시간은 잃을 수 있는 변경 범위다. 장애 이후 실제로 다시 플레이할 수 있기까지의 시간은 별도로 잰다.]({{ '/assets/images/minecraft/kubernetes-recovery-time.svg' | relative_url }})

이 사례에서 운영자가 미리 정해야 할 질문은 두 가지다.

- **RPO(복구 시점 목표)** — 플레이어가 지은 건물이 최대 몇 분 전 상태로 되돌아가도 되는가?
- **RTO(복구 시간 목표)** — 장애가 난 뒤 몇 분 안에 플레이어가 기존 월드에 다시 들어올 수 있어야 하는가?

14시간은 이 사례에서 잃게 되는 작업 구간이다. 허용할 수 있는 손실을 10분으로 정했다면 RPO는 10분이고, 하루 한 번 백업하는 방식으로는 그 목표를 지킬 수 없다. 오후 5시 5분까지 다시 플레이할 수 있어야 한다고 정하면 RTO는 5분이다. 이 목표를 지킬 수 있는지는 직접 재 봐야 한다. 백업본을 찾아 복원하고 Paper를 띄운 뒤 실제로 접속하는 시간까지 포함해야 한다.

## 서비스마다 복구를 어떻게 확인할까?

| 서비스 | 중단 시 영향 | 복구를 확인하는 기준 |
| --- | --- | --- |
| Calmland 웹 | 페이지를 열 수 없다. | 요청한 페이지에서 정상 상태 코드와 예상한 본문을 받는다. |
| ChartMaster Airflow | 예약 수집과 예측 갱신이 밀린다. | 누락 거래일의 원본 데이터를 채우고 최신 예측 결과를 생성한다. |
| Minecraft Paper | 플레이어의 연결이 끊긴다. | 기존 월드에 재접속해 건축물과 플레이어 상태를 확인한다. |

ChartMaster는 AWS와 Airflow를 익히기 위해 만든 프로젝트다. 스케줄러가 다시 실행돼도 장애 중 빠진 거래일이 있으면 수집과 예측이 끝났다고 보기 어렵다. 그래서 최신 예측 결과가 만들어질 때까지 확인하기로 했다.

## 다음 실습 · 웹 응답은 언제 돌아올까?

![Calmland 시험 웹에 일정한 간격으로 요청을 보낸다. 삭제 요청, 기존 Pod의 마지막 응답, 새 Pod의 Ready와 첫 정상 응답을 구분해 기록한다.]({{ '/assets/images/minecraft/kubernetes-web-rehearsal.svg' | relative_url }})

첫 비교 대상은 Calmland 웹이다. 운영 웹과 분리한 시험 인스턴스를 준비하고, Compose와 Kubernetes에서 같은 이미지와 같은 수의 인스턴스를 사용한다. 한 번에 한 조건만 바꿔야 어디서 차이가 났는지 알 수 있다.

1. **응답한 인스턴스를 구분한다.** 응답에 호스트 이름이나 인스턴스 ID를 넣고 일정한 간격으로 같은 페이지를 요청한다.
2. **프로세스 종료와 배포 단위 삭제를 구분한다.** 두 환경에서 같은 방식으로 앱 프로세스를 종료해 재시작 동작을 비교한다. 별도 실험으로 Compose 컨테이너와 Kubernetes의 관리 대상 Pod를 각각 삭제해 자동 재생성 여부를 본다.
3. **클라이언트와 서버 양쪽에서 기록한다.** 장애 주입 시각, 실패한 요청 수, 첫 정상 응답, 새 인스턴스의 첫 정상 응답을 남긴다. Kubernetes에서는 새 Pod가 Ready가 된 시각도 기록한다.
4. **자동 복구되지 않은 경우도 기록한다.** 관찰 시간과 재시작 정책을 명시하고, 수동으로 복구한 시각을 별도로 남긴다.

삭제 요청 직후에도 종료 중인 기존 Pod가 정상 응답을 줄 수 있다. 이때 첫 번째 성공만 보고 복구가 끝났다고 기록하면 실제로 어느 인스턴스가 요청을 처리했는지 놓친다. 반대로 실패한 요청이 한 건도 없었다면 요청 간격도 함께 적어 두어야 한다. 관찰 사이에 짧은 중단이 있었을 가능성이 있기 때문이다.

## 🔍 Why Notes

**Why · 두 서버에 Kubernetes를 도입하려는 이유는?**<br>
웹, 수집 작업, 게임 서버의 배포 절차를 통일하고 장애가 났을 때 어디까지 자동으로 복구되는지 확인하고 싶었다. 다음 웹 실험에서는 Compose로도 같은 결과를 얻을 수 있는지 비교할 계획이다.

**Why · 같은 서버에서 kind 노드만 늘리면 안 될까?**<br>
노드 사이의 배치와 교체를 연습하기에는 좋다. 다만 물리 서버의 전원이 꺼지면 노드가 모두 멈춘다. 서버 장애에 대비하려면 다른 장비에서도 클러스터를 제어하고 Pod를 실행할 수 있어야 한다.

**Why · PVC가 있는데 백업도 필요할까?**<br>
이번에 새 Pod가 읽은 것은 기존 디스크에 남아 있던 파일이다. 그 디스크를 잃는 상황에 대비하려면 별도 장치에 정상 사본을 두고 실제로 복원해 봐야 한다.

**Why · 31.19초를 게임 서버 복구 시간으로 쓰지 않았나?**<br>
마지막으로 확인한 동작이 파일 읽기였기 때문이다. 게임 서버의 복구 시간을 기록할 때는 플레이어가 다시 접속해 자신이 지은 건물 앞에 서는 순간까지 재려고 한다.

## 참고 자료

- [kind · Quick Start](https://kind.sigs.k8s.io/docs/user/quick-start/)
- [Kubernetes · Pod의 생명주기](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/) · [퍼시스턴트 볼륨](https://kubernetes.io/docs/concepts/storage/persistent-volumes/)
- [Kubernetes · Service](https://kubernetes.io/docs/concepts/services-networking/service/) · [kubectl port-forward](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_port-forward/)
- [Kubernetes · 여러 가용 영역에서 운영하기](https://kubernetes.io/docs/setup/best-practices/multiple-zones/)
- [AWS Well-Architected · 재해 복구 목표](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/disaster-recovery-dr-objectives.html)
