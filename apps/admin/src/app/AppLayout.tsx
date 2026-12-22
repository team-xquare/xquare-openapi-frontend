"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import styled from "@emotion/styled";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "../components/sidebar/sidebar";
import { DESKTOP, NARROW } from "../components/sidebar/sidebar-style";
import { api, setForbiddenHandler, TOKEN_STORAGE_KEY } from "../lib/api";
import {
  getAdminHome,
  loadMyInfo,
  logout,
  NOT_ADMIN_REASON,
  recheckRole,
  resetMyInfo,
  useMyInfo,
} from "../lib/my-info";
import { Xquare_colors } from "../styles/colors";
import { SIDEBAR_COLLAPSED_SELECTOR } from "../lib/sidebar-collapse";
import { applyTheme, readThemeChoice, subscribeTheme } from "../lib/theme";

// 사이드바 없이 화면 전체를 쓰는 페이지. 로그인 · 권한 확인 없이 열 수 있음
const FULL_SCREEN_PATHS = ["/login", "/forbidden"];
// 건너뛰기 링크가 가리키는 본문
const MAIN_ID = "main-content";

// 보이는 첫 h1에 포커스. 숨겨 둔 이전 페이지의 제목은 건너뛰고, 제목이 없으면 본문에 포커스
function focusMainHeading(main: HTMLElement | null) {
  if (!main) return;
  // 새 페이지가 입력칸 등에 스스로 포커스를 줬으면 그대로 둠
  const active = document.activeElement;
  if (main.contains(active) && active !== main) return;
  const heading = Array.from(main.querySelectorAll<HTMLElement>("h1")).find(
    (element) => element.getClientRects().length > 0,
  );
  const target = heading ?? main;
  if (heading && !heading.hasAttribute("tabindex")) {
    heading.setAttribute("tabindex", "-1");
  }
  target.focus({ preventScroll: true });
}

export default function AppLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isFullScreen = FULL_SCREEN_PATHS.includes(pathname);
  const role = useMyInfo()?.role;
  const home = getAdminHome(role);
  const canAccess =
    role === "ADMIN" ||
    (role === "SCHEDULE_MANAGER" &&
      (pathname === "/schedule" || pathname.startsWith("/schedule/")));
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // 로그인과 현재 경로에 필요한 권한을 확인한 뒤 페이지를 보여줌
  // 토큰은 렌더 중에 읽으면 서버 렌더 결과와 달라져서 effect에서 확인함
  useEffect(() => {
    if (isFullScreen || canAccess) return;
    if (home) {
      // 일정 관리자가 첫 화면(/)으로 오면 403 대신 자기 첫 화면(일정)으로 보냄
      router.replace(pathname === "/" ? home : "/forbidden");
      return;
    }
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }

    let cancelled = false;
    loadMyInfo().then(
      (info) => {
        if (cancelled || getAdminHome(info.role)) return;
        // 권한 없음 화면에서 다른 계정으로 바로 로그인할 수 있도록 토큰을 지움
        logout();
        router.replace(`/forbidden?reason=${NOT_ADMIN_REASON}`);
      },
      () => {
        if (cancelled) return;
        // 재발급까지 거절돼 토큰이 지워졌으면 api가 로그인 화면으로 보냄
        if (api.auth.isLoggedIn()) setFailed(true);
        else router.replace("/login");
      },
    );
    return () => {
      cancelled = true;
    };
  }, [isFullScreen, canAccess, home, pathname, attempt, router]);

  // 다른 탭에서 로그아웃하면 이 탭도 확인부터 다시 함.
  // 다른 탭이 로그인하거나 토큰을 재발급했으면 화면은 그대로 두고 내 정보만 새로 받음 (계정이 바뀌었을 수 있음)
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== TOKEN_STORAGE_KEY && event.key !== null) return;
      if (!api.auth.isLoggedIn()) resetMyInfo();
      else loadMyInfo(true).catch(() => {});
      // 실패 화면이 떠 있었어도 확인을 다시 하게 함.
      setFailed(false);
      setAttempt((count) => count + 1);
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // 로그인 화면처럼 사이드바(테마 전환)가 없는 화면에서도 시스템 설정 · 다른 탭 변경을 따라감.
  // 개발 모드에서 다시 마운트할 때 html의 data-theme이 지워지는 것도 여기서 다시 넣음
  useLayoutEffect(() => {
    const sync = () => applyTheme(readThemeChoice());
    sync();
    return subscribeTheme(sync);
  }, []);

  // 화면을 쓰다 403을 받으면 역할을 다시 확인함
  useEffect(() => {
    setForbiddenHandler(recheckRole);
    return () => setForbiddenHandler(null);
  }, []);

  // 페이지를 옮기면 포커스가 사이드바에 남지 않게 새 본문의 첫 제목으로 옮김 (첫 화면은 그대로)
  const mainRef = useRef<HTMLElement>(null);
  const prevPathRef = useRef(pathname);
  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;
    // 본문이 권한 확인 뒤에 그려질 수 있어 한 프레임 뒤에 찾음
    const frame = requestAnimationFrame(() => focusMainHeading(mainRef.current));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  const retry = () => {
    setFailed(false);
    setAttempt((count) => count + 1);
  };

  let content: ReactNode = null;
  if (isFullScreen || canAccess) content = children;
  else if (!home && failed) {
    content = (
      <CheckStatus role="alert">
        <p>관리자 정보를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.</p>
        <RetryButton type="button" onClick={retry}>
          다시 시도
        </RetryButton>
      </CheckStatus>
    );
  } else {
    // 확인하는 동안 빈 화면만 보이지 않도록 상태 문구를 둠
    content = (
      <CheckStatus role="status">
        <p>관리자 정보를 확인하는 중입니다.</p>
      </CheckStatus>
    );
  }

  return (
    <Shell>
      {!isFullScreen && canAccess && (
        <SkipLink
          href={`#${MAIN_ID}`}
          onClick={(event) => {
            // 주소에 #이 붙지 않게 이동 없이 포커스만 옮김
            event.preventDefault();
            document.getElementById(MAIN_ID)?.focus();
          }}
        >
          본문으로 건너뛰기
        </SkipLink>
      )}
      {/* Page 위치가 바뀌면 보존 중인 페이지 상태가 초기화되므로 사이드바만 조건부로 렌더링 */}
      {!isFullScreen && canAccess && <Sidebar />}
      {/* 권한 확인이 끝나기 전에는 페이지를 그리지 않아 관리자 화면이 잠깐 보이지 않게 함 */}
      <Page
        ref={mainRef}
        id={MAIN_ID}
        tabIndex={-1}
        $withSidebar={!isFullScreen && canAccess}
      >
        {content}
      </Page>
    </Shell>
  );
}

