---
title: "Minecraft(2): 탐험하고 정착하는 Calmland, 지금은 이렇게 운영하고 있다"
excerpt: "탐험으로 시작한 서버에 마을과 경제, 농부 일꾼을 더했다. 현재 운영 중인 Calmland의 모습과 직접 만든 기능을 사진으로 정리했다."
categories:
  - projects
  - infrastructure
tags:
  - minecraft
  - paper
  - towny
  - sqlite
toc: true
author_profile: false
sidebar:
  nav: "docs"
published: true
project_group: development
project_order: 4
permalink: /projects/calmland-worker-redesign/
project_topic: minecraft
project_list_title: "Minecraft(2): 탐험하고 정착하는 Calmland, 지금은 이렇게 운영하고 있다"
---

## 사용 기술

Paper 플러그인은 게임 안에서 명령어와 메뉴, 보상 같은 동작을 추가하는 서버 프로그램이다. Towny는 마을 영토와 구성원 권한을 관리하고, Citizens는 움직이는 사람 형태의 NPC를 만드는 데 사용했다. 캄 거래와 일꾼 상태는 파일 형태의 데이터베이스인 SQLite에 저장한다.

홈페이지는 Markdown으로 안내를 작성하고 웹페이지로 만드는 VitePress를 사용했다. 게임 기능과 홈페이지를 나눠 관리하되, 유저에게 보여주는 규칙과 가격은 서로 맞추고 있다.

[앞선 글]({{ '/projects/calmland-next-direction/' | relative_url }})에서는 서버에 접속한 다음에도 계속할 이유가 필요하다고 적었다. 탐험하고 장비를 맞춰 드래곤을 잡는 것도 좋지만, 그 뒤에 돌아와서 할 일이 있었으면 했다.

