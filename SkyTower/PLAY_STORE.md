# Google Play 출시 가이드 (Sky Tower)

## 0. 먼저 정할 것: 광고를 어떻게 붙일까

| 방법 | 장점 | 광고 |
| --- | --- | --- |
| **A. PWABuilder (Trusted Web Activity)** | 지금 GitHub Pages 주소를 그대로 앱으로 포장합니다. 업데이트는 웹에 올리면 바로 반영됩니다. | **AdMob SDK를 쓸 수 없습니다.** 대신 Google **H5 게임 광고**(AdSense, 신청·승인 필요)를 씁니다. 설정은 `config.js`의 `provider: 'h5'`입니다. |
| **B. Capacitor (Android Studio)** | 네이티브 앱이라 **AdMob을 그대로 쓸 수 있습니다**(README의 "광고 (AdMob) 연동"). | AdMob 보상형과 전면 광고를 씁니다. 수익성이 가장 좋습니다. |

광고 수익이 목표라면 **B(Capacitor + AdMob)**를 추천합니다. A로 먼저 출시하고 나중에 B로 바꿀 수도 있습니다. 그때는 패키지 이름을 같게 유지하세요.

두 방법 모두 앱 안에서는 게임이 정상 실행됩니다. 웹 링크로 들어온 경우에만 "12월 31일 Google Play에서 만나요" 화면이 나옵니다(`www/js/gate.js`).

## 1. PWABuilder로 Android 패키지 만들기 (방법 A)