// 사이드바와 본문을 한 줄로 놓아 사이드바 열이 본문 높이만큼 늘어나게 함
const Shell = styled.div`
  display: flex;
  min-height: 100vh;

  /* 좁은 화면에서는 사이드바가 덮개로 바뀌므로 메뉴 버튼 줄 아래에 본문을 전체 폭으로 둠 */
  ${NARROW} {
    flex-direction: column;
  }
`;

// 화면 밖에 있다가 Tab으로 포커스를 받으면 왼쪽 위에 나타남
const SkipLink = styled.a`
  background: ${Xquare_colors.white};
  border: 2px solid ${Xquare_colors.purple[400]};
  border-radius: 8px;
  color: ${Xquare_colors.slate[900]};
  font-size: 14px;
  font-weight: 600;
  left: 8px;
  padding: 8px 16px;
  position: fixed;
  top: -100px;
  z-index: 1000;

  &:focus {
    top: 8px;
  }
`;

const Page = styled.main<{ $withSidebar: boolean }>`
  flex: 1 1 0;
  min-width: 0;

  /* 페이지 이동 · 건너뛰기로 코드가 준 포커스라 테두리를 그리지 않음 */
  &:focus,
  h1[tabindex="-1"]:focus {
    outline: none;
  }

  /* 사이드바를 접었을 때 맨 위에 펼치기 버튼 자리(56px) 흰 줄을 붙여 둬서,
     스크롤해도 내용이 버튼 밑으로 지나가지 않고 이 줄 밑으로 지나감 */
  ${({ $withSidebar }) =>
    $withSidebar
      ? `${DESKTOP} {
          ${SIDEBAR_COLLAPSED_SELECTOR} &::before {
            background: ${Xquare_colors.white};
            content: "";
            display: block;
            height: 56px;
            position: sticky;
            top: 0;
            z-index: 1;
          }
        }`
      : ""}
`;

// 권한 확인 중 · 실패 문구
const CheckStatus = styled.div`
  align-items: center;
  color: ${Xquare_colors.slate[600]};
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 120px 24px;
  text-align: center;

  p {
    margin: 0;
  }
`;

const RetryButton = styled.button`
  appearance: none;
  background: ${Xquare_colors.white};
  border: 1px solid ${Xquare_colors.slate[400]};
  border-radius: 8px;
  color: ${Xquare_colors.slate[900]};
  cursor: pointer;
  padding: 8px 16px;
`;
