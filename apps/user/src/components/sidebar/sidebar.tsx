import { useCallback, useEffect, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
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
  path: string;
}

interface SidebarProps {
  navItems: SidebarNavItem[];
}

function Sidebar({ navItems }: SidebarProps) {
  const pathname = usePathname();
  const [activeAnchor, setActiveAnchor] = useState("");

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

  return (
    <SidebarContainer>
      <SidebarHeader />
      <SidebarContent>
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
      <SidebarFooter />
    </SidebarContainer>
  );
}

export { Sidebar };
