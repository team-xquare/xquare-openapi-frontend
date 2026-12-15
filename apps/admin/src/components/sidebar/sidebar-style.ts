import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_colors } from "../../styles/colors";
import { SIDEBAR_COLLAPSED_SELECTOR } from "../../lib/sidebar-collapse";

// user 앱의 기존 사이드바 너비, 색상과 헤더·메뉴·푸터 스타일을 재사용합니다.
export const SIDEBAR_WIDTH = "280px";

// 이 폭부터 사이드바를 본문 옆에 두고, 더 좁으면 메뉴 버튼으로 여는 덮개로 씀
export const DESKTOP = "@media (min-width: 1024px)";
export const NARROW = "@media (max-width: 1023.98px)";

// 사이드바 열은 페이지 높이만큼 늘어나서, 긴 화면을 전체 캡처해도 끝까지 이어짐
// 가로로 스크롤해도 왼쪽에 남고, 본문이 아래로 지나가도록 위에 그림
export const SidebarContainer = styled.aside`
  background-color: ${Xquare_colors.purple[700]};
  color: ${Xquare_colors.white};
  cursor: default;
  ${DESKTOP} {
    ${SIDEBAR_COLLAPSED_SELECTOR} & {
      display: none;
    }
  }
  flex: 0 0 ${SIDEBAR_WIDTH};
  left: 0;
  position: sticky;
  width: ${SIDEBAR_WIDTH};
  z-index: 1;
`;

// 메뉴는 세로로 스크롤해도 화면에 붙어 있음
export const SidebarInner = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  position: sticky;
  top: 0;
`;

export const SidebarHeader = styled.header`
  align-items: center;
  display: flex;
  flex: 0 0 auto;
  justify-content: space-between;
  padding: 20px;
  font-size: 13px;
  font-weight: 600;
  line-height: normal;

  /* 접기 버튼이 붙어도 역할 이름은 오른쪽에 둠 */
  & > span:nth-of-type(2) {
    margin-left: auto;
  }
`;

// 헤더 오른쪽의 접기 버튼. 좁은 화면에서는 접지 않음
export const SidebarCollapseButton = styled.button`
  align-items: center;
  appearance: none;
  background: transparent;
  border: 0;
  border-radius: 6px;
  color: ${Xquare_colors.purple[400]};
  cursor: pointer;
  display: none;
  flex: 0 0 auto;
  height: 28px;
  justify-content: center;
  margin: -6px -6px -6px 8px;
  padding: 0;
  width: 28px;

  ${DESKTOP} {
    display: inline-flex;
  }

  &:hover,
  &:focus-visible {
    color: ${Xquare_colors.white};
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_colors.white};
    outline-offset: 2px;
  }
`;

// 접었을 때만 화면 왼쪽 위에 보이는 펼치기 버튼. 본문 맨 위에 비워 둔 56px 줄 안에 들어감
export const SidebarExpandButton = styled.button`
  align-items: center;
  appearance: none;
  background: ${Xquare_colors.white};
  border: 1px solid ${Xquare_colors.slate[200]};
  border-radius: 8px;
  color: ${Xquare_colors.slate[600]};
  cursor: pointer;
  display: none;
  height: 36px;
  justify-content: center;
  left: 12px;
  padding: 0;
  position: fixed;
  top: 12px;
  width: 36px;
  z-index: 2;

  ${DESKTOP} {
    ${SIDEBAR_COLLAPSED_SELECTOR} & {
      display: inline-flex;
    }
  }

  &:hover,
  &:focus-visible {
    color: ${Xquare_colors.purple[700]};
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_colors.purple[700]};
    outline-offset: 2px;
  }
`;

export const SidebarNav = styled.nav`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
  padding: 42px 24px 22px;
`;

export const SidebarLink = styled(Link)`
  color: ${Xquare_colors.purple[400]};
  display: block;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
  transition: color 0.05s linear;

  &[data-menu="data"] {
    font-size: 14px;
  }

  &[aria-current="page"],
  &:hover,
  &:focus-visible {
    color: ${Xquare_colors.white};
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_colors.white};
    outline-offset: 2px;
  }
`;

export const SidebarSectionTitle = styled.h2`
  font-size: 16px;
  font-weight: 700;
  line-height: 1.5;
  margin: 0;
`;

export const SidebarFooter = styled.footer`
  align-items: center;
  display: flex;
  justify-content: space-between;
  flex: 0 0 auto;
  min-height: 60px;
  padding: 20px 24px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
`;

export const LogoutButton = styled.button`
  appearance: none;
  background: transparent;
  border: 0;
  color: ${Xquare_colors.purple[400]};
  cursor: pointer;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.4;
  padding: 0;
`;
