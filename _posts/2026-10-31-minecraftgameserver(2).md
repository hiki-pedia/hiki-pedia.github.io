---
title: "두 서버 홈랩에 Kubernetes 도입하기"
excerpt: "컨테이너를 관리하는 Kubernetes가 왜 Docker 안에 있을까? 기존 Docker 환경, 물리 서버 세 대로 구성한 클러스터, kind로 만든 실습 환경을 그림으로 비교한다."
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

Docker로 컨테이너를 실행하고, Kubernetes로 그 컨테이너들을 관리한다고 배웠다. 그런데 막상 서버 2에서 Kubernetes 실습을 시작하려고 보니 Docker 안에 Kubernetes를 띄운다고 한다.

**Kubernetes가 컨테이너를 관리한다면 Kubernetes가 더 위에 있어야 하는 것 아닐까?**

이게 이해되지 않아 기존에 사용하던 Docker 환경부터 다시 그려 봤다. 세 번째 그림까지 볼 때 한 가지만 따라가면 된다. **Docker 바로 아래에 무엇이 연결돼 있는가?**

## 1. 기존에 사용하던 Docker 환경

서버 2에는 Ubuntu가 설치돼 있다. 그 위에서 Docker를 사용해 마인크래프트 서버, FastAPI, PostgreSQL을 각각 컨테이너로 실행하는 경우를 그려 보면 다음과 같다.

![물리 서버 2에서 Ubuntu와 Docker를 거쳐 마인크래프트, FastAPI, PostgreSQL 컨테이너 세 개로 나뉘는 구조]({{ '/assets/images/minecraft/docker-kind-lab/01-docker.svg' | relative_url }})

마인크래프트 쪽을 따라가 보자. Docker가 컨테이너를 하나 실행하고, 그 안에서 마인크래프트 서버 프로그램인 Paper가 돌아간다. FastAPI와 PostgreSQL도 각각 자신의 컨테이너에서 실행된다.

여기까지는 익숙하다. 이 그림에서 Docker 아래에 있는 세 개의 상자는 **각각 하나의 애플리케이션을 실행하는 컨테이너**다.

그런데 이제 세 서비스를 서로 다른 서버에서 실행하고 싶다면 어떻게 될까?

## 2. 물리 서버가 세 대라면 Kubernetes는 무엇을 할까?

서버 A, B, C가 한 대씩 있다고 가정해 보자. 서버 A에는 마인크래프트, 서버 B에는 FastAPI, 서버 C에는 PostgreSQL이 배치된 모습이다.

![Kubernetes가 서버 A, B, C를 관리한다. 각 서버의 Pod 안에 마인크래프트, FastAPI, PostgreSQL 컨테이너가 각각 실행된다.]({{ '/assets/images/minecraft/docker-kind-lab/02-physical-nodes.svg' | relative_url }})

그림에 처음 보는 단위가 두 개 등장한다.

- **노드**(Node)는 Pod가 실행되는 컴퓨터다. 이 그림에서는 물리 서버 A, B, C가 각각 하나의 노드다.
- **파드**(Pod)는 Kubernetes가 함께 배치하고 관리하는 컨테이너 묶음이다. 그림처럼 컨테이너가 하나만 들어갈 수도 있다.

그림 맨 위에 있는 Kubernetes는 세 서버를 관리하는 역할을 나타낸다. 맨 위에 물리 서버가 한 대 더 있다는 의미는 아니다. 이 그림에서는 관리하는 쪽과 실제 프로그램이 실행되는 쪽을 구분하기 위해 제어 영역이 설치된 위치를 생략했다.

예를 들어 FastAPI를 한 개 유지하도록 Deployment를 만들었다고 하자. 서버 B가 멈추면 Kubernetes는 다른 노드에 대체 Pod를 만들 수 있다. 이때 클러스터를 관리하는 부분이 살아 있고, 다른 노드에 FastAPI를 실행할 자원과 필요한 설정이 있어야 한다.

그런데 내 홈랩에서 서버 1은 게임 접속을 전달하는 프록시이자 SSH 점프 서버다. 실습에 사용할 장비는 서버 2 한 대다. **서버 한 대로 위 그림처럼 여러 노드에 Pod를 배치하는 연습을 할 수 있을까?**

## 3. 그래서 등장하는 것이 kind다

