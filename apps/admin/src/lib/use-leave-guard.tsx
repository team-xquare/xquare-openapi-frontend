"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DeleteModal } from "@/components/delete-modal";

// 뒤로 가기를 한 번 받아 내려고 덧붙인 기록의 표시
const GUARD_KEY = "__leaveGuard";

const isOnGuardEntry = () => window.history.state?.[GUARD_KEY] === true;

// Next 라우터의 기록 상태(__NA 등)를 그대로 담아야 라우터가 이 기록을 자기 것으로 다룸
const pushGuardEntry = () =>
  window.history.pushState(
    { ...window.history.state, [GUARD_KEY]: true },
    "",
    window.location.href,
  );

// 덧붙인 기록과 그 앞 원래 기록 말고도 앞에 화면이 있는지. 새 탭에서 바로 연 폼은 없음
const hasPageBefore = () => {
  const index = (
    window as { navigation?: { currentEntry?: { index: number } | null } }
  ).navigation?.currentEntry?.index;
  return index !== undefined ? index >= 2 : window.history.length > 2;
};

// 세션 만료처럼 확인 없이 페이지를 떠나야 할 때 켬. 켜지면 브라우저 기본 경고를 띄우지 않음
let unloadAllowed = false;

export function allowUnload() {
  unloadAllowed = true;
}

// 지금 작성 중인 화면이 있으면 그 화면의 확인 창을 띄우는 함수. 화면은 하나만 보임
let activeGuard: ((action: () => void) => void) | null = null;

// 링크가 아닌 이동(사이드바의 로그아웃 등)이 거치는 길. 작성 중이면 확인 창을 띄워
// 나가기를 누를 때 action을 하고, 아니면 바로 함
export function guardedLeave(action: () => void) {
  if (activeGuard) activeGuard(action);
  else action();
}

/**
 * 작성 중일 때 화면을 떠나려 하면 확인을 받음. snapshot은 입력값(비교할 수 있는 값)이고,
 * 처음 값이나 markSaved 뒤의 값과 다르면 작성 중으로 봄.
 * - 새로고침 · 탭 닫기 · 다른 사이트: 브라우저 기본 경고(beforeunload)
 * - 앱 안 링크(사이드바 · 취소 링크 등): 확인 창
 * - 뒤로 가기: 같은 주소의 기록을 하나 덧붙여 두고, 거기서 빠져나오면 확인 창.
 *   앞에 화면이 없으면(새 탭) fallbackHref로 감
 * - 취소 버튼처럼 링크가 아닌 이동은 confirmLeave로 감쌈
 * - 화면 밖(사이드바 로그아웃 등)의 링크가 아닌 이동은 guardedLeave를 거치면 같은 확인 창
 * - 저장 · 삭제 뒤 이동은 leave(href)로 해서 확인 없이 나가고 덧붙인 기록을 남기지 않음
 */
