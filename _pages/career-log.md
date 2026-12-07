---
title: "Career Log"
layout: archive
permalink: /career-log/
sidebar:
  nav: "docs"
---

<p class="projects-intro">취업 준비 과정과 지원·면접 경험을 기록합니다.</p>
{% assign career_posts = site.categories["career-log"] | where_exp: "post", "post.hidden != true" %}
{% if career_posts.size > 0 %}
{% for post in career_posts %}
{% include archive-single.html %}
{% endfor %}
{% else %}
<div class="list__item"><article class="archive__item"><h2 class="archive__item-title"><a href="{{ '/career-log/career-log-01/' | relative_url }}">첫 번째 취업 기록</a></h2><p class="archive__item-excerpt">비밀번호를 입력한 뒤 읽을 수 있는 개인 기록입니다.</p></article></div>
{% endif %}
