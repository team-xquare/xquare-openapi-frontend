"use client";

import type { MouseEvent } from "react";
import { useRouter } from "next/navigation";

// 앱 안에서 화면을 옮긴 적이 있는지. 다른 사이트에서 바로 들어왔으면 뒤로가기가 사이트 밖으로 나가므로 구분함
let hasInAppHistory = false;

export function markInAppNavigation() {
  hasInAppHistory = true;
}

// "← 목록" 링크를 브라우저 뒤로가기처럼 동작하게 함.
// 새 탭 열기(Ctrl/Cmd/Shift 클릭)나 앱 안에서 이동한 적이 없으면 링크 주소(href)로 이동
export function useBackLink() {
  const router = useRouter();

  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !hasInAppHistory
    ) {
      return;
    }
    event.preventDefault();
    router.back();
  };
}
