import { createApiClient, createLocalTokenStorage } from "@xquare/api";
import { allowUnload } from "./use-leave-guard";

// 서버 주소. 값이 없으면 스테이징 서버를 씀 (운영 서버는 아직 준비 중)
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://openapi-backend-stag.dsmhs.kr";

// 토큰을 저장하는 localStorage 키. 다른 탭의 로그인 · 로그아웃을 알아챌 때도 씀
export const TOKEN_STORAGE_KEY = "xquare-openapi.admin.tokens";

export const api = createApiClient({
  baseUrl: API_BASE_URL,
  storage: createLocalTokenStorage(TOKEN_STORAGE_KEY),
  // 같은 앱을 연 탭끼리 토큰 재발급을 하나씩 하게 함
  lockName: TOKEN_STORAGE_KEY,
  // 토큰 재발급까지 실패하면 다시 로그인하도록 로그인 화면으로 보냄
  onSessionExpired: () => {
    if (typeof window === "undefined") return;
    // 작성 중이라도 브라우저의 나가기 경고 없이 로그인 화면으로 감
    allowUnload();
    window.location.replace("/login");
  },
  // 열어 둔 화면에서 권한이 바뀌었으면 그 역할에 맞는 화면으로 보냄
  onForbidden: () => forbiddenHandler?.(),
});

// 403을 받았을 때 할 일. 내 정보(React 상태)를 다루므로 클라이언트 쪽(AppLayout)에서 등록함.
// api.ts는 서버 쪽 모듈도 쓰므로 여기서 my-info를 import하지 않음
let forbiddenHandler: (() => void) | null = null;

export function setForbiddenHandler(handler: (() => void) | null) {
  forbiddenHandler = handler;
}
