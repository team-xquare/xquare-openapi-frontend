"use client";

import React, { type ReactNode } from "react";
import styled from "@emotion/styled";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "../components/sidebar";
import {
  DESKTOP,
  NARROW,
  TOP_BAR_HEIGHT,
} from "../components/sidebar/sidebar-style";
import { api, TOKEN_STORAGE_KEY } from "@/lib/api";
import { saveOpenApplyDraft } from "@/lib/apply-draft";
import { markInAppNavigation } from "@/lib/back-link";
import {
  currentPath,
  withReturnPath,
  withSessionExpired,
} from "@/lib/return-path";
import { SIDEBAR_COLLAPSED_SELECTOR } from "@/lib/sidebar-collapse";
import { applyTheme, readThemeChoice, subscribeTheme } from "@/lib/theme";
import { Xquare_theme } from "@/styles/colors";

// 사이드바 없이 화면 전체를 쓰는 페이지
const FULL_SCREEN_PATHS = ["/login", "/signup", "/forgot-password"];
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

function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isFullScreen = FULL_SCREEN_PATHS.includes(pathname);
  // 토큰은 브라우저 저장소에 있어 서버에서는 못 읽음. 화면에서 확인 (null = 아직 모름)
  const [allowed, setAllowed] = React.useState<boolean | null>(null);

  // 처음 들어온 주소에서 바뀌면 앱 안에서 이동한 것으로 기록 (뒤로가기 링크가 참고)
  const firstPathRef = React.useRef(pathname);
  React.useEffect(() => {
    if (pathname !== firstPathRef.current) markInAppNavigation();
  }, [pathname]);

  React.useEffect(() => {
    let isCancelled = false;
    const check = (isSessionLost = false) => {
      if (isCancelled) return;
      if (isFullScreen || api.auth.isLoggedIn()) {
        setAllowed(true);
        return;
      }
      // 주소로 바로 들어와도 로그인 화면으로 보냄. 로그인하면 원래 보려던 화면으로 돌아옴
      // 이 탭에서 쓰던 중 다른 탭 때문에 로그인이 풀린 경우에만 이유를 알림
      setAllowed(false);
      // 다른 탭의 로그아웃으로 쫓겨나도 작성 중이던 사용 목적은 로그인 뒤 다시 채울 수 있게 임시 저장
      if (isSessionLost) saveOpenApplyDraft();
      const loginPath = withReturnPath("/login", currentPath());
      router.replace(isSessionLost ? withSessionExpired(loginPath) : loginPath);
    };
    // 로그인 여부는 저장소를 읽어야 해서 effect에서 확인.
    // 결과는 다음 틱에 넣어서 effect 안에서 바로 상태를 바꾸지 않음
    Promise.resolve().then(() => check());
    // 다른 탭에서 로그아웃해도 이 탭이 토큰 없이 요청하지 않게 바로 다시 확인
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === TOKEN_STORAGE_KEY) check(true);
    };
    window.addEventListener("storage", onStorage);
    return () => {
      isCancelled = true;
      window.removeEventListener("storage", onStorage);
    };
  }, [isFullScreen, pathname, router]);

  // 로그인 화면처럼 사이드바(테마 전환)가 없는 화면에서도 시스템 설정 · 다른 탭 변경을 따라감.
  // 개발 모드에서 다시 마운트할 때 html의 data-theme이 지워지는 것도 여기서 다시 넣음
  React.useLayoutEffect(() => {
    const sync = () => applyTheme(readThemeChoice());
    sync();
    return subscribeTheme(sync);
  }, []);

  // 페이지를 옮기면 포커스가 사이드바에 남지 않게 새 본문의 첫 제목으로 옮김 (첫 화면은 그대로)
  const mainRef = React.useRef<HTMLElement>(null);
  const prevPathRef = React.useRef(pathname);
  React.useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;
    // 본문이 로그인 확인 뒤에 그려질 수 있어 한 프레임 뒤에 찾음
    const frame = requestAnimationFrame(() => focusMainHeading(mainRef.current));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  const navItems = React.useMemo(
    () => [
      // path 별 경로 지정 및 색 변경
      { id: "overview", label: "Overview", path: "/" },
      { id: "all", label: "전체", path: "/all" },
      { id: "meal", label: "급식", path: "/meal" },
      { id: "timetable", label: "시간표", path: "/timetable" },
      { id: "schedule", label: "일정", path: "/schedule" },
      { id: "club", label: "동아리", path: "/club" },
      { id: "teacher", label: "교직원", path: "/teacher" },
      { id: "supervisor", label: "자습감독", path: "/supervisor" },
      { id: "student", label: "학생", path: "/student" },
      { id: "notice", label: "공지", path: "/notice" },
      { id: "api-test", label: "API 테스트", path: "/api-test" },
      { id: "apply", label: "활용신청", path: "/apply/meal" },
    ],
    [],
  );

  return (
    <Container>
      {!isFullScreen && (
        <SkipLink
          href={`#${MAIN_ID}`}
          onClick={(event) => {
            // 주소 #이 바뀌면 /all 사이드바의 현재 항목 표시가 풀려서 이동 없이 포커스만 옮김
            event.preventDefault();
            document.getElementById(MAIN_ID)?.focus();
          }}
        >
          본문으로 건너뛰기
        </SkipLink>
      )}
      {/* Page 위치가 바뀌면 보존 중인 페이지 상태가 초기화되므로 사이드바만 조건부로 렌더링 */}
      {!isFullScreen && (
        <Sidebar navItems={navItems} />
      )}
      {/* 로그인 여부를 확인하기 전에는 화면 내용을 그리지 않음 */}
      <Page
        ref={mainRef}
        id={MAIN_ID}
        tabIndex={-1}
        isFullScreen={isFullScreen}
      >
        {allowed ? children : null}
      </Page>
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  flex-direction: row;
  cursor: default;
`;

// 화면 밖에 있다가 Tab으로 포커스를 받으면 왼쪽 위에 나타남
const SkipLink = styled.a`
  background: ${Xquare_theme.bg};
  border: 2px solid ${Xquare_theme.accentHover};
  border-radius: 8px;
  color: ${Xquare_theme.text};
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

const Page = styled.main<{ isFullScreen: boolean }>`
  background-color: ${Xquare_theme.bg};
  margin-left: ${(props) => (props.isFullScreen ? "0" : "280px")};
  width: ${(props) => (props.isFullScreen ? "100%" : "calc(100% - 280px)")};
  /* 접었을 때는 왼쪽 위 펼치기 버튼 줄(56px)을 비워 두고 그 아래만 스크롤해서 내용이 버튼에 가리지 않게 함 */
  ${(props) =>
    props.isFullScreen
      ? ""
      : `${DESKTOP} {
          ${SIDEBAR_COLLAPSED_SELECTOR} & {
            height: calc(100vh - 56px);
            margin-left: 0;
            margin-top: 56px;
            width: 100%;
          }
        }`}
  height: 100vh;
  overflow-y: auto;
  cursor: default;

  /* 좁은 화면에서는 사이드바가 덮개로 바뀌므로 본문이 전체 폭을 쓰고,
     본문(스크롤 영역)은 메뉴 버튼 줄 아래에서 시작해 스크롤 막대가 줄에 가리지 않게 함 */
  ${NARROW} {
    margin-left: 0;
    width: 100%;
    ${(props) =>
      props.isFullScreen
        ? ""
        : `height: calc(100vh - ${TOP_BAR_HEIGHT});
           height: calc(100dvh - ${TOP_BAR_HEIGHT});
           margin-top: ${TOP_BAR_HEIGHT};`}
  }

  /* 페이지 이동 · 건너뛰기로 코드가 준 포커스라 테두리를 그리지 않음 */
  &:focus,
  h1[tabindex="-1"]:focus {
    outline: none;
  }
`;

export default AppLayout;
