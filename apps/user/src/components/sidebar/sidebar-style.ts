import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_colors } from "../../index";
import { SIDEBAR_COLLAPSED_SELECTOR } from "../../lib/sidebar-collapse";

const SIDEBAR_WIDTH = "280px";
const ANIMATION_DURATION = "0.3s";
const CONTENT_GAP = "22px";
const SECTION_GAP = "20px";
const NAV_GAP = "18px";
const NAV_PADDING = "0 24px 22px";

// 이 폭부터 사이드바를 본문 옆에 두고, 더 좁으면 메뉴 버튼으로 여는 덮개로 씀
export const DESKTOP = "@media (min-width: 1024px)";
export const NARROW = "@media (max-width: 1023.98px)";

export const SidebarContainer = styled.div`
  display: flex;
  position: fixed;
  inset: 0 auto 0 0;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  width: ${SIDEBAR_WIDTH};
  ${DESKTOP} {
    ${SIDEBAR_COLLAPSED_SELECTOR} & {
      display: none;
    }
  }
  transition: width ${ANIMATION_DURATION} ease;
  cursor: default;

  /* 좁은 화면에서는 닫아 두고, 열면 본문 위에 덮음. 닫혀 있을 때는 포커스도 가지 않음 */
  ${NARROW} {
    transform: translateX(-100%);
    /* 닫을 때는 밀려 나간 뒤에 숨기고, 열 때는 바로 보이게 해서 포커스를 옮길 수 있게 함 */
    transition:
      transform 0.2s ease,
      visibility 0s linear 0.2s;
    visibility: hidden;
    z-index: 20;

    &[data-open="true"] {
      transform: none;
      transition:
        transform 0.2s ease,
        visibility 0s;
      visibility: visible;
    }
  }
`;

export const SidebarContent = styled.div`
  background-color: ${Xquare_colors.purple[700]};
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: ${CONTENT_GAP};
  min-height: 0;
  overflow-y: auto;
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
  margin-right: 12px;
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
  z-index: 1;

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

// 위쪽 메뉴도 ENDPOINT 메뉴처럼 기본은 연보라, 지금 페이지만 흰색
export const SidebarOverview = styled(Link)`
  appearance: none;
  background: transparent;
  border: 0;
  color: ${Xquare_colors.purple[500]};
  cursor: pointer;
  font-family: inherit;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
  padding: 42px 24px 0;
  text-align: left;
  width: 100%;

  &[aria-current="page"] {
    color: ${Xquare_colors.white};
  }

  &:hover,
  &:focus-visible {
    color: ${Xquare_colors.white};
  }
`;

export const SidebarUtilityLink = styled(Link)`
  appearance: none;
  background: transparent;
  border: 0;
  color: ${Xquare_colors.purple[500]};
  cursor: pointer;
  font-family: inherit;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
  padding: 0 24px;
  text-align: left;
  width: 100%;

  &[aria-current="page"],
  &:hover,
  &:focus-visible {
    color: ${Xquare_colors.white};
  }
`;

export const SidebarSectionTitle = styled.h2`
  color: ${Xquare_colors.white};
  font-size: 16px;
  font-weight: 700;
  line-height: 1.5;
  padding: 0 24px;
`;

export const SidebarNavContent = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${SECTION_GAP};
  height: 100%;
`;

export const SidebarNavContainer = styled.nav`
  align-items: flex-start;
  background-color: ${Xquare_colors.purple[700]};
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: ${NAV_GAP};
  padding: ${NAV_PADDING};
  width: 100%;
`;

// 좁은 화면에서 메뉴 버튼이 있는 윗줄 높이
export const TOP_BAR_HEIGHT = "56px";

// 좁은 화면에서만 보이는 윗줄 (메뉴 버튼)
export const SidebarTopBar = styled.div`
  display: none;

  ${NARROW} {
    align-items: center;
    background: ${Xquare_colors.white};
    border-bottom: 1px solid ${Xquare_colors.slate[200]};
    display: flex;
    gap: 4px;
    height: ${TOP_BAR_HEIGHT};
    left: 0;
    padding: 0 8px;
    position: fixed;
    right: 0;
    top: 0;
    z-index: 9;
  }
`;

export const SidebarTopBarTitle = styled.span`
  color: ${Xquare_colors.purple[700]};
  font-size: 15px;
  font-weight: 700;
`;

export const SidebarMenuButton = styled.button`
  align-items: center;
  appearance: none;
  background: transparent;
  border: 0;
  border-radius: 8px;
  color: ${Xquare_colors.purple[700]};
  cursor: pointer;
  display: inline-flex;
  height: 44px;
  justify-content: center;
  padding: 0;
  width: 44px;

  &:focus-visible {
    outline: 2px solid ${Xquare_colors.purple[700]};
    outline-offset: -2px;
  }
`;

// 열린 메뉴 바깥을 누르면 닫히도록 본문을 덮는 막
export const SidebarBackdrop = styled.div`
  display: none;

  ${NARROW} {
    &[data-open="true"] {
      background: rgba(11, 0, 26, 0.4);
      display: block;
      inset: 0;
      position: fixed;
      z-index: 19;
    }
  }
`;
