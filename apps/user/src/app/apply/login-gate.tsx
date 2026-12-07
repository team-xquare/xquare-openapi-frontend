"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { api, TOKEN_STORAGE_KEY } from "@/lib/api";
import { withReturnPath } from "@/lib/return-path";
import { LoginRequiredModal } from "../../components/modal";

// 다른 탭에서 로그인 · 로그아웃하면 토큰 저장 값이 바뀐다
const subscribeLogin = (onChange: () => void) => {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === TOKEN_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
};

// 로그아웃 상태로 신청서에 들어오면 로그인 안내 모달을 띄움.
// returnPath: 로그인 뒤 돌아올 신청서 주소 (입력값을 쿼리에 담아 그대로 유지)
export function useApplyLoginGate(returnPath: () => string) {
  const router = useRouter();
  // 서버 렌더에서는 저장소를 못 읽으므로 로그인한 것으로 보고 모달을 그리지 않음
  const loggedIn = useSyncExternalStore(
    subscribeLogin,
    () => api.auth.isLoggedIn(),
    () => true,
  );
  // 취소로 닫아도 신청서는 볼 수 있고, 프로젝트를 고르려 하면 다시 띄움
  const [dismissed, setDismissed] = useState(false);
  const isOpen = !loggedIn && !dismissed;

  return {
    openLoginModal: () => setDismissed(false),
    loginModal: isOpen ? (
      <LoginRequiredModal
        onClose={() => setDismissed(true)}
        onLogin={() => router.push(withReturnPath("/login", returnPath()))}
      />
    ) : null,
  };
}
