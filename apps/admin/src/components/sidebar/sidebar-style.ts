import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_colors } from "../../styles/colors";
import { SIDEBAR_COLLAPSED_SELECTOR } from "../../lib/sidebar-collapse";

// user 앱의 기존 사이드바 너비, 색상과 헤더·메뉴·푸터 스타일을 재사용합니다.
export const SIDEBAR_WIDTH = "280px";

// 이 폭부터 사이드바를 본문 옆에 두고, 더 좁으면 메뉴 버튼으로 여는 덮개로 씀
export const DESKTOP = "@media (min-width: 1024px)";
export const NARROW = "@media (max-width: 1023.98px)";
// 사이드바를 펼치면 본문이 628px까지 좁아지는 노트북 폭. 목록 표의 칸을 줄여 맞춤
export const LAPTOP = "@media (min-width: 1024px) and (max-width: 1439.98px)";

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

  /* 좁은 화면에서는 닫아 두고, 열면 본문 위에 덮음. 닫혀 있을 때는 포커스도 가지 않음 */
  ${NARROW} {
    bottom: 0;
    position: fixed;
    top: 0;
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
  color: ${Xquare_colors.purple[500]};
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

// 활용신청 옆 승인 대기 건수. 테두리 태그 모양
// 앞의 띄어쓰기(스크린 리더가 '활용신청 대기 3'으로 끊어 읽게 둠)가 간격을 맡아 바깥 여백은 두지 않음
export const SidebarCount = styled.span`
  border: 1px solid currentColor;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  padding: 1px 8px;
  vertical-align: 2px;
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
  gap: 12px;
  justify-content: space-between;
  flex: 0 0 auto;
  min-height: 60px;
  padding: 20px 24px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
`;

// 푸터 왼쪽의 이름 · 역할. 긴 이름은 말줄임으로 잘라 로그아웃 버튼을 밀지 않게 함
export const SidebarAccount = styled.div`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span:nth-of-type(2) {
    color: ${Xquare_colors.purple[500]};
    font-size: 12px;
    font-weight: 400;
  }
`;

export const LogoutButton = styled.button`
  flex: 0 0 auto;
  appearance: none;
  background: transparent;
  border: 0;
  color: ${Xquare_colors.purple[500]};
  cursor: pointer;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.4;
  padding: 0;

  /* 글자는 그대로 두고 누르는 곳만 44px 높이로 넓힘 */
  ${NARROW} {
    margin: -13px -8px;
    min-height: 44px;
    padding: 0 8px;
  }
`;

// 좁은 화면에서만 보이는 윗줄 (메뉴 버튼). 본문과 같이 흐르다 위에 붙음
export const SidebarTopBar = styled.div`
  display: none;

  ${NARROW} {
    align-items: center;
    background: ${Xquare_colors.white};
    border-bottom: 1px solid ${Xquare_colors.slate[200]};
    display: flex;
    flex: 0 0 auto;
    gap: 4px;
    height: 56px;
    padding: 0 8px;
    position: sticky;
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
