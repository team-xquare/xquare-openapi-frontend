"use client";

import React, { type ReactNode } from "react";
import styled from "@emotion/styled";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "../components/sidebar";
import { api, TOKEN_STORAGE_KEY } from "@/lib/api";
import { currentPath, withReturnPath } from "@/lib/return-path";
import { SIDEBAR_COLLAPSED_SELECTOR } from "@/lib/sidebar-collapse";
import { DESKTOP } from "../components/sidebar/sidebar-style";

// 사이드바 없이 화면 전체를 쓰는 페이지
const FULL_SCREEN_PATHS = ["/login", "/signup", "/forgot-password"];

function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isFullScreen = FULL_SCREEN_PATHS.includes(pathname);
  // 토큰은 브라우저 저장소에 있어 서버에서는 못 읽음. 화면에서 확인 (null = 아직 모름)
  const [allowed, setAllowed] = React.useState<boolean | null>(null);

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
    router.push(path);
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
`;

export default AppLayout;
