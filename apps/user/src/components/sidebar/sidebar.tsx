import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { isApplyCategory } from "../../app/apply/[category]/apply-categories";
import { SidebarFooter } from "./index";
import { SidebarHeader } from "./index";
import { SidebarItem } from "./index";
import {
  SidebarContainer,
  SidebarContent,
  SidebarNavContainer,
  SidebarNavContent,
  SidebarOverview,
  SidebarSectionTitle,
  SidebarUtilityLink,
} from "./sidebar-style";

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
  const [applyCategory, setApplyCategory] = useState("");

  useEffect(() => {
    // 활용신청 완료 화면은 어떤 분야를 신청했는지 쿼리로 받는다
    const syncAnchor = () => {
      setActiveAnchor(window.location.hash.slice(1));
      setApplyCategory(
        new URLSearchParams(window.location.search).get("category") ?? "",
      );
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

  // 활용신청 화면은 지금 신청하는 분야를 활성 항목으로 표시
  const applyItemId = (() => {
    if (pathname === "/apply/meal" || pathname === "/apply/meal/success")
      return "meal";
    // 쿼리를 읽기 전(첫 프레임)에는 잘못된 항목이 켜지지 않게 비워 둠
    if (pathname === "/apply/success") return applyCategory || null;
    if (pathname.startsWith("/apply/")) {
      // 모르는 분야 주소는 404 화면이므로 켜는 항목이 없음
      // usePathname은 인코딩된 값(/apply/%73tudent)을 주므로 풀어서 비교. 잘못된 인코딩도 404
      try {
        const slug = decodeURIComponent(pathname.split("/")[2]);
        return isApplyCategory(slug) ? slug : null;
      } catch {
        return null;
      }
    }
    return null;
  })();

  const activeItemId =
    applyItemId ??
    (pathname === "/all"
      ? activeAnchor || "all"
      : (navItems.find(
          (i) =>
            isMatch(i.path?.split("#")[0]) ||
            i.subItems?.some((s) => isMatch(s.path)),
        )?.id ?? ""));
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

  return (
    <SidebarContainer>
      <SidebarHeader />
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
  );
}

export { Sidebar };
