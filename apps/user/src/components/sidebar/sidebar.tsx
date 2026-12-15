import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import { SidebarFooter } from "./index";
import { SidebarHeader } from "./index";
import { SidebarItem } from "./index";
import {
  isSidebarCollapsed,
  setSidebarCollapsed,
  subscribeSidebarCollapsed,
} from "../../lib/sidebar-collapse";
import {
  SidebarCollapseButton,
  SidebarContainer,
  SidebarContent,
  SidebarExpandButton,
  SidebarNavContainer,
  SidebarNavContent,
  SidebarOverview,
  SidebarSectionTitle,
  SidebarUtilityLink,
} from "./sidebar-style";

const SIDEBAR_ID = "app-sidebar";

// 공통 sidebar 컴포넌트
interface SidebarNavItem {
  id: string;
  label: string;
  subItems?: SidebarNavItem[];
  path?: string;
}

interface SidebarProps {
  navItems: SidebarNavItem[];
  onNavItemClick: (itemId: string) => void;
}

function Sidebar({ navItems, onNavItemClick }: SidebarProps) {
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

  const handleMainItemClick = useCallback(
    (itemId: string) => {
      if (itemId === "all") setActiveAnchor("");
      onNavItemClick(itemId);
    },
    [onNavItemClick],
  );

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
      <SidebarContainer id={SIDEBAR_ID}>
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
        <SidebarContent>
          {overviewItem && (
            <SidebarOverview
              type="button"
              onClick={() => handleMainItemClick(overviewItem.id)}
              aria-current={activeItemId === overviewItem.id ? "page" : undefined}
            >
              {overviewItem.label}
            </SidebarOverview>
          )}
          {noticeItem && (
            <SidebarUtilityLink
              type="button"
              onClick={() => handleMainItemClick(noticeItem.id)}
              aria-current={activeItemId === noticeItem.id ? "page" : undefined}
            >
              {noticeItem.label}
            </SidebarUtilityLink>
          )}
          {apiTestItem && (
            <SidebarUtilityLink
              type="button"
              onClick={() => handleMainItemClick(apiTestItem.id)}
              aria-current={activeItemId === apiTestItem.id ? "page" : undefined}
            >
              {apiTestItem.label}
            </SidebarUtilityLink>
          )}
          {applyItem && (
            <SidebarUtilityLink
              type="button"
              onClick={() => handleMainItemClick(applyItem.id)}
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
                  isActive={isMainItemActive(item.id)}
                  onClick={() => handleMainItemClick(item.id)}
                />
              ))}
            </SidebarNavContainer>
          </SidebarNavContent>
        </SidebarContent>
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

export { Sidebar };