1. GitHub Pages에 올린 주소 `https://<아이디>.github.io/<저장소>/SkyTower/www/`를 [pwabuilder.com](https://www.pwabuilder.com)에 넣습니다.
2. **Package For Stores → Android → Google Play**에서 아래처럼 설정합니다.

| 항목 | 값 |
| --- | --- |
| Package ID | `com.polardino.skytower` (한 번 정하면 바꿀 수 없음) |
| App name / Launcher name | `Sky Tower` |
| App version / version code | `1.0.0` / `1` (업데이트마다 version code +1) |
| Host, Start URL | PWABuilder가 매니페스트에서 채움 (`./index.html`) |
| Theme color / Nav color / Background | `#0A1626` |
| Splash fade out | 300 ms |
| Display mode | Fullscreen |
| Orientation | Portrait |
| Notifications | 끔 |
| Location delegation | 끔 |
| Google Play billing | 끔 |
| Signing key | **New** — 받은 `.keystore`와 비밀번호를 **반드시 따로 백업**하세요. 잃어버리면 업데이트할 수 없습니다. |

3. 다운로드한 zip 안의 파일은 다음과 같이 씁니다.
   - `.aab`: Play Console에 올립니다.
   - `.apk`: 내 휴대폰에서 시험해 봅니다.
   - `assetlinks.json`: 주소창 없이 실행되게 하는 파일입니다. 4번에서 사용합니다.
4. `assetlinks.json`은 **도메인 맨 위**의 `/.well-known/assetlinks.json`에 있어야 합니다.
   - GitHub Pages라면 `<아이디>.github.io` 이름의 저장소(사용자 사이트)에 `.well-known/assetlinks.json`을 올립니다.
   - 사용자 사이트 저장소에는 `_config.yml`에 `include: [".well-known"]` 한 줄이 필요합니다.
   - 이 파일이 없으면 앱 위쪽에 주소창이 보입니다.
5. Play Console의 **앱 서명**을 쓰면 Google이 발급한 SHA-256 지문도 `assetlinks.json`에 추가해야 합니다(PWABuilder 안내 참고).

### 매니페스트 (`www/manifest.webmanifest`) — 이미 맞춰 둔 항목
- `id`, `name`, `short_name`, `description`
- 아이콘: 일반 96·192·512, 마스커블 192·512
- 스크린샷: 세로 3장, 가로 1장
- `display`: fullscreen, `orientation`: portrait
- 배경·테마 색: #0A1626 (스튜디오 스플래시와 같은 색)
- `categories`: games
- 홈 화면 바로가기 2개: 타임 어택, AI 대전
- `launch_handler`
- 서비스 워커(`sw.js`)는 오프라인 실행을 지원합니다. PWABuilder 점검 시 웹 주소로 열면 출시 안내 화면이 나오지만, 매니페스트와 서비스 워커는 그대로 인식됩니다.

## 2. Play Console 등록 정보

- **앱 이름:** Sky Tower
- **짧은 설명(80자):** 끝없이 솟은 탑을 올라라! 용암보다 빠르게, 한 층 더 높이.
- **자세한 설명:** README의 기능 목록을 참고해 작성합니다.
  - 9개 세계
  - 캐릭터 37종과 능력
  - 타임 어택
  - AI·온라인 대전과 랭크전
  - 일일 미션과 명예의 전당
- **카테고리:** 게임 → 아케이드
- **그래픽 자료:**
  - 아이콘 512×512: `www/icons/icon-512.png`
  - 그래픽 이미지 1024×500: 별도로 만들어야 합니다.
  - 휴대폰 스크린샷: 최소 2장. `www/screenshots/*.jpg`를 쓸 수 있습니다.
- **개인정보처리방침 URL:** `https://<아이디>.github.io/<저장소>/SkyTower/www/privacy.html`. 출시 안내 화면이 적용되지 않는 페이지입니다. 파일 안의 **연락처 이메일**은 직접 채워 주세요.
- **광고 포함:** 예
- **콘텐츠 등급(IARC) 설문:**
  - 폭력: 만화풍, 캐릭터가 용암에 빠지는 정도
  - 사용자 간 상호작용: 닉네임만 공개, 채팅 없음
  - 예상 등급: 전체이용가 또는 3+
- **타깃 연령층:** 13세 이상을 권장합니다. 아동 대상으로 지정하면 "가족 정책"과 광고 제한이 적용됩니다.

### 데이터 보안 설문 답변 예시

| 질문 | 답 |
| --- | --- |
| 데이터 수집 | 예: 기기 또는 기타 ID(게임이 만든 무작위 ID), 앱 활동(게임 기록), 닉네임 |
| 광고 | 예: AdMob이 광고 ID를 수집 |
| 전송 중 암호화 | 예 (HTTPS / WSS) |
| 삭제 요청 방법 | 앱의 **설정 → 진행 데이터 초기화**로 서버 기록까지 삭제 |
| 판매·공유 | 판매하지 않음 |

## 3. AdMob 광고 추천과 수익 구조

### 추천 광고 형식 (수익이 높은 순서)

1. **보상형 광고(Rewarded)** — 단가가 가장 높습니다. 사용자가 스스로 보고 보상을 받는 방식이라 평점도 덜 떨어집니다. 이미 넣은 위치는 다음과 같습니다.
   - 부활(한 판 1회)
   - 코인 3배
   - 40층 엘리베이터
   - 일일 보상 2배(하루 1회)
   - 추가 후보: 미션 보상 2배, 상점 할인 쿠폰
2. **전면 광고(Interstitial)** — 게임이 끝난 뒤 7~10판마다 한 번 나오게 해 두었습니다. 더 자주 넣으면 이탈이 늘어나니 지금 빈도를 유지하는 것을 권합니다.
3. **보상형 전면 광고(Rewarded interstitial)** — 결과 화면 전환 때 "광고 보고 보너스"를 자동으로 제안하는 형식입니다. 보상형보다 단가가 조금 낮지만 노출이 많아집니다.
4. **앱 오프닝 광고(App open)** — 앱을 다시 열 때 나오는 광고입니다. 노출 수가 많습니다. 다만 Capacitor 커뮤니티 AdMob 플러그인에서 지원 여부를 확인해야 하고, 게임 시작 직후에 띄우면 정책 위반이 될 수 있으니 4시간 이상 지나서 돌아왔을 때만 띄우세요.
5. **배너** — 단가가 낮고, 조작 버튼 근처에 두면 "실수 클릭" 정책에 걸릴 수 있습니다. 게임에는 추천하지 않습니다.

**미디에이션도 켜세요.** AdMob 미디에이션에서 AppLovin, Unity Ads, Meta Audience Network, Liftoff, Mintegral, Pangle 같은 네트워크를 입찰(bidding) 방식으로 붙이면, 광고를 채우는 비율(채움률)과 단가가 함께 올라갑니다.

### 광고 수익이 계산되는 방식
- **노출당 수익:** 광고가 한 번 보일 때마다 광고주들의 실시간 경매에서 정해진 금액이 발생합니다. 보통 1,000번 노출당 금액인 **eCPM**으로 말합니다.
  - 수익 ≈ (노출 수 ÷ 1,000) × eCPM
  - 일부 광고는 클릭이나 설치가 일어날 때 수익이 생깁니다.
- **eCPM을 바꾸는 요인:**
  - 광고 형식: 보상형 > 전면 > 배너
  - 사용자 국가: 미국·일본·한국·서유럽이 높은 편입니다.
  - 시기: 연말(4분기)이 높습니다.
  - 광고를 채우는 비율, 사용자가 광고를 끝까지 보는지 여부
- **볼 지표:**
  - DAU(하루 이용자)
  - 이용자 1명당 하루 노출 수
  - ARPDAU(이용자 1명당 하루 수익) = 하루 수익 ÷ DAU
  - 보상형 광고 시청률
- **지급:**
  - 수익이 **US$100 이상** 쌓이면 다음 달 말쯤 지급됩니다.
  - 그전에 세금 정보와 주소 확인(PIN 우편)을 마쳐야 합니다.
- **반드시 지킬 것:**
  - 내 광고를 직접 누르지 마세요. 테스트할 때는 테스트 광고 ID를 쓰세요.
  - 클릭을 유도하는 문구를 쓰지 마세요.
  - 광고를 조작 버튼 바로 옆에 두지 마세요.
  - 보상형 광고는 사용자가 원할 때만 보여 주세요.
  - EU 사용자에게는 동의(UMP) 창을 띄우세요.
  - 개발자 웹사이트에 `app-ads.txt`를 올리세요.