[kind](https://kind.sigs.k8s.io/)는 **Kubernetes IN Docker**의 줄임말이다. Docker 컨테이너 하나를 Kubernetes가 사용할 노드 한 대로 만든다고 생각하면 이해하기 쉽다.

서버 2 한 대에서 Docker 컨테이너 세 개를 실행했다고 가정해 보자. 이번에는 각 컨테이너에 다음 역할을 맡긴다.

| Docker가 실행한 컨테이너 | Kubernetes에서 맡은 역할 |
| --- | --- |
| 컨테이너 A · Control Plane | 클러스터의 상태를 관리하고 새 Pod를 어느 노드에 배치할지 결정한다. |
| 컨테이너 B · Worker Node | 마인크래프트 Pod를 실행한다. |
| 컨테이너 C · Worker Node | FastAPI Pod를 실행한다. |

![물리 서버 2의 Ubuntu와 Docker 아래에 컨테이너 A, B, C가 있다. A의 Control Plane이 B와 C를 관리하고 두 Worker Node의 Pod에서 마인크래프트와 FastAPI가 실행된다.]({{ '/assets/images/minecraft/docker-kind-lab/03-kind-cluster.svg' | relative_url }})

그림을 두 번에 나눠 읽어 보자.

**먼저 Docker에서 내려오는 실선을 따라가면** 컨테이너 A, B, C 세 개가 보인다. Docker가 세 컨테이너를 모두 실행했다. A가 B와 C를 만든 것은 아니다.

**이번에는 A에서 내려오는 점선을 따라가면** B와 C가 보인다. A에서 실행 중인 Kubernetes 제어 영역이 두 워커 노드를 관리한다. B와 C에서는 각각 Pod가 실행되고, 그 안에서 실제 애플리케이션이 돌아간다.

첫 번째 그림과 비교하면 차이가 보인다. 처음에는 Docker 아래에 마인크래프트, FastAPI, PostgreSQL이 있었다. 지금은 그 자리에 **서버 역할을 하는 컨테이너 세 개**가 있다.

물리 서버는 여전히 한 대다. Kubernetes 입장에서는 노드가 세 개다.

## 4. 그러면 Pod 안에도 Docker가 있는 걸까?

세 번째 그림의 왼쪽 아래를 보면 컨테이너 B 안에 Pod가 있고, 그 안에 마인크래프트 컨테이너가 또 있다. 여기서 바깥쪽과 안쪽에 모두 ‘컨테이너’라는 이름이 붙어 있어 헷갈렸다.

| 구분 | 바깥쪽 컨테이너 B | 안쪽 마인크래프트 컨테이너 |
| --- | --- | --- |
| 맡은 역할 | 워커 노드 한 대 | 게임 서버 프로그램 실행 |
| 실행하는 주체 | 서버 2의 Docker | 워커 노드 안의 containerd |
| 안에서 실행되는 것 | 노드를 관리하는 kubelet, 컨테이너를 실행하는 containerd 등 | Paper |

Kubernetes가 마인크래프트 Pod를 B에 배치하면, B에서 동작하는 kubelet이 이를 확인하고 containerd에 컨테이너 실행을 요청한다. 그 컨테이너 안에서 Paper가 시작된다. Pod 안에 Docker를 한 번 더 설치할 필요는 없다.

처음에 그렸던 위아래 관계를 두 질문으로 나누니 정리가 됐다.

- **실습용 노드 세 개를 누가 실행했나?** 서버 2의 Docker다.
- **그 노드에 어떤 Pod를 배치할지 누가 결정하나?** Kubernetes다.

## 5. 내 서버에는 꼭 kind가 필요할까?

서버 2의 Ubuntu에 Kubernetes를 직접 설치해도 된다. 이 경우에는 서버 2 자체가 노드가 된다. kind를 선택하면 서버 2 안에 실습용 노드를 만들고, 실습이 끝나면 그 환경을 따로 정리할 수 있다.

| 비교 항목 | kind로 구성 | 물리 서버에 직접 설치 |
| --- | --- | --- |
| 노드 역할 | Docker 컨테이너 | 물리 서버 자체 |
| 서버 한 대에서 실습 | 여러 노드의 배치와 관리 연습 가능 | 그 서버를 하나의 노드로 사용 |
| 연습하기 좋은 내용 | Pod 배치, 교체, 서비스 연결 | 호스트 설정, 노드 구성, 실제 장비 간 통신 |

**세 번째 그림은 원리를 이해하기 위해 그린 3노드 예시다.** 내가 서버 2에서 처음 구성한 환경은 아래처럼 노드가 하나다.

![서버 2의 Docker가 kind 노드 컨테이너 하나를 실행한다. 한 노드에서 제어 영역과 시험용 Paper Pod가 함께 동작한다.]({{ '/assets/images/minecraft/docker-kind-lab/04-single-node.svg' | relative_url }})

한 노드 안에서 제어 영역과 시험용 Paper가 함께 동작한다. 운영 중인 Calmland의 Paper는 이 실습 환경 밖에서 계속 실행했다. 처음 확인하려던 것은 Pod를 교체해도 저장한 파일을 다시 읽을 수 있는지였다. 이 실험에는 노드 한 개로 충분했다.

## 6. 노드를 세 개 만들면 서버 2가 꺼져도 복구될까?

다시 세 번째 그림으로 돌아가 보자. 이번에는 집에 있는 서버 1까지 함께 그렸다.

![서버 1은 별도의 점프 서버다. 제어 영역과 워커 노드 두 개가 모두 물리 서버 2의 Docker 안에 있다.]({{ '/assets/images/minecraft/docker-kind-lab/05-host-failure.svg' | relative_url }})

왼쪽의 서버 1과 오른쪽의 서버 2 사이에 관리 관계를 나타내는 선이 없다. 서버 1이 켜져 있더라도 이 클러스터에 속한 노드는 아니다.

그렇다면 그림에서 상자를 하나씩 지워 보자.

| 멈춘 대상 | 남아 있는 구성으로 할 수 있는 일 |
| --- | --- |
| 마인크래프트 컨테이너 | 노드가 정상이라면 kubelet이 재시작 정책에 따라 컨테이너를 다시 실행할 수 있다. |
| 마인크래프트 Pod | 해당 Pod를 관리하던 컨트롤러가 새 Pod를 만들 수 있다. |
| Worker Node 1 | 제어 영역이 살아 있으므로 자원과 저장소 조건이 맞으면 Worker Node 2에 대체 Pod를 배치할 수 있다. |
| 유일한 Control Plane | 워커의 기존 컨테이너는 계속 실행될 수 있지만 다른 노드로 새 Pod를 배치하기 어렵다. |
| 물리 서버 2 | 제어 영역과 두 워커가 모두 멈춘다. 새 Pod를 배치할 주체도 실행할 노드도 남지 않는다. |

서버 2의 전원을 끄는 순간 오른쪽 상자 전체가 사라진다. **노드를 세 개 만들었어도 전원 버튼은 하나다.** 이 구성에서 서버 2는 단일 장애점(SPOF)이다. 같은 물리 서버 한 대에 Kubernetes를 직접 설치해도 이 문제는 남는다.

## 7. 서버 1에서 Paper를 다시 실행하면 기존 월드도 돌아올까?

이번에는 서버 1도 클러스터에 참여한다고 가정하자. 서버 1에서 제어 영역이 정상적으로 동작하고, 서버 2가 꺼진 뒤 서버 1에 새 Paper를 띄울 자원도 충분하다. 다만 기존 월드는 서버 2의 SSD에만 저장돼 있다.

처음에는 새 Pod가 실행되면 게임도 그대로 이어 갈 수 있다고 생각했다. 그런데 서버 1이 내려받은 Paper 이미지에는 플레이어가 어제 지은 건물이나 인벤토리 기록이 들어 있지 않다. 빈 저장 공간으로 시작하면 새 월드가 만들어질 수 있고, 서버 2의 저장 공간을 반드시 연결해야 한다면 Pod가 시작되지 못할 수도 있다.

이전에 서버 2에서 직접 확인한 결과를 다시 보면 차이가 분명해진다.

| 단일 노드에서 확인한 항목 | 결과 |
| --- | --- |
| Pod 삭제 후 자동 재생성 | UID가 다른 새 Pod가 실행됐다. |
| 기존 파일 확인 | 새 Pod에서 같은 PVC를 사용해 파일을 읽었다. |
| 삭제 요청부터 파일 재확인까지 | **31.19초** |
| 당시 운영 Paper | healthy · TPS 20 |

PVC는 Pod가 저장 공간을 요청할 때 쓰는 자원이다. 당시 파일은 계속 서버 2의 kind 노드 안에 있었고, 새 Pod가 같은 저장 공간을 다시 사용했다. 다른 서버로 데이터를 복사한 적은 없다.

따라서 31.19초 동안 확인한 것은 **같은 노드에서 Pod가 바뀐 뒤 기존 파일을 다시 읽는 과정**이다. 서버 2를 잃고도 다른 장비에서 월드를 복원할 수 있는지는 별도로 확인해야 한다.

## 8. 그럼 백업은 어디에 두어야 할까?

### 원본과 백업을 서버 2에 함께 두는 경우

![서버 2 아래에 마인크래프트 원본과 백업 데이터가 함께 있다.]({{ '/assets/images/minecraft/docker-kind-lab/06-local-backup.svg' | relative_url }})

실수로 원본 파일을 지웠다면 같은 서버에 둔 백업본이 도움이 된다. 하지만 원본과 백업본이 같은 SSD에 있고 그 SSD가 완전히 손상되면 두 파일을 함께 잃는다. 전원만 꺼졌다면 디스크에 데이터가 남아 있을 수도 있다.

### 서버 2에서 서버 1로 백업하는 경우

![서버 2에 있는 마인크래프트 원본을 서버 1에 주기적으로 백업한다.]({{ '/assets/images/minecraft/docker-kind-lab/07-remote-backup.svg' | relative_url }})

서버 1에 새벽 3시 기준의 백업본이 있고 오후 5시에 서버 2의 SSD가 완전히 손상됐다고 가정해 보자. 서버 1에 남은 최신 백업본으로 복원하면 새벽 3시 이후 **14시간의 변경 사항**을 잃는다. 앞선 그림처럼 백업본도 망가진 SSD에만 있었다면 새벽 3시로 돌아갈 수도 없다.

여기서 운영자가 정할 목표가 두 가지다. 얼마나 오래된 상태까지 되돌아가도 되는지가 **RPO**이고, 장애가 난 뒤 얼마 안에 플레이어가 다시 게임에 들어올 수 있어야 하는지가 **RTO**다. 위의 14시간은 예시에서 잃은 변경분의 시간 범위다.

그런데 내 서버 두 대는 같은 집에 있다. 인터넷 회선이 끊기면 외부 접속이 막히고, 집 전체가 정전되면 두 서버가 함께 멈춘다. 두 경우 모두 데이터가 곧바로 사라지는 것은 아니다. 반면 화재로 두 장비를 모두 잃는 상황까지 대비하려면 집 밖에도 복원 가능한 사본이 있어야 한다.

이처럼 하나의 장애에 함께 영향을 받는 범위를 **장애 도메인**이라고 한다. 두 서버는 각자의 SSD를 쓰지만 집 전체의 정전 앞에서는 한 묶음이다.

## 🔍 Why Notes

Why **Kubernetes가 컨테이너를 관리하는데 왜 Docker 안에서 실행할까?**<br>
kind가 Docker 컨테이너를 노드로 사용하기 때문이다. Docker가 노드를 실행하면 Kubernetes는 그 노드 위에 Pod를 배치한다.

Why **처음부터 물리 서버 두 대를 모두 사용하지 않았나?**<br>
Pod 교체와 파일 보존은 한 노드에서도 확인할 수 있다. 서버 1은 프록시와 점프 서버 역할을 유지하고, 서버 2에서 실습을 시작했다.

Why **마인크래프트 서버가 복구됐다고 판단하려면 무엇을 확인해야 할까?**<br>
새 Pod에서 Paper가 뜨는 것까지 확인했다면 다음에는 실제로 접속해 봐야 한다. 어제 지은 건물이 같은 좌표에 있고 인벤토리의 아이템도 남아 있어야 원래 하던 게임을 이어 갈 수 있다.

## 참고 자료

- [kind 공식 문서 · Kubernetes IN Docker](https://kind.sigs.k8s.io/) · [여러 노드 구성하기](https://kind.sigs.k8s.io/docs/user/quick-start/#configuring-your-kind-cluster)
- [Kubernetes · 파드](https://kubernetes.io/ko/docs/concepts/workloads/pods/) · [자가 복구](https://kubernetes.io/docs/concepts/architecture/self-healing/) · [퍼시스턴트 볼륨](https://kubernetes.io/docs/concepts/storage/persistent-volumes/)
- [AWS Well-Architected · 복구 목표 RPO와 RTO](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/disaster-recovery-dr-objectives.html)
