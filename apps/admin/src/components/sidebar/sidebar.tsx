"use client";

import { useRef, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { logout, useMyInfo } from "../../lib/my-info";
import {
  isSidebarCollapsed,
  setSidebarCollapsed,
  subscribeSidebarCollapsed,
} from "../../lib/sidebar-collapse";
import {
  SidebarCollapseButton,
  SidebarContainer,
  SidebarExpandButton,
  SidebarInner,
  SidebarHeader,
  SidebarNav,
  SidebarLink,
  SidebarSectionTitle,
  SidebarFooter,
  LogoutButton,
} from "./sidebar-style";

const SIDEBAR_ID = "admin-sidebar";

const PRIMARY_ITEMS = [
  { label: "홈", href: "/" },
  { label: "공지", href: "/notice" },
  { label: "활용신청", href: "/apply" },
  { label: "사용 기록", href: "/usage-log" },
];

const DATA_ITEMS = [
  { label: "급식", href: "/meal" },
  { label: "일정", href: "/schedule" },
  { label: "동아리", href: "/club" },
  { label: "교직원", href: "/teacher" },
  { label: "자습감독", href: "/supervisor" },
  { label: "학생", href: "/student" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const myInfo = useMyInfo();
  const isAdmin = myInfo?.role === "ADMIN";
  // 서버 렌더와 첫 하이드레이션에서는 펼친 상태로 보고, 바로 실제 상태로 다시 그림 (모양은 html 속성의 CSS가 맡음)
  const collapsed = useSyncExternalStore(
    subscribeSidebarCollapsed,
    isSidebarCollapsed,
    () => false,
  );
  const collapseButtonRef = useRef<HTMLButtonElement>(null);
  const expandButtonRef = useRef<HTMLButtonElement>(null);
  const renderItem = ({ label, href }: (typeof PRIMARY_ITEMS)[number]) => {
    const isActive =
      pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

    return (
      <SidebarLink
        key={href}
        href={href}
        data-menu={DATA_ITEMS.some((item) => item.href === href) ? "data" : "primary"}
        aria-current={isActive ? "page" : undefined}
      >
        {label}
      </SidebarLink>
    );
  };

  // 누른 버튼이 사라지므로 반대쪽 버튼으로 포커스를 옮김
  const collapse = () => {
    setSidebarCollapsed(true);
    expandButtonRef.current?.focus();
  };
  const expand = () => {
    setSidebarCollapsed(false);
    collapseButtonRef.current?.focus();
  };

  return (
    <>
      <SidebarExpandButton
        ref={expandButtonRef}
        type="button"
        onClick={expand}
        aria-label="사이드바 펼치기"
        aria-expanded={!collapsed}
        aria-controls={SIDEBAR_ID}
      >
        <ChevronIcon direction="right" />
      </SidebarExpandButton>
      <SidebarContainer id={SIDEBAR_ID} aria-label="관리자 사이드바">
        <SidebarInner>
          <SidebarHeader>
            <span>XQUARE</span>
            <span>{isAdmin ? "데이터 관리자" : "일정 관리자"}</span>
            <SidebarCollapseButton
              ref={collapseButtonRef}
              type="button"
              onClick={collapse}
              aria-label="사이드바 접기"
              aria-expanded={!collapsed}
              aria-controls={SIDEBAR_ID}
            >
              <ChevronIcon direction="left" />
            </SidebarCollapseButton>
          </SidebarHeader>
          <SidebarNav aria-label="관리자 메뉴">
            {isAdmin && PRIMARY_ITEMS.map(renderItem)}
            <SidebarSectionTitle>데이터 관리</SidebarSectionTitle>
            {DATA_ITEMS.filter(({ href }) => isAdmin || href === "/schedule").map(
              renderItem,
            )}
          </SidebarNav>
          <SidebarFooter>
            <span>{myInfo?.name}</span>
            <LogoutButton
              type="button"
              onClick={() => {
                logout();
                router.replace("/login");
              }}
            >
              로그아웃
            </LogoutButton>
          </SidebarFooter>
        </SidebarInner>
      </SidebarContainer>
    </>
  );
}

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d={direction === "left" ? "M10 3L5 8l5 5" : "M6 3l5 5-5 5"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