그래서 마을을 만들고, 생산물을 팔고, 일꾼에게 농사를 맡기는 흐름을 더했다. 이제는 테스트 서버에만 있던 기능을 운영 서버로 옮겼고, 따로 흩어져 있던 안내도 [Calmland 공식 홈페이지](https://calmland.duckdns.org/)에 모았다. 이번 글은 지금 서버에서 무엇을 할 수 있는지 사진으로 정리한 소개에 가깝다.

## 탐험하다가 마음에 드는 곳에 정착하기

Calmland는 Minecraft Java 26.3 서바이벌 서버다. 난이도는 보통이고, 정품 계정으로 접속한다. 클라이언트 모드를 따로 설치할 필요는 없으며 서버에서 제공하는 리소스팩으로 메뉴와 NPC 외형을 표시한다.

처음부터 원했던 건 멀리 이동하지 않아도 여러 풍경을 볼 수 있는 월드였다. 원점 반경 2,000블록 안에서 오버월드 바이옴 56종 중 55종의 위치를 확인한 시드를 사용했다. 벚꽃 숲에서 집을 짓다가 설산이나 정글로 떠나는 식으로, 다음 목적지가 너무 멀지 않았으면 했다.

<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/biom.webp' | relative_url }}" alt="여러 바이옴이 가까이 모여 있는 Calmland의 풍경" loading="lazy">
  <figcaption>여러 바이옴이 가까이 모여 있는 Calmland의 풍경</figcaption>
</figure>

탐험할 이유도 조금 더 만들었다. 공개 건축 리소스를 활용해 사막 신전, 정글 사원, 선박, 얼음 요새를 배치하고 주변 지형과 보상을 다듬었다. 자연 생성 구조물과 직접 추가한 탐험 장소를 함께 돌아볼 수 있다. 개인 보상 대상으로 설정한 상자·통은 다른 사람이 먼저 방문했더라도 각자 보상을 받을 수 있다.

<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/dessert.webp' | relative_url }}" alt="사막에서 만나는 탐험 신전" loading="lazy">
  <figcaption>사막에서 만나는 탐험 신전</figcaption>
</figure>
<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/jungle.webp' | relative_url }}" alt="정글 속 탐험 사원" loading="lazy">
  <figcaption>정글 속 탐험 사원</figcaption>
</figure>
<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/ship.webp' | relative_url }}" alt="바다에 배치한 탐험 선박" loading="lazy">
  <figcaption>바다에 배치한 탐험 선박</figcaption>
</figure>
<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/ice.webp' | relative_url }}" alt="얼음 테마의 탐험 요새" loading="lazy">
  <figcaption>얼음 테마의 탐험 요새</figcaption>
</figure>

## 처음 들어오면 선물부터, 자주 쓰는 기능은 Shift+F로

처음에는 `/선물`로 시작 아이템을 받고 `/지도`로 주변을 확인하면 된다. 고양이 한 마리와 늑대 두 마리도 계정당 한 번 지급한다. 오버월드에서 움직이기 시작하면 안전한 곳에 나타나도록 했다. 혼자 시작해도 함께 다닐 친구는 있었으면 했다.

기능이 늘어날수록 명령어도 많아졌다. 전부 외우게 하는 건 불편해서 자주 쓰는 기능은 **Shift+F 통합 메뉴**로 모았다. 상점, 내 마을, 지갑·은행, 일꾼 관리로 이어지고 시설 아이콘도 같은 분위기로 맞췄다.

<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/shift.webp' | relative_url }}" alt="Shift+F로 여는 통합 메뉴" loading="lazy">
  <figcaption>Shift+F로 여는 통합 메뉴</figcaption>
</figure>

플레이하면서 챙길 보상과 이동 편의도 넣었다.

| 기능 | 현재 이용 방식 |
| --- | --- |
| 활동 시간 보상 | 하루 누적 활동 1·2·3시간마다 `/보상`으로 아이템과 50·100·150캄 수령. 20분 이상 잠수한 시간은 제외 |
| 비행 | `/비행`으로 생존당 한 번, 최대 3분. 서바이벌 상태를 유지하며 사망 후 리스폰하면 기회 초기화 |
| 침대로 귀환 | `/home bed`로 같은 월드의 개인 리스폰 지점에 귀환. 대기시간 5분, 주변의 소유 반려동물과 말도 함께 이동 |
| 마을로 귀환 | `/마을귀환`으로 소속 마을의 스폰 지점에 귀환. 대기시간 30초 |
| 동의받고 이동 | `/tpa <닉네임>` 요청 후 상대가 `/tpaccept`로 수락하면 이동 |

게임 안 지도에는 본인의 현재 위치·방향과 소속 마을 지점을 표시한다. 다른 유저의 위치를 공개하는 방식은 아니다.

## 중앙마을에 모아 둔 상점과 은행

중앙마을은 필요한 시설을 찾아갈 수 있는 거점으로 만들었다. 은행, 싸다싸다마트, 인포메이션, 인력사무소를 실제 건물 안에 배치하고 간판도 넣었다. 메뉴만 눌러서 모든 일을 끝내기보다, 가끔은 직접 찾아갈 이유가 있었으면 했다.

<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/maintown.webp' | relative_url }}" alt="상점과 은행, 인력사무소가 모여 있는 중앙마을" loading="lazy">
  <figcaption>상점과 은행, 인력사무소가 모여 있는 중앙마을</figcaption>
</figure>

서버 화폐 이름은 **캄**이다. 농작물과 광물, 고기·생선 같은 생산물을 판매해 벌고, 필요한 물품을 사거나 마을과 일꾼에 투자한다. 자동 농장이나 일꾼이 만든 생산물도 판매할 수 있다.

마트에서는 건축 블록과 장식 재료, 씨앗·묘목, 생활용품, 철·금·다이아 도구와 방어구, 탐험 준비물을 구매할 수 있다. 농업·식량 분류의 구매 품목은 씨앗 위주로 두어 수확물을 직접 생산할 이유도 남겼다.

<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/market.webp' | relative_url }}" alt="중앙마을의 싸다싸다마트" loading="lazy">
  <figcaption>중앙마을의 싸다싸다마트</figcaption>
</figure>

현장 거래에는 원격 수수료가 없다. Shift+F에서 원격으로 구매하거나 판매하면 5% 수수료가 붙는다. 판매 한도는 계정당 하루 총 판매액 기준 100,000캄으로 운영하고 있다.

은행은 소지금과 예금을 구분한다. 소지한 캄은 사망하면 떨어져 누구나 주울 수 있지만, 은행 예금은 유지된다. 입금은 무료이고 출금 수수료는 0.5%다. 입출금 내역도 따로 확인할 수 있다. 돈을 계속 들고 다닐지, 탐험 전에 맡길지 선택할 여지를 만들었다.

<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/bank.webp' | relative_url }}" alt="소지금과 예금을 확인하고 입출금하는 은행" loading="lazy">
  <figcaption>소지금과 예금을 확인하고 입출금하는 은행</figcaption>
</figure>

## Towny로 내 마을 만들고 웹 지도에서 확인하기

정착하고 싶은 곳을 찾았다면 Discord 계정을 연동한 뒤 Shift+F의 **내 마을**에서 생성할 수 있다. 일반 접속에 연동을 강제하지는 않고 마을을 만드는 시장에게 필요하도록 했다.

마을 생성비는 200캄, 시작 영토는 현재 위치의 16×16블록 한 청크다. 이후 시장이 인접한 빈 청크에서 범위를 미리 보고 150캄씩 확장한다. 생성비는 개인 지갑에서, 확장비는 마을 금고에서 지불한다.

다른 사람도 마을에 들어올 수 있지만 외부인의 건축·파괴와 보관함 접근 등은 Towny 권한으로 제한한다. 같은 마을 구성원은 함께 건축하고 일꾼을 관리할 수 있다. 국가나 전쟁을 도입한 서버는 아니고, 지금은 집을 보호하면서 함께 정착하는 방향이다.

마을 생성 후 5일이 지나면 하루 10캄에 추가 청크당 2캄을 더한 유지비를 걷는다. 마을 금고가 부족하면 시장의 은행 예금에서 징수한다. 그래도 미납되면 확장을 제한하되 마을과 보호를 없애지는 않는다. 금고 입금은 마을 관리 화면에서 할 수 있다.

<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/webmap.webp' | relative_url }}" alt="브라우저에서 지형과 마을 영토를 확인하는 웹 지도" loading="lazy">
  <figcaption>브라우저에서 지형과 마을 영토를 확인하는 웹 지도</figcaption>
</figure>

영토를 게임 안에서만 확인하기는 불편해서 [공개 웹 지도](https://calmland.duckdns.org/map/)도 만들었다. 확대·축소하거나 마을을 선택해 영토를 볼 수 있다. 영토 데이터는 주기적으로 갱신하지만 배경은 저장된 월드의 지형·건축물 스냅샷이다. 실시간 게임 화면이나 다른 유저의 현재 위치를 보여주는 지도는 아니다.

## 괭이를 맡기면 농사짓는 일꾼

마을이 있다면 중앙 인력사무소에서 500캄으로 일꾼을 고용할 수 있다. 고용한 일꾼은 마을 스폰 근처에서 대기하고, 실제 일꾼을 클릭해 괭이를 맡긴 뒤 작업을 시작한다. 여러 명을 고용할 수 있고 같은 마을 구성원 모두가 조작할 수 있다.

<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/employee.webp' | relative_url }}" alt="농부 일꾼을 고용하는 중앙마을 인력사무소" loading="lazy">
  <figcaption>농부 일꾼을 고용하는 중앙마을 인력사무소</figcaption>
</figure>
<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/farmer.webp' | relative_url }}" alt="밭으로 이동해 수확하고 다시 심는 농부" loading="lazy">
  <figcaption>밭으로 이동해 수확하고 다시 심는 농부</figcaption>
</figure>

농부는 마을 안의 밭에서 작물을 수확하고 다시 심는다. 괭이 내구도는 소비하되 일반 사용보다 세 배 오래가도록 했다. 일꾼 보관함은 27칸이고, 수확물은 구성원이 직접 꺼낸다. 가득 차면 알림을 보내고 작업을 멈추며, 공간을 비우면 다시 일한다. 상자까지 자동으로 운반하던 방식은 제거했다.

마을 구성원 중 한 명이라도 접속해 있고 해당 청크가 로드되어 있어야 작업한다. 모든 사람이 나간 뒤에도 월드 전체에서 계속 농사짓는 방식은 아니다.

<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/farmerinben.webp' | relative_url }}" alt="도구를 맡기고 수확물을 직접 꺼내는 일꾼 보관함" loading="lazy">
  <figcaption>도구를 맡기고 수확물을 직접 꺼내는 일꾼 보관함</figcaption>
</figure>

이 부분은 생각보다 손이 많이 갔다. 처음에는 외형만 움직이는 느낌이었고, 물에 빠지거나 높은 곳에서 내려오지 못하기도 했다. Citizens NPC와 육지 경로 탐색을 연결하고, 실제 위치를 기준으로 작업 거리를 확인하도록 바꿨다.

최근에는 걷다가 멈추는 현상도 수정했다. 경로를 짧게 끊어 전달하면서 다음 작업 주기까지 기다리던 구간이 있었다. 별도 시험에서 같은 길을 이동시키며 기존 방식의 최대 정지 19틱과 수정 후 0틱을 비교했다. 운영 서버에도 반영했지만 모든 지형에서 문제가 사라졌다는 뜻은 아니다. 실제 마을에서 막히는 곳은 계속 확인하고 있다.

## 포탈과 앞으로 더할 놀거리

중앙마을 포탈 건물에는 네더와 엔드로 향하는 시설을 마련했다. 장비를 준비하고 다음 차원으로 떠나는 출발점이다.

<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/adverture.webp' | relative_url }}" alt="네더·엔드 포탈이 있는 중앙마을 건물" loading="lazy">
  <figcaption>네더·엔드 포탈이 있는 중앙마을 건물</figcaption>
</figure>
<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/nether.webp' | relative_url }}" alt="네더 포탈" loading="lazy">
  <figcaption>네더 포탈</figcaption>
</figure>
<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/ender.webp' | relative_url }}" alt="엔드 포탈" loading="lazy">
  <figcaption>엔드 포탈</figcaption>
</figure>

엔드는 매주 월요일 오전 5시(KST) 초기화 대상으로 운영한다. 이미 가져온 아이템과 발전 과제는 유지하면서 다시 탐험할 기회를 주려는 목적이다. 대신 엔드에 지은 건축물이나 남겨 둔 보관함은 보존되지 않으므로 영구 보관 장소로 쓰면 안 된다.

여행길에는 체력을 회복해 주는 셰프도 만날 수 있다. 가까이에서 우클릭하면 회복하고, 같은 플레이어는 60초 뒤에 다시 이용할 수 있다.

카지노는 공간을 준비했지만 아직 이용할 수 없다. 게임과 경제가 너무 쉽게 무너지지 않도록 다음 확장으로 남겨 두었다. 홈페이지에도 **확장 중**이라고 구분해 두었다.

<figure class="project-figure">
  <img src="{{ '/assets/images/minecraft/calmland-guide/casino.webp' | relative_url }}" alt="다음 놀거리로 준비하고 있는 카지노 공간" loading="lazy">
  <figcaption>다음 놀거리로 준비하고 있는 카지노 공간</figcaption>
</figure>

## 발생한 문제와 해결 방법

| 발생한 문제 | 해결 방법과 확인 범위 |
| --- | --- |
| 농부가 물에 빠지거나 높은 장식 위에서 내려오지 못함 | 육지 경로와 하강 가능 높이·몸이 지나갈 공간 검사를 보완하고 별도 지형에서 이동 확인 |
| 밭으로 가는 중 반복적으로 정지함 | 경로를 짧게 끊어 넘기던 부분을 바꾸고 같은 길의 정지 틱을 비교 |
| 테스트 데이터가 운영으로 따라올 위험 | 이전할 건축물과 NPC를 선별하고 테스트 잔액·일꾼 계약·연동 정보를 제외 |
| 중앙마을이 등록 직후 유지비 미납으로 표시됨 | 실제 운영 등록일을 기준으로 유예를 시작하도록 변경 |
| 기능이 많아 처음 온 유저가 흐름을 파악하기 어려움 | Shift+F 메뉴와 사진을 넣은 공식 안내 홈페이지로 진입 경로 정리 |

검사에서 통과한 것과 모든 유저의 지형에서 안정적으로 동작하는 것은 다르다. 농부의 이동은 운영 중 제보와 실제 동작을 계속 확인하고 있다.

## 안내 홈페이지까지 공개하고, 이제는 운영하면서 다듬기

기능을 추가하다 보니 Discord 안내만으로는 처음 온 사람이 전체 흐름을 알기 어려워졌다. 그래서 VitePress로 홈페이지를 만들고 접속, 탐험, 마을, 경제, 일꾼 안내를 나눴다. 직접 찍은 게임 사진을 넣고 모바일에서도 읽을 수 있게 정리했다. HTTPS 공개 주소에서 홈페이지와 기존 지도·리소스팩 다운로드가 함께 동작하는 것도 확인했다.

기능은 Paper 플러그인으로 연결하고, 영토와 구성원 권한은 Towny, 움직이는 NPC는 Citizens를 사용한다. 캄 거래와 일꾼 상태는 SQLite에 보존한다. 거래 결과가 불분명할 때 같은 거래를 무작정 재실행하지 않도록 기록을 남기고 실제 상태와 대조하는 절차도 넣었다.

운영에서는 Prometheus와 Grafana로 자원 사용량뿐 아니라 TPS, 틱 처리 시간, JVM 힙과 GC, 백업 상태를 함께 확인한다. 지표 수집 실패와 TPS 저하는 Discord로 알림을 받는다. 매일 오전 5시(KST)에는 백업을 위해 잠시 서버가 종료되고, 완료된 백업은 다른 서버에도 검증 후 복제한다.

이제는 기능을 더 넣는 것만큼 처음 온 사람이 헤매지 않는지, 농부가 일을 잘하는지, 문제가 생겼을 때 기록을 보고 복구할 수 있는지가 중요해졌다. 직접 플레이하는 사람들의 반응을 보면서 하나씩 다듬으려고 한다. 만들어 둔 마을에서 사람들이 각자 할 일을 찾고 오래 머물면 좋겠다.

[Calmland 공식 홈페이지](https://calmland.duckdns.org/) · [웹 영토 지도](https://calmland.duckdns.org/map/) · [Discord](https://discord.gg/spzF3esvj2)

## 향후 계획

카지노는 다음 콘텐츠로 남겨 두었다. 먼저 테스트 서버에서 게임과 경제의 연결을 확인하고, 검사한 파일을 선택해 운영에 반영할 예정이다.

배포 쪽은 GitHub Actions의 CI에 더해 테스트 배포와 수동 승인 후 운영 반영까지 실행하는 CD 워크플로를 연결하려고 한다. 운영 중인 데이터는 보존하고 실패하면 어느 단계에서 멈췄는지 확인할 수 있도록 만드는 것이 우선이다.

실제 이용자의 문의와 농부 이동 문제, 경제 이용 기록도 계속 살펴볼 생각이다. 문제가 줄었는지까지 확인해 개선 결과를 남기려고 한다.
