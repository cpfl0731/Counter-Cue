# OOS — Only One Sentence

알바·스태프용 **한 문장 영어** 도우미. 카페 / 편의점 / 식당 / 뷰티샵 상황에서 바로 쓸 문장을 고르고, 연습·발음·즐겨찾기를 지원합니다.

**모바일·태블릿 미리보기:** https://cpfl0731.github.io/OOS/  
(공개 페이지에는 `.env`/Gemini 키가 없습니다. UI·문장 플로우 확인용입니다.)

## 기능

- 업종별 상황 플로우와 짧은 영어 문장 (`js/data.js`)
- 글·음성 연습, 즐겨찾기·최근 사용 (localStorage)
- Web Speech로 듣기·말하기
- Gemini 역할극: 일반 상황과 직접 입력한 상황, 답변에 맞춘 손님 대사

## 실행

**기본 UI만** — `index.html`을 브라우저로 연다.

**Gemini 사용** — `.env`에 키를 넣고 프로젝트 폴더에서 Node 서버를 실행합니다.

```env
GEMINI_API_KEY=your_key_here
```

```bash
node src/server.mjs
# http://localhost:8791
```

브라우저에서 http://localhost:8791 을 열면 일반 연습과 내 상황으로 연습을 Gemini로 진행할 수 있습니다. 일반 연습은 준비된 첫 대사로 시작하고 답변 이후 Gemini가 대화를 이어 갑니다. AI 연결에 실패하면 답을 다시 보내거나 기본 대본으로 새로 시작할 수 있습니다.

`.env`는 git에 올리지 마세요 (`.gitignore`에 포함됨).

## Google 로그인

설정의 계정 카드는 Firebase Authentication의 Google 로그인을 사용합니다. 닉네임은 로그인한 사용자의 Firebase 프로필에 저장되며, 즐겨찾기와 연습 기록은 기기별로 보관합니다.

1. [Firebase 콘솔](https://console.firebase.google.com/)에서 프로젝트를 선택하고 웹 앱을 등록합니다.
2. Authentication → 로그인 방법에서 Google을 사용 설정하고 지원 이메일을 선택합니다.
3. Authentication → 설정 → 승인된 도메인에 사용하는 호스트를 추가합니다. 로컬 시연은 `localhost`, 현재 GitHub Pages는 `cpfl0731.github.io`입니다.
4. 프로젝트 설정 → 내 앱에서 웹 앱의 공개 SDK 설정을 복사해 `js/firebase-config.js`의 네 항목을 채웁니다. 여기에 Gemini 키나 서비스 계정 비공개 키를 넣지 마세요.
5. 로컬 서버에서 설정 → 게스트 → Google 계정으로 로그인으로 확인합니다. GitHub Pages에는 공개 설정을 포함한 앱을 배포해야 반영됩니다.

## 구조

```
OOS/
  index.html
  styles.css
  README.md
  .gitignore
  js/                 # 프론트 로직
  assets/
  src/
    server.mjs        # 로컬 앱과 Gemini 요청 처리
  docs/
    사용방법.txt
    커서_프롬프트.txt
```

문장·상황을 바꾸려면 `js/data.js`의 `SITUATIONS` / `INDUSTRIES`를 수정한 뒤 새로고침하면 됩니다.

## 라이선스

개인·학습용 초안입니다. 문구는 전문 감수된 자료가 아닙니다.
