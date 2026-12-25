# 모두의 둥둥이 (ieum-for-all)

코드 한 줄로 내 웹페이지에 #이음큐브 둥둥이를 답니다. 지금 보는 페이지에 대해서도, 다른 무엇이든 물어볼 수 있습니다!

```html
<script src="https://hunkim.github.io/ieum-for-all/ieum-for-all.js" async></script>
```

`</body>` 바로 위에 붙여 넣으면 끝입니다. 여기서 바로 써 보셔요: https://hunkim.github.io/ieum-for-all/

## 어떻게 움직이나요

1. 둥둥이를 누르면 페이지 안에 입력창이 뜹니다.
2. 질문을 보내면 이음큐브(ai.daum.net)가 새 탭에서 열리고, 질문과 페이지 주소가 입력창에 채워집니다. 전송을 한 번 눌러 주시면 그 페이지를 읽고 답합니다.
3. 페이지 이름 옆의 ×를 누르면 질문만 보냅니다. 100자 이하이고 주소가 들어 있지 않으면 전송을 누르지 않아도 바로 답합니다.

Daum 뉴스처럼 페이지 안에서 바로 답하게 하려면 ai.daum.net이 열어 주어야 합니다. 필요한 것은 [REQUEST.md](REQUEST.md)에 정리했습니다.

## 설정

모두 안 적어도 됩니다.

| 적는 것 | 하는 일 | 기본값 |
|---|---|---|
| `data-message` | 둥둥이 옆에 잠깐 나오는 말 | SDK 기본 문구 |
| `data-theme` | `light`, `dark`, `system` | `system` |
| `data-right`, `data-bottom` | 화면 끝에서 떨어진 거리(px) | `24` |
| `data-text` | `on`이면 페이지 글도 함께 보냄 | `off` |
| `data-context` | 글을 보낼 때 읽을 곳(CSS 선택자) | 자동 |
| `data-open` | `window`면 새 탭 대신 작은 창 | 새 탭 |
| `data-mode` | `inside`면 페이지 안에서 답함. ai.daum.net에 등록된 파트너만 됩니다 | `tab` |
| `data-partner` | `inside`에서 쓸 파트너 이름 | `ieum-for-all` |

## 버전 고정하기

위의 한 줄은 늘 최신이라 `main`을 고치면 바로 바뀝니다. 회사 사이트처럼 저절로 바뀌면 안 되는 곳에는 이 코드를 써 주셔요.

```html
<script src="https://hunkim.github.io/ieum-for-all/1.0.0/ieum-for-all.js"
  integrity="sha384-vkut6LOocUpwbG+7dUq1TZzDZVlETj5ApxNouUHP40gUTS4gn50S82jimGJ6Q7lo"
  crossorigin="anonymous" async></script>
```

파일이 조금이라도 바뀌면 `integrity`가 맞지 않아 브라우저가 실행하지 않습니다. 새 버전은 직접 바꿔 넣으셔야 합니다. 이 스크립트가 불러오는 Daum의 InsideSDK는 고정되지 않고 늘 최신입니다.

새 버전을 낼 때는 `docs/1.1.0/`처럼 새 폴더를 만듭니다. 이미 낸 버전의 파일은 고치지 않습니다.

## 페이지 글도 함께 보내기

이음큐브가 주소만으로 읽지 못하는 페이지라면 `data-text="on"`을 적어 주셔요. 본문은 이 순서로 찾습니다.

1. `data-context`로 정한 곳
2. 페이지에 `data-moai-context`가 적힌 곳
3. 200자가 넘는 `<main>`
4. 200자가 넘는 `<article>`이 하나뿐이면 그것
5. 메뉴(`nav`)와 바닥글(`footer`)을 뺀 페이지 전체

글이 길면 앞부분과, 질문에 나온 말이 많은 부분을 골라 최대 3,500자까지 싣습니다. 보내고 싶지 않은 곳에는 `data-moai-ignore`를 적으면 됩니다.

## 무엇을 보내나요

질문을 보낼 때 질문과 페이지의 제목, 주소가 ai.daum.net으로 갑니다. 페이지 글은 보내지 않고, 이음큐브가 주소를 열어 직접 읽습니다. 새 탭의 주소에 담겨 가므로 방문 기록이나 서버 기록에 남을 수 있습니다.

주소에서 `#` 뒤와, 토큰이나 이메일처럼 보이는 값은 빼지만 완전하지는 않습니다.

`data-text="on"`이면 페이지에 보이는 글 일부도 같은 방법으로 갑니다. 이메일, 전화번호, 주민등록번호, 카드번호처럼 보이는 것은 가리지만 완전하지는 않습니다.

로그인해야 보이는 페이지나 회사 안에서만 열리는 페이지에는 달지 마셔요. 이음큐브가 열어 볼 수 없고, 제목이나 주소에 개인정보가 들어 있을 수도 있습니다.

## CSP를 쓰는 사이트

아래 값을 더해 주셔요.

| 항목 | 더할 값 |
|---|---|
| `script-src` | `https://hunkim.github.io https://search1.daumcdn.net` |
| `style-src` | `'unsafe-inline'` |
| `img-src` | `data:` |
| `frame-src` | `https://ai.daum.net` (`inside`로 쓸 때만) |

## 시험

```bash
node tests/server.mjs
```

`http://localhost:4599/tests/`를 열면 저절로 돕니다. 진짜 InsideSDK를 받아 오지만 AI 창은 가짜라서 Daum에 질문을 보내지 않습니다.

[`docs/test.html`](https://hunkim.github.io/ieum-for-all/test.html)은 페이지 안에서 답하는 방식을 실제 ai.daum.net으로 시험하는 페이지입니다. Daum이 이 사이트를 허용하기 전까지는 빈 창이 나옵니다.

## 라이선스

이 저장소의 코드는 MIT입니다. 실행할 때 불러오는 InsideSDK와 이음큐브 서비스, 이름과 로고는 여기에 들어가지 않습니다.
