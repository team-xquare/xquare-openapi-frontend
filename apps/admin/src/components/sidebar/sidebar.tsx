"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  PENDING_CHANGED_EVENT,
  fetchPendingCount,
} from "../../app/apply/apply-content";
import { isAbortError } from "../../lib/api-error";
import { logout, useMyInfo } from "../../lib/my-info";
import {
  SidebarContainer,
  SidebarInner,
  SidebarHeader,
  SidebarNav,
  SidebarLink,
  SidebarCount,
  SidebarSectionTitle,
  SidebarFooter,
  LogoutButton,
} from "./sidebar-style";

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
  // 활용신청 승인 대기 건수. 못 불러왔으면 표시하지 않음
  const [pendingCount, setPendingCount] = useState<number | null>(null);
  // 바뀌면 대기 건수를 다시 셈 (승인 · 반려한 뒤)
  const [pendingKey, setPendingKey] = useState(0);

  useEffect(() => {
    const refresh = () => setPendingKey((key) => key + 1);
    window.addEventListener(PENDING_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(PENDING_CHANGED_EVENT, refresh);
  }, []);

  // 화면을 옮길 때마다 다시 세서 다른 관리자가 처리한 것도 반영함
  useEffect(() => {
    if (!isAdmin) return;
    const request = new AbortController();
    fetchPendingCount(request.signal)
      .then(setPendingCount)
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setPendingCount(null);
      });
    return () => request.abort();
  }, [isAdmin, pathname, pendingKey]);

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
        {href === "/apply" && isAdmin && (pendingCount ?? 0) > 0 && (
          <>
            {" "}
            <SidebarCount>대기 {pendingCount}</SidebarCount>
          </>
        )}
      </SidebarLink>
    );
  };

  return (
    <SidebarContainer aria-label="관리자 사이드바">
      <SidebarInner>
        <SidebarHeader>
          <span>XQUARE</span>
          <span>{isAdmin ? "데이터 관리자" : "일정 관리자"}</span>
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
  );
}
