"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  PENDING_CHANGED_EVENT,
  fetchPendingCount,
} from "../../app/apply/apply-content";
import { isAbortError } from "../../lib/api-error";
import { logout, useMyInfo } from "../../lib/my-info";
import { guardedLeave } from "../../lib/use-leave-guard";
import {
  isSidebarCollapsed,
  setSidebarCollapsed,
  subscribeSidebarCollapsed,
} from "../../lib/sidebar-collapse";
import {
  NARROW,
  SidebarBackdrop,
  SidebarCollapseButton,
  SidebarContainer,
  SidebarExpandButton,
  SidebarInner,
  SidebarHeader,
  SidebarNav,
  SidebarLink,
  SidebarCount,
  SidebarSectionTitle,
  SidebarFooter,
  SidebarAccount,
  LogoutButton,
  SidebarMenuButton,
  SidebarTopBar,
  SidebarTopBarTitle,
} from "./sidebar-style";
import { ThemeSwitch } from "./theme-switch/theme-switch";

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

  // 좁은 화면의 메뉴는 연 화면에서만 열린 것으로 봄. 다른 화면으로 옮기면 저절로 닫힘
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const isOpen = openedPath === pathname;
  const containerRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  // 열었을 때 첫 포커스는 메뉴 목록 안에서만 찾음 (헤더의 다른 버튼은 건너뜀)
  const menuRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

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

  // 닫은 뒤 메뉴 버튼으로 포커스를 돌려줄지. 화면이 넓어져서 닫힐 때는 버튼이 없어 돌려주지 않음
  const returnFocusRef = useRef(false);
  const closeMenu = useCallback(() => {
    returnFocusRef.current = true;
    setOpenedPath(null);
  }, []);

  // 메뉴가 열려 있는 동안: 첫 메뉴로 포커스, 뒤 화면은 inert로 막고 스크롤도 막음,
  // Esc나 화면이 넓어지면 닫음
  useEffect(() => {
    const container = containerRef.current;
    const menuButton = menuButtonRef.current;
    if (!isOpen || !container?.parentElement) return;
    // 덮개 막은 눌러서 닫아야 하므로 inert에서 뺌
    const covered = Array.from(container.parentElement.children).filter(
      (element): element is HTMLElement =>
        element instanceof HTMLElement &&
        element !== container &&
        element !== backdropRef.current,
    );
    covered.forEach((element) => {
      element.inert = true;
    });
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    // 열리는 순간에는 아직 숨김이 풀리기 전이라 다음 프레임에 포커스를 옮김
    const frame = requestAnimationFrame(() => {
      menuRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    const narrow = window.matchMedia(NARROW.replace("@media ", ""));
    const onNarrowChange = (event: MediaQueryListEvent) => {
      if (!event.matches) setOpenedPath(null);
    };
    document.addEventListener("keydown", onKeyDown);
    narrow.addEventListener("change", onNarrowChange);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      narrow.removeEventListener("change", onNarrowChange);
      covered.forEach((element) => {
        element.inert = false;
      });
      root.style.overflow = previousOverflow;
      if (returnFocusRef.current) menuButton?.focus();
      returnFocusRef.current = false;
    };
  }, [isOpen, closeMenu]);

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
      <ThemeSwitch placement="collapsed" />
      <SidebarTopBar>
        <SidebarMenuButton
          ref={menuButtonRef}
          type="button"
          onClick={() => (isOpen ? closeMenu() : setOpenedPath(pathname))}
          aria-label={isOpen ? "메뉴 닫기" : "메뉴 열기"}
          aria-expanded={isOpen}
          aria-controls={SIDEBAR_ID}
        >
          <MenuIcon />
        </SidebarMenuButton>
        <SidebarTopBarTitle>XQUARE</SidebarTopBarTitle>
      </SidebarTopBar>
      <SidebarBackdrop
        ref={backdropRef}
        data-open={isOpen}
        onClick={closeMenu}
        aria-hidden
      />
      <SidebarContainer
        ref={containerRef}
        id={SIDEBAR_ID}
        aria-label={isOpen ? "메뉴" : "관리자 사이드바"}
        data-open={isOpen}
        role={isOpen ? "dialog" : undefined}
        aria-modal={isOpen || undefined}
        // 링크를 누르면 같은 화면이어도 닫힘. 테마 전환 같은 버튼은 메뉴를 그대로 둠
        onClick={(event) => {
          if (isOpen && (event.target as HTMLElement).closest("a[href]"))
            closeMenu();
        }}
      >
        <SidebarInner>
          <SidebarHeader>
            <span>XQUARE</span>
            <span>{isAdmin ? "DSM Open API 관리자" : "DSM Open API 일정 관리자"}</span>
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
          <SidebarNav ref={menuRef} aria-label="관리자 메뉴">
            {isAdmin && PRIMARY_ITEMS.map(renderItem)}
            <SidebarSectionTitle>데이터 관리</SidebarSectionTitle>
            {DATA_ITEMS.filter(({ href }) => isAdmin || href === "/schedule").map(
              renderItem,
            )}
          </SidebarNav>
          <ThemeSwitch />
          <SidebarFooter>
            {/* 누가 로그인했는지 이름과 역할을 작게 보여 줌. 내 정보를 받기 전에는 비워 둠 */}
            <SidebarAccount>
              {myInfo && (
                <>
                  <span title={myInfo.name}>{myInfo.name}</span>
                  <span>{isAdmin ? "데이터 관리자" : "일정 관리자"}</span>
                </>
              )}
            </SidebarAccount>
            <LogoutButton
              type="button"
              onClick={() => {
                if (isOpen) closeMenu();
                // 작성 중인 폼이 있으면 확인을 받은 뒤 로그아웃
                guardedLeave(() => {
                  logout();
                  router.replace("/login");
                });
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

function MenuIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M3 5h14M3 10h14M3 15h14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
