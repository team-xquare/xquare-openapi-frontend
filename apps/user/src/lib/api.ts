import { createApiClient, createLocalTokenStorage } from "@xquare/api";
import { saveOpenApplyDraft } from "./apply-draft";
import { currentPath, withReturnPath, withSessionExpired } from "./return-path";
import { allowUnload } from "./use-leave-guard";

// 서버 주소. 값이 없으면 스테이징 서버를 씀 (운영 서버는 아직 준비 중)
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://openapi-backend-stag.dsmhs.kr";

// 로그인 토큰을 저장하는 localStorage 키 (다른 탭 로그인 · 로그아웃을 알아채는 데도 씀)
export const TOKEN_STORAGE_KEY = "xquare-openapi.user.tokens";

export const api = createApiClient({
  baseUrl: API_BASE_URL,
  storage: createLocalTokenStorage(TOKEN_STORAGE_KEY),
  // 같은 앱을 연 탭끼리 토큰 재발급을 하나씩 하게 함
  lockName: TOKEN_STORAGE_KEY,
  // 토큰 재발급까지 실패하면 다시 로그인하도록 로그인 화면으로 보내고, 로그인하면 보던 화면으로 돌아오게 함
  onSessionExpired: () => {
    if (typeof window !== "undefined") {
      // 작성 중이던 신청서의 사용 목적은 로그인 뒤 다시 채울 수 있게 임시 저장
      saveOpenApplyDraft();
      // 작성 중이라도 브라우저의 나가기 경고 없이 로그인 화면으로 감
      allowUnload();
      window.location.replace(
        withSessionExpired(withReturnPath("/login", currentPath())),
      );
    }
  },
});
