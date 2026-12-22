import styled from "@emotion/styled";
import { Xquare_colors, Xquare_theme } from "../../../styles/colors";
import { SIDEBAR_COLLAPSED_SELECTOR } from "../../../lib/sidebar-collapse";
import { DESKTOP } from "../sidebar-style";

// 사이드바 맨 아래, 계정 줄 바로 위의 한 줄
export const ThemeSwitchContainer = styled.div`
  background-color: ${Xquare_colors.purple[700]};
  display: flex;
  flex: 0 0 auto;
  padding: 8px 24px 0;
`;

// 접었을 때 본문 위쪽 비워 둔 줄에서 펼치기 버튼 오른쪽에 둠
export const ThemeSwitchCollapsedContainer = styled.div`
  display: none;
  left: 56px;
  position: fixed;
  top: 12px;
  /* 본문 맨 위 비워 둔 줄(z-index 1)보다 위. 펼치기 버튼과 같은 높이 */
  z-index: 2;

  ${DESKTOP} {
    ${SIDEBAR_COLLAPSED_SELECTOR} & {
      display: block;
    }
  }
`;

// 서버에서는 모드를 몰라 두 표시를 다 그리고, 첫 그리기 전에 정해지는 html의 data-theme으로 고름.
// 숨긴 쪽은 display: none이라 스크린 리더에도 읽히지 않음
export const ThemeSwitchState = styled.span<{ $mode: "light" | "dark" }>`
  align-items: center;
  display: ${(props) => (props.$mode === "light" ? "inline-flex" : "none")};
  gap: 8px;

  [data-theme="dark"] & {
    display: ${(props) => (props.$mode === "dark" ? "inline-flex" : "none")};
  }
`;

// 화면에는 안 보이고 스크린 리더에만 읽히는 안내
export const ThemeSwitchHint = styled.span`
  border: 0;
  clip: rect(0 0 0 0);
  height: 1px;
  margin: -1px;
  overflow: hidden;
  padding: 0;
  position: absolute;
  white-space: nowrap;
  width: 1px;
`;

export const ThemeSwitchButton = styled.button`
  align-items: center;
  appearance: none;
  background: ${Xquare_colors.purple[600]};
  border: 1px solid ${Xquare_colors.purple[200]};
  border-radius: 8px;
  color: ${Xquare_colors.white};
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
  min-height: 40px;
  padding: 0 12px;
  width: 100%;

  &:hover {
    background: ${Xquare_colors.purple[400]};
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_colors.white};
    outline-offset: 2px;
  }
`;

// 접었을 때의 버튼은 본문 배경 위라 펼치기 버튼과 같은 모양
export const ThemeSwitchCollapsedButton = styled.button`
  align-items: center;
  appearance: none;
  background: ${Xquare_theme.bg};
  border: 1px solid ${Xquare_theme.border};
  border-radius: 8px;
  color: ${Xquare_theme.text};
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  height: 36px;
  padding: 0 12px;
  white-space: nowrap;

  &:hover,
  &:focus-visible {
    color: ${Xquare_theme.topBarHover};
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.topBarText};
    outline-offset: 2px;
  }
`;
