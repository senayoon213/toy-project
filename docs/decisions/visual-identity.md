# 시각 정체성

## Decisions

- 앱 전체 색은 "민트 소다" 팔레트를 쓴다. 연한 민트 배경(`--background` #F3FBF8), 민트 primary(`--primary` #22B48E, 글자 #FFFFFF), 짙은 초록 글씨(`--foreground` #22423A)가 기준이다. 나머지 semantic token 값은 [docs/specs/weather-lunch-roulette/prototype.html](../specs/weather-lunch-roulette/prototype.html)의 `:root`를 따른다.
- 이 값은 shadcn semantic token(`app/globals.css`)으로만 넣는다. 화면이나 컴포넌트에서 색을 따로 덮어쓰지 않는다.
- 여러 색이 나란히 필요한 표면(룰렛 칸 등)은 `--chart-1`–`--chart-5` 파스텔색(민트·노랑·분홍·하늘·보라)을 쓰고, 그 위 글자는 `--foreground`로 쓴다.
- 크게 보이는 글자(앱 이름, 룰렛 칸 글자, 결과 메뉴)는 둥근 한글 글꼴 Jua를 쓴다. 그 밖의 글자는 Inter(`--font-sans`)를 유지한다.

## Boundaries

- 밝은 화면만 정한다. 민트 소다의 다크 팔레트는 아직 없으며, 이 계약은 다크 모드 색을 정하지 않는다.
- 안내 문구, 날씨 정보처럼 작은 글자에는 Jua를 쓰지 않는다.
- 색과 글꼴만 정한다. 컴포넌트 구성과 레이아웃 원칙은 [ui-composition](ui-composition.md)을 따른다.

## Why

점심시간에 동료들이 한 화면을 함께 보는 서비스라 귀엽고 친근한 인상이 중요하다. 세 가지 시안(코랄 피치, 민트 소다, 버터 옐로)을 같은 화면에서 비교해 사용자가 민트 소다를 골랐다. 사무실 화면에 띄워도 부담이 적고 상큼한 느낌이 기준이었다. 둥근 글꼴은 귀여운 인상을 가장 크게 바꾸지만, 작은 글자에서는 읽기 어려워 큰 글자에만 쓴다.

## Reconsider when

- 다크 모드를 지원해야 할 때(다크 팔레트를 새로 정해야 한다)
- 실제 화면에서 Jua가 룰렛 칸이나 결과에서 잘 읽히지 않을 때

## Still-rejected alternatives

- 코랄 피치(크림 배경, 코랄 primary) — 따뜻하지만 사용자가 민트 소다를 골랐다. 팔레트를 다시 정할 때 후보로 본다.
- 버터 옐로(아이보리 배경, 노랑 primary) — 가장 눈에 띄지만 노란 primary 위 글자와 결과 강조를 갈색으로 바꿔야 했다. 팔레트를 다시 정할 때 후보로 본다.
- preset `b7Br6guwa`의 기본 파란 primary 그대로 쓰기 — 깔끔하지만 친근한 인상이 약하다.
