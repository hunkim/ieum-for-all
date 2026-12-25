# 모두의 둥둥이 (ieum-for-all)

코드 한 줄로 내 웹페이지에 #이음큐브 둥둥이를 답니다. 지금 보는 페이지에 대해서도, 다른 무엇이든 물어볼 수 있습니다!

```html
<script src="https://hunkim.github.io/ieum-for-all/doongdoong.js" async></script>
```

`</body>` 바로 위에 붙여 넣으면 끝입니다. 여기서 바로 써 보셔요: https://hunkim.github.io/ieum-for-all/

## 어떻게 움직이나요

1. 둥둥이를 누르면 페이지 안에 입력창이 뜹니다.
2. 질문을 보내면 이음큐브(ai.daum.net)가 새 탭에서 열리고, 질문과 페이지 글이 입력창에 채워집니다. 전송을 한 번 눌러 주셔요.
3. 페이지 이름 옆의 ×를 누르면 질문만 보냅니다. 100자가 안 되는 짧은 질문은 이음큐브가 바로 답합니다.

Daum 뉴스처럼 페이지 안에서 바로 답하게 하려면 ai.daum.net이 열어 주어야 합니다. 필요한 것은 [REQUEST.md](REQUEST.md)에 정리했습니다.

## 설정

모두 안 적어도 됩니다.

| 적는 것 | 하는 일 | 기본값 |
|---|---|---|
| `data-message` | 둥둥이 옆에 잠깐 나오는 말 | SDK 기본 문구 |
| `data-theme` | `light`, `dark`, `system` | `system` |
| `data-right`, `data-bottom` | 화면 끝에서 떨어진 거리(px) | `24` |
| `data-context` | 본문으로 읽을 곳(CSS 선택자) | 자동 |
| `data-text` | `off`면 페이지 글은 빼고 제목과 주소만 보냄 | 보냄 |
| `data-open` | `window`면 새 탭 대신 작은 창 | 새 탭 |
| `data-mode` | `inside`면 페이지 안에서 답함. ai.daum.net에 등록된 파트너만 됩니다 | `tab` |
| `data-partner` | `inside`에서 쓸 파트너 이름 | `doongdoong` |

## 본문을 찾는 순서

1. `data-context`로 정한 곳
2. 페이지에 `data-moai-context`가 적힌 곳
3. 200자가 넘는 `<main>`
4. 200자가 넘는 `<article>`이 하나뿐이면 그것
5. 메뉴(`nav`)와 바닥글(`footer`)을 뺀 페이지 전체

글이 길면 앞부분과, 질문에 나온 말이 많은 부분을 골라 최대 3,500자까지 싣습니다. 보내고 싶지 않은 곳에는 `data-moai-ignore`를 적으면 됩니다.

## 무엇을 보내나요

질문을 보낼 때 질문, 페이지의 제목과 주소, 페이지에 보이는 글 일부가 ai.daum.net으로 갑니다. 새 탭의 주소에 담겨 가므로 방문 기록이나 서버 기록에 남을 수 있습니다. 이메일, 전화번호, 주민등록번호, 카드번호처럼 보이는 것은 가리지만 완전하지는 않습니다.

메일함, 주문 내역, 관리자 화면처럼 로그인한 사람만 보는 페이지에는 달지 마셔요.

## CSP를 쓰는 사이트

`script-src`에 `https://hunkim.github.io https://search1.daumcdn.net`을 넣어 주셔요. `inside`로 쓴다면 `frame-src`에 `https://ai.daum.net`도 필요합니다.

## 시험

```bash
node tests/server.mjs
```

`http://localhost:4599/tests/`를 열면 저절로 돕니다. 진짜 InsideSDK를 받아 오지만 AI 창은 가짜라서 Daum에 질문을 보내지 않습니다.

## 라이선스

이 저장소의 코드는 MIT입니다. 실행할 때 불러오는 InsideSDK와 이음큐브 서비스, 이름과 로고는 여기에 들어가지 않습니다.
