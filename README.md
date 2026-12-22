# xquare-openapi-frontend

npm workspaces와 Turborepo로 묶은 모노레포예요.

| 경로 | 내용 |
| --- | --- |
| `apps/user` | Open API 문서·활용신청 사이트 (dev 3000) |
| `apps/admin` | 학교 데이터 관리자 (dev 3001) |
| `packages/api` | 두 앱이 같이 쓰는 API 클라이언트 (`@xquare/api`) |

## 실행

```bash
npm install
npm run dev                          # 모든 앱
npx turbo run dev --filter=admin     # 앱 하나만
npm run build
npm run start                        # 빌드된 앱 실행 (먼저 npm run build)
npm run lint
```

의존성은 루트에서 설치하고, 앱에만 필요한 패키지는 `npm install <패키지> -w user`(또는 `-w admin`)로 추가해요.

## 배포 (XQUARE 컨테이너)

루트 `Dockerfile` 하나로 두 앱을 빌드해요. 빌드 위치는 저장소 루트이고, `APP`으로 앱을 골라요. 이미지는 Next standalone 결과물만 담은 `node:24-alpine` 기반이에요.

```bash
# user
docker build --build-arg APP=user \
  --build-arg NEXT_PUBLIC_API_BASE_URL=<백엔드 주소> \
  -t xquare-openapi-user .

# admin (user 앱의 공개 주소가 빌드 때 필요해요)
docker build --build-arg APP=admin \
  --build-arg NEXT_PUBLIC_API_BASE_URL=<백엔드 주소> \
  --build-arg NEXT_PUBLIC_OPEN_API_DOCS_URL=<user 앱 공개 주소> \
  -t xquare-openapi-admin .
```

- 두 컨테이너 모두 안에서 `3000` 포트로 떠요 (`PORT=3000`, `HOSTNAME=0.0.0.0`). admin의 3001은 로컬 개발용이에요
- `NEXT_PUBLIC_*` 값은 빌드할 때 번들에 박혀서, 실행할 때 환경변수로는 바꿀 수 없어요. 값을 바꾸려면 다시 빌드해 주세요
- 실행할 때 따로 필요한 환경변수는 없어요
- `NEXT_PUBLIC_API_BASE_URL`이 없거나 비어 있으면 이미지 빌드가 멈춰요(스테이징 주소가 운영에 들어가는 걸 막으려고 Dockerfile이 `STRICT_BUILD=1`을 켜요). 로컬의 `npm run build`는 값이 없어도 스테이징을 써요
- admin은 `NEXT_PUBLIC_OPEN_API_DOCS_URL`(403 화면의 "Open API 문서로" 링크)이 없으면 빌드가 멈춰요. user 앱을 먼저 배포해서 주소를 받아 넣어 주세요
- 상태 확인은 `GET /`으로 해요

### 자동 배포 (develop → 스테이징)

develop에 머지되고 CI가 통과하면 `Deploy` 워크플로가 SSH로 스테이징 서버에 접속해 그 커밋으로 맞추고 `docker compose up -d --build`로 두 앱을 다시 띄워요. 두 앱이 응답하지 않으면 Actions에서 실패로 보여요. Actions 탭에서 `Deploy`를 직접 실행할 수도 있어요 (develop에서만).

서버에서 처음 한 번 준비해요.

```bash
# docker · docker compose · git이 있고, 배포 계정이 docker를 쓸 수 있어야 해요 (docker 그룹)
git clone https://github.com/team-xquare/xquare-openapi-frontend.git <배포 폴더>
cd <배포 폴더>
cp deploy.env.example .env   # 백엔드 주소 · user 앱 공개 주소 · 포트를 채워요
docker compose up -d --build # 첫 배포를 손으로 한 번 해 봐요
```

GitHub 저장소 Settings → Secrets and variables → Actions에 넣어요.

