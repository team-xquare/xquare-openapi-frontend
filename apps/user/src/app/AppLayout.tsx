"use client";

import React, { type ReactNode } from "react";
import styled from "@emotion/styled";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "../components/sidebar";
import { NARROW, TOP_BAR_HEIGHT } from "../components/sidebar/sidebar-style";
import { api, TOKEN_STORAGE_KEY } from "@/lib/api";
import { markInAppNavigation } from "@/lib/back-link";
import { currentPath, withReturnPath } from "@/lib/return-path";
import { guardedNavigate } from "@/lib/use-leave-guard";

// 사이드바 없이 화면 전체를 쓰는 페이지
const FULL_SCREEN_PATHS = ["/login", "/signup", "/forgot-password"];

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
    const check = () => {
      if (isCancelled) return;
      if (isFullScreen || api.auth.isLoggedIn()) {
        setAllowed(true);
        return;
      }
      // 주소로 바로 들어와도 로그인 화면으로 보냄. 로그인하면 원래 보려던 화면으로 돌아옴
      setAllowed(false);
      router.replace(withReturnPath("/login", currentPath()));
    };
    // 로그인 여부는 저장소를 읽어야 해서 effect에서 확인.
    // 결과는 다음 틱에 넣어서 effect 안에서 바로 상태를 바꾸지 않음
    Promise.resolve().then(check);
    // 다른 탭에서 로그아웃해도 이 탭이 토큰 없이 요청하지 않게 바로 다시 확인
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === TOKEN_STORAGE_KEY) check();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      isCancelled = true;
      window.removeEventListener("storage", onStorage);
    };
  }, [isFullScreen, pathname, router]);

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

  const handleNavItemClick = (itemId: string) => {
    const routeMap: Record<string, string> = {
      overview: "/",
      all: "/all",
      meal: "/meal",
      timetable: "/timetable",
      schedule: "/schedule",
      club: "/club",
      teacher: "/teacher",
      supervisor: "/supervisor",
      student: "/student",
      notice: "/notice",
      "api-test": "/api-test",
      apply: "/apply/meal",
    };

    const path = routeMap[itemId];
    if (!path) return;
    // 작성 중인 신청서가 있으면 떠나기 전에 확인함
    guardedNavigate(path, (href) => router.push(href));
  };

  return (
    <Container>
      {/* Page 위치가 바뀌면 보존 중인 페이지 상태가 초기화되므로 사이드바만 조건부로 렌더링 */}
      {!isFullScreen && (
        <Sidebar navItems={navItems} onNavItemClick={handleNavItemClick} />
      )}
      {/* 로그인 여부를 확인하기 전에는 화면 내용을 그리지 않음 */}
      <Page isFullScreen={isFullScreen}>{allowed ? children : null}</Page>
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  flex-direction: row;
  cursor: default;
`;

const Page = styled.div<{ isFullScreen: boolean }>`
  background-color: #fff;
  margin-left: ${(props) => (props.isFullScreen ? "0" : "280px")};
  width: ${(props) => (props.isFullScreen ? "100%" : "calc(100% - 280px)")};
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
`;

export default AppLayout;
