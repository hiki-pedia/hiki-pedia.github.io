---
title: "서버 운영 중 만난 문제와 로그 확인 기록"
excerpt: "알림이 오거나 문제가 생겼을 때, 어떤 로그를 확인했고 무엇을 알게 됐는지 짧게 기록한다."
categories:
  - projects
  - infrastructure
tags:
  - minecraft
  - sre
  - prometheus
  - grafana
  - docker
  - troubleshooting
toc: true
author_profile: false
sidebar:
  nav: "docs"
published: true
project_group: operations
project_order: 7
project_topic: minecraft
project_list_title: "서버 운영: 문제와 로그 확인 기록"
permalink: /projects/calmland-operations-check/
---

서버를 운영하다가 알림이 오거나 문제가 생기면, 직접 로그를 찾아보고 확인한 내용을 이 글에 하나씩 남기려고 한다. 명령어를 전부 정리하기보다는 **무슨 문제가 있었고, 무엇을 봤고, 어떻게 판단했는지** 기록하는 용도다.

Prometheus는 상태를 숫자로 수집하고 Grafana는 그래프와 알림으로 보여준다. 게임 로그에서는 그 시간에 서버가 실제로 무엇을 했는지 확인한다. 두 기록을 같은 시각으로 맞춰 보는 게 시작이다.

## 1. 지표 수집 실패 알림

### 발생한 문제

Discord에 **Minecraft 지표 수집 실패** 알림이 왔다. 잠시 뒤 복구 알림도 왔지만, 게임이 갑자기 꺼졌던 건지 알림만으로는 알 수 없었다.

### 확인과 해결

먼저 Grafana Explore에서 아래 쿼리를 실행하고, 시간 범위를 **12월 5일 16:50~17:30(KST)**으로 맞췄다.

```promql
up{job="minecraft"}
```

`1`은 수집 성공, `0`은 실패다. 17:02경 내려갔다가 17:06경 돌아왔고, 17:08~17:10경 다시 한 번 끊겼다.

다음으로 서버2에서 같은 날짜의 게임 로그를 확인했다.

```bash
cd ~/nostos-runtime/seed-compare-a-263-20261016

zgrep -H -E \
  'Stopping server|Started Prometheus metrics endpoint|Done \(' \
  logs/2026-12-05-*.log.gz
```

이 로그는 UTC이므로 한국 시각으로 읽을 때 9시간을 더했다. `Stopping server`는 종료 시작, `Started Prometheus metrics endpoint`는 수집 기능 시작, `Done`은 게임 기동 완료다.

| 한국 시각 | 확인한 내용 |
| --- | --- |
| 17:01:36 | 게임 서버 종료 시작 |
| 17:05:50 | 지표 제공 기능 시작 |
| 17:08:17 | 다시 종료 |
| 17:10:25 | 지표 제공 기능 재시작 |

배포·백업 기록과 비교하니 첫 중단은 업데이트 배포, 두 번째는 배포 후 백업 작업과 일치했다. **예상하지 못한 장애가 아니라 계획된 종료·재시작이었다.** 이미 수집도 복구돼 추가 재시작은 하지 않았다.

### 알게 된 점

수집 실패만으로 게임 서버 장애라고 단정할 수는 없다. **그래프로 끊긴 구간을 찾고, 같은 시각의 로그와 작업 기록을 맞추면 중단 이유를 좁힐 수 있다.** 이번처럼 정상 종료인지, 별도 오류가 있었는지도 구분할 수 있다.
