# 스벅조아 (StarbucksZoa)

전국 스타벅스 매장을 지도와 목록으로 찾아보는 서비스입니다.
토스 미니앱(앱인토스)과 웹(Cloudflare Pages) 두 곳에 배포합니다.

- React + TypeScript + Vite
- Tailwind CSS v4 + shadcn/ui (base-ui)
- 네이버 지도 API
- 매장 데이터: [websszoa/data-starbucks](https://cdn.jsdelivr.net/gh/websszoa/data-starbucks@main/starbucks/stores.json)

## 시작하기

```bash
npm install
npm run dev
```

### 환경 변수

프로젝트 루트에 `.env.local` 파일을 만들고 네이버 지도 키를 넣습니다. (git에는 올라가지 않습니다)

```bash
NEXT_PUBLIC_NAVER_MAP_CLIENT_ID=네이버_지도_Client_ID
```

> 지도 키는 빌드할 때 파일에 들어가므로, 배포 명령어는 `.env.local`이 있는 컴퓨터에서 실행합니다.

## 명령어

| 명령어 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 |
| `npm run lint` | 코드 검사 |
| `npm run build:web` | 웹용 빌드 (`dist`) |
| `npm run deploy:web` | 웹용 빌드 + Cloudflare Pages 배포 |
| `npm run build` | 토스 미니앱용 빌드 (`dist` + `sbuckzoa.ait`) |
| `npm run deploy` | 토스 미니앱 배포 |

## 웹 배포 (Cloudflare Pages)

처음 한 번만 Cloudflare에 로그인합니다. (브라우저 창이 열립니다)

```bash
npx wrangler login
```

배포합니다. 처음 실행하면 `sbuckzoa` 프로젝트가 만들어지고 `https://sbuckzoa.pages.dev` 주소가 생깁니다.

```bash
npm run deploy:web
```

- 캐시 설정은 `public/_headers`에 있습니다. (`assets`는 1년 캐시, `index.html`은 항상 새로 받기)

## 토스 미니앱 배포

```bash
npm run build    # sbuckzoa.ait 생성
npm run deploy
```

- 앱 설정(이름, 위치 권한)은 `apps-in-toss.config.ts`에 있습니다.

## 배포 전 확인

- **네이버 지도 Web 서비스 URL 등록**: 네이버 클라우드 콘솔에서 지도 키의 Web 서비스 URL에 배포 주소(`https://sbuckzoa.pages.dev`, 토스 미니앱 주소, 연결한 도메인)를 추가해야 지도가 나옵니다.
- **토스 앱에서 직접 확인**: 내 위치 권한, 네이버/카카오 지도 버튼, 문의하기 메일, 뒤로 가기.

## shadcn/ui 컴포넌트 추가

```bash
npx shadcn@latest add 컴포넌트이름
```

- `button.tsx`를 덮어쓸지 물으면 **N**을 선택합니다. (직접 만든 `forest` 버튼 스타일 유지)
- 지금 쓰는 컴포넌트: `button`, `carousel`, `dialog`, `drawer`, `dropdown-menu`

## 폴더 구조

```
src/
├── App.tsx                  # 메인 ↔ 지도 화면 전환 (뒤로 가기 처리)
├── components/
│   ├── page/                # 메인(page-intro), 지도(page-map)
│   ├── map/                 # 하단 선택 메뉴, 주차 옵션
│   ├── drawer/              # 매장 목록(왼쪽), 매장 정보(오른쪽), 사진 슬라이드
│   ├── dialog/              # 소개, 문의하기, 내 위치 팝업
│   ├── layout/              # 로고 메뉴, 설정 메뉴, 로딩 화면
│   └── ui/                  # shadcn/ui 컴포넌트
├── lib/
│   ├── map.ts               # 네이버 지도, 매장 마커, 범위 원
│   ├── stores.ts            # 매장 데이터 불러오기
│   ├── store-types.ts       # 하단 선택 메뉴 항목
│   ├── store-filters.ts     # 주차무료·DT·새로 생긴 매장 등 거르기
│   ├── must-visit-stores.ts # 한 번쯤 가봐야 할·노트북 하기 좋은 매장 목록
│   ├── location.ts          # 내 위치 찾기·저장
│   └── external.ts          # 바깥 링크 열기 (토스 앱 / 일반 웹)
└── index.css                # 색상(brand, forest 등)·폰트 설정
```