| 시크릿 | 값 |
| --- | --- |
| `DEPLOY_HOST` | 서버 IP나 주소 |
| `DEPLOY_USER` | SSH로 접속할 계정 |
| `DEPLOY_PATH` | 서버의 배포 폴더 (위에서 clone한 곳) |
| `DEPLOY_PORT` | SSH 포트. 22면 넣지 않아도 돼요 |
| `DEPLOY_SSH_KEY` | 배포 전용 개인 키. `ssh-keygen -t ed25519 -f deploy_key -N ""`로 만들고, `deploy_key.pub`을 서버 계정의 `~/.ssh/authorized_keys`에 넣어요 |
| `DEPLOY_KNOWN_HOSTS` | `ssh-keyscan -p <포트> -H <DEPLOY_HOST에 넣은 값 그대로>` 결과. 이 키와 다른 서버에는 접속하지 않아요 |

- `.env`는 서버에만 두고 저장소에는 올리지 않아요. 값을 바꾸면 `Deploy`를 다시 실행해야 반영돼요
- 서버 포트는 `.env`의 `USER_PORT` · `ADMIN_PORT`(기본 3000 · 3001)예요. 도메인 연결은 서버의 프록시에서 해요
- CI가 늦게 끝나 옛 커밋 차례가 와도 develop의 마지막 커밋이 아니면 배포하지 않고 넘어가요
- `Deploy` 워크플로는 기본 브랜치(develop)에 있는 파일로 돌아요. 워크플로를 고치면 develop에 머지돼야 반영돼요. GitHub `staging` 환경에 브랜치 제한을 걸 거면 develop을 허용해 주세요

## API 호출

API는 앱마다 만들어 둔 `api`로 불러요. 로그인 토큰을 붙이고, 액세스 토큰이 만료되면(401 `INVALID_TOKEN`) 알아서 재발급한 뒤 한 번 다시 요청해요.

- 서버가 재발급을 거절하면(400 · 401) 토큰을 지우고 `/login`으로 보내요
- 네트워크 오류나 5xx로 재발급하지 못하면 토큰은 그대로 두고 에러만 던져요. 화면에서 다시 시도할 수 있게 처리해 주세요

```ts
import { ApiError } from "@xquare/api";
import { api } from "@/lib/api"; // apps/user, apps/admin 각각 src/lib/api.ts

const students = await api.get<StudentPageResponse>("/students?page=0");
await api.post("/students", { name: "장윤호", studentNumber: 2315 });
await api.patch(`/students/${id}`, { name: "장윤호" });
await api.delete(`/students/${id}`);

// 로그인 · 회원가입처럼 토큰 없이 부르는 API는 auth: false
await api.post("/auth/email/otp", { email }, { auth: false });

try {
  await api.get("/clubs");
} catch (error) {
  // 서버 에러는 { code, message } 그대로. 서버에 닿지 못하면 status 0, code NETWORK_ERROR
  if (error instanceof ApiError) alert(error.message);
}
```

- 로그인 · 로그아웃: `api.auth.login({ username, password })`, `api.auth.logout()`, `api.auth.isLoggedIn()`
- 서버 주소는 `NEXT_PUBLIC_API_BASE_URL`(예: `apps/user/.env.local`)로 바꿀 수 있고, 없으면 스테이징 `https://openapi-backend-stag.dsmhs.kr`을 써요
- API 명세는 백엔드 Swagger를 기준으로 봐요
- 서버는 없는 주소도 401 `INVALID_TOKEN`으로 답해서, 경로를 잘못 쓰면 토큰 재발급이 한 번 일어나고 401 에러가 나요. 401이 계속 나면 경로부터 확인해 주세요
- 로그인이 안 된 상태에서 토큰이 필요한 API를 부르면 401 에러만 던지고 로그인 화면으로 보내지는 않아요. 로그인이 꼭 필요한 화면은 `useEffect`에서 `api.auth.isLoggedIn()`을 확인해 직접 보내 주세요 (렌더 중에 부르면 서버 렌더 결과와 달라져요)
- 파일 업로드는 `FormData`를 본문으로 넘기면 그대로 보내요
- 클라이언트 테스트: `npm test -w @xquare/api`