export function useLeaveGuard(snapshot: unknown, fallbackHref: string) {
  const router = useRouter();
  const current = JSON.stringify(snapshot);
  // 작성 중인지 견줄 값. 처음 값, 숨겨졌다 다시 보일 때, markSaved 뒤에 지금 값으로 맞춤
  const [baseline, setBaseline] = useState(current);
  const [rebase, setRebase] = useState(false);
  if (rebase) {
    setRebase(false);
    setBaseline(current);
  }
  const isDirty = !rebase && current !== baseline;
  // 확인 창에서 나가기를 누르면 갈 주소나 할 일. null이면 창이 닫혀 있음
  const [pendingLeave, setPendingLeave] = useState<
    string | (() => void) | null
  >(null);
  const dirtyRef = useRef(isDirty);
  // 나가기로 정해 이동하는 중. 그 사이에는 묻지 않음
  const leavingRef = useRef(false);
  // 바로 앞에 있던 기록이 덧붙인 기록이었는지와 그 주소
  const previousEntryRef = useRef<{ guard: boolean; url: string } | null>(
    null,
  );

  useEffect(() => {
    dirtyRef.current = isDirty;
  });

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로, 숨겨질 때 창을 닫고
  // 다시 보일 때(폼도 처음 값으로 돌아가 있음) 그 값을 기준으로 삼음
  useLayoutEffect(() => {
    return () => {
      setPendingLeave(null);
      setRebase(true);
      leavingRef.current = false;
    };
  }, []);

  const leave = (href: string) => {
    leavingRef.current = true;
    // 덧붙인 기록 위라면 그 기록을 바꿔 써서 뒤로 가기에 빈 기록이 남지 않게 함
    if (isOnGuardEntry()) router.replace(href);
    else router.push(href);
  };

  useEffect(() => {
    if (!isDirty) return;
    if (!isOnGuardEntry()) {
      pushGuardEntry();
      previousEntryRef.current = { guard: true, url: window.location.href };
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (leavingRef.current || unloadAllowed) return;
      event.preventDefault();
      event.returnValue = "";
    };

    const handleClick = (event: MouseEvent) => {
      if (
        leavingRef.current ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor =
        event.target instanceof Element
          ? event.target.closest("a[href]")
          : null;
      if (!(anchor instanceof HTMLAnchorElement)) return;
      // 새 탭 · 내려받기는 이 화면이 남고, 막힌 링크(저장 중 취소)는 자기가 이동을 막음
      if (
        (anchor.target && anchor.target !== "_self") ||
        anchor.hasAttribute("download") ||
        anchor.getAttribute("aria-disabled") === "true"
      ) {
        return;
      }
      const url = new URL(anchor.href);
      // 다른 사이트로 가면 beforeunload가 물음
      if (url.origin !== window.location.origin) return;
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }
      // Next Link는 defaultPrevented면 이동하지 않음. 전파는 막지 않아야 좁은 화면 메뉴의
      // 닫기 처리가 돌고, 창은 메뉴가 닫히고 뒤 화면의 inert가 풀린 다음 프레임에 띄움
      event.preventDefault();
      const href = `${url.pathname}${url.search}${url.hash}`;
      requestAnimationFrame(() => {
        if (!leavingRef.current) setPendingLeave(href);
      });
    };

    // 좁은 화면 메뉴에서 불려도 메뉴가 닫히고 뒤 화면의 inert가 풀린 다음 프레임에 창을 띄움
    const guard = (action: () => void) => {
      requestAnimationFrame(() => {
        if (leavingRef.current) return;
        setPendingLeave(() => () => {
          leavingRef.current = true;
          action();
        });
      });
    };
    activeGuard = guard;

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("click", handleClick, true);
    return () => {
      if (activeGuard === guard) activeGuard = null;
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("click", handleClick, true);
    };
  }, [isDirty]);

  useEffect(() => {
    previousEntryRef.current = {
      guard: isOnGuardEntry(),
      url: window.location.href,
    };
    const handlePopState = () => {
      const previous = previousEntryRef.current;
      const onGuard = isOnGuardEntry();
      previousEntryRef.current = { guard: onGuard, url: window.location.href };
      // 덧붙인 기록에서 뒤로 가기로 같은 주소의 원래 기록에 온 경우만 다룸
      if (
        leavingRef.current ||
        onGuard ||
        !previous?.guard ||
        previous.url !== window.location.href
      ) {
        return;
      }
      // 작성 중이 아니면 한 번 더 뒤로 가서 덧붙인 기록이 없던 것처럼 함
      if (!dirtyRef.current) {
        window.history.back();
        return;
      }
      // 다시 덧붙여 화면을 그대로 두고 물음
      pushGuardEntry();
      previousEntryRef.current = { guard: true, url: window.location.href };
      setPendingLeave(() => () => {
        leavingRef.current = true;
        if (!hasPageBefore()) {
          router.replace(fallbackHref);
          return;
        }
        // 원래 기록 앞의 화면으로 감. 가지 못하면(같은 주소에 남으면) 다시 물을 수 있게 풂
        const from = window.location.href;
        window.history.go(-2);
        window.setTimeout(() => {
          if (window.location.href === from) leavingRef.current = false;
        }, 1000);
      });
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [fallbackHref, router]);

  const confirmLeave = (action: () => void) => {
    if (isDirty) setPendingLeave(() => action);
    else action();
  };

  // `저장하고 계속 등록`처럼 저장한 뒤 이 화면에 남을 때, 다음 렌더의 값을 새 기준으로 삼음
  const markSaved = () => setRebase(true);

  const leaveModal = pendingLeave && (
    <DeleteModal
      title="작성 중인 내용이 있습니다"
      description="이 화면을 나가면 입력한 내용이 저장되지 않습니다."
      confirmLabel="나가기"
      cancelLabel="계속 작성"
      onCancel={() => setPendingLeave(null)}
      onConfirm={() => {
        setPendingLeave(null);
        if (typeof pendingLeave === "string") leave(pendingLeave);
        else pendingLeave();
      }}
    />
  );

  return { leaveModal, confirmLeave, leave, markSaved };
}
