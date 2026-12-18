import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from "react";
import { usePathname } from "next/navigation";
import { SidebarFooter } from "./index";
import { SidebarHeader } from "./index";
import { SidebarItem } from "./index";
import { ThemeSwitch } from "./theme-switch/theme-switch";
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
  SidebarContent,
  SidebarExpandButton,
  SidebarMenuButton,
  SidebarNavContainer,
  SidebarNavContent,
  SidebarOverview,
  SidebarSectionTitle,
  SidebarTopBar,
  SidebarTopBarTitle,
  SidebarUtilityLink,
} from "./sidebar-style";

const SIDEBAR_ID = "app-sidebar";

// 공통 sidebar 컴포넌트
interface SidebarNavItem {
  id: string;
  label: string;
  subItems?: SidebarNavItem[];
  path: string;
}

interface SidebarProps {
  navItems: SidebarNavItem[];
}

function Sidebar({ navItems }: SidebarProps) {
  const pathname = usePathname();
  const [activeAnchor, setActiveAnchor] = useState("");
  // 서버 렌더와 첫 하이드레이션에서는 펼친 상태로 보고, 바로 실제 상태로 다시 그림 (모양은 html 속성의 CSS가 맡음)
  const collapsed = useSyncExternalStore(
    subscribeSidebarCollapsed,
    isSidebarCollapsed,
    () => false,
  );
  const collapseButtonRef = useRef<HTMLButtonElement>(null);
  const expandButtonRef = useRef<HTMLButtonElement>(null);
  // 좁은 화면의 메뉴는 연 화면에서만 열린 것으로 봄. 다른 화면으로 옮기면 저절로 닫힘
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const isOpen = openedPath === pathname;
  const containerRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  // 열었을 때 첫 포커스는 메뉴 목록 안에서만 찾음 (헤더의 다른 버튼은 건너뜀)
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const syncAnchor = () => {
      setActiveAnchor(window.location.hash.slice(1));
    };
    syncAnchor();
    window.addEventListener("hashchange", syncAnchor);
    window.addEventListener("popstate", syncAnchor);
    return () => {
      window.removeEventListener("hashchange", syncAnchor);
      window.removeEventListener("popstate", syncAnchor);
    };
  }, [pathname]);

  // 사이드바 경로 비교 후 이동
  const isMatch = (basePath?: string) =>
    basePath != null &&
    (pathname === basePath || pathname.startsWith(`${basePath}/`));

  // 활용신청 화면은 아래 '활용신청' 메뉴만 켠다. 지금 신청하는 분야는 신청서의 분야 칩이 보여 줌
  const activeItemId = pathname.startsWith("/apply")
    ? ""
    : pathname === "/all"
      ? activeAnchor || "all"
      : (navItems.find(
          (i) =>
            isMatch(i.path?.split("#")[0]) ||
            i.subItems?.some((s) => isMatch(s.path)),
        )?.id ?? "");
  const overviewItem = navItems.find((item) => item.id === "overview");
  const noticeItem = navItems.find((item) => item.id === "notice");
  const apiTestItem = navItems.find((item) => item.id === "api-test");
  const applyItem = navItems.find((item) => item.id === "apply");
  const endpointItems = navItems.filter(
    (item) => !["overview", "notice", "api-test", "apply"].includes(item.id),
  );

  const isMainItemActive = useCallback(
    (itemId: string) =>
      itemId === activeItemId ||
      navItems
        .find((i) => i.id === itemId)
        ?.subItems?.some((sub) => sub.id === activeItemId),
    [activeItemId, navItems],
  );

  // 이동은 링크가 하고, 전체 메뉴는 주소의 # 위치 표시만 지움.
  // 보조키 · 가운데 클릭은 새 탭으로 열려 이 화면이 그대로이므로 건드리지 않음
  const handleMainItemClick = useCallback(
    (itemId: string, event: MouseEvent<HTMLAnchorElement>) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      if (itemId === "all") setActiveAnchor("");
    },
    [],
  );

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
      menuRef.current?.querySelector<HTMLElement>("a[href], button")?.focus();
    });
    const onKeyDown = (event: KeyboardEvent) => {
      // 테마 메뉴처럼 안쪽에서 Esc를 이미 처리했으면(preventDefault) 드로어는 그대로 둠
      if (event.key === "Escape" && !event.defaultPrevented) closeMenu();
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
        data-open={isOpen}
        role={isOpen ? "dialog" : undefined}
        aria-modal={isOpen || undefined}
        aria-label={isOpen ? "메뉴" : undefined}
        // 링크를 누르면 같은 화면이어도 닫힘. 테마 전환 같은 버튼은 메뉴를 그대로 둠
        onClick={(event) => {
          if (isOpen && (event.target as HTMLElement).closest("a[href]"))
            closeMenu();
        }}
      >
        <SidebarHeader
          action={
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
          }
        />
        <SidebarContent ref={menuRef}>
          {overviewItem && (
            <SidebarOverview
              href={overviewItem.path}
              onClick={(event) => handleMainItemClick(overviewItem.id, event)}
              aria-current={activeItemId === overviewItem.id ? "page" : undefined}
            >
              {overviewItem.label}
            </SidebarOverview>
          )}
          {noticeItem && (
            <SidebarUtilityLink
              href={noticeItem.path}
              onClick={(event) => handleMainItemClick(noticeItem.id, event)}
              aria-current={activeItemId === noticeItem.id ? "page" : undefined}
            >
              {noticeItem.label}
            </SidebarUtilityLink>
          )}
          {apiTestItem && (
            <SidebarUtilityLink
              href={apiTestItem.path}
              onClick={(event) => handleMainItemClick(apiTestItem.id, event)}
              aria-current={activeItemId === apiTestItem.id ? "page" : undefined}
            >
              {apiTestItem.label}
            </SidebarUtilityLink>
          )}
          {applyItem && (
            <SidebarUtilityLink
              href={applyItem.path}
              onClick={(event) => handleMainItemClick(applyItem.id, event)}
              aria-current={pathname.startsWith("/apply") ? "page" : undefined}
            >
              {applyItem.label}
            </SidebarUtilityLink>
          )}
          <SidebarSectionTitle>ENDPOINT</SidebarSectionTitle>
          <SidebarNavContent>
            <SidebarNavContainer aria-label="Endpoint">
              {endpointItems.map((item) => (
                <SidebarItem
                  key={item.id}
                  label={item.label}
                  href={item.path}
                  isActive={isMainItemActive(item.id)}
                  onClick={(event) => handleMainItemClick(item.id, event)}
                />
              ))}
            </SidebarNavContainer>
          </SidebarNavContent>
        </SidebarContent>
        <ThemeSwitch />
        <SidebarFooter />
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

export { Sidebar };
