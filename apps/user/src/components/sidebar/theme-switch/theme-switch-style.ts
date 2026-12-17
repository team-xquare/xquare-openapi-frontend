import styled from "@emotion/styled";
import { Xquare_colors, Xquare_theme } from "../../../index";
import { SIDEBAR_COLLAPSED_SELECTOR } from "../../../lib/sidebar-collapse";
import { DESKTOP } from "../sidebar-style";

// 사이드바 맨 아래, 계정 줄 바로 위의 한 줄
export const ThemeSwitchContainer = styled.div`
  background-color: ${Xquare_colors.purple[700]};
  display: flex;
  flex: 0 0 auto;
  padding: 8px 18px 0;
`;

// 접었을 때 본문 위쪽 비워 둔 줄에서 펼치기 버튼 오른쪽에 둠
export const ThemeSwitchCollapsedContainer = styled.div`
  display: none;
  left: 56px;
  position: fixed;
  top: 12px;
  z-index: 1;

  ${DESKTOP} {
    ${SIDEBAR_COLLAPSED_SELECTOR} & {
      display: block;
    }
  }
`;

export const ThemeSwitchAnchor = styled.div`
  position: relative;
`;

export const ThemeSwitchButton = styled.button`
  align-items: center;
  appearance: none;
  background: transparent;
  border: 0;
  border-radius: 6px;
  color: ${Xquare_colors.slate[400]};
  cursor: pointer;
  display: inline-flex;
  height: 28px;
  justify-content: center;
  padding: 0;
  width: 28px;

  &:hover,
  &:focus-visible,
  &[aria-expanded="true"] {
    color: ${Xquare_colors.white};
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
  color: ${Xquare_theme.textSub};
  cursor: pointer;
  display: inline-flex;
  height: 36px;
  justify-content: center;
  padding: 0;
  width: 36px;

  &:hover,
  &:focus-visible,
  &[aria-expanded="true"] {
    color: ${Xquare_theme.topBarText};
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.topBarText};
    outline-offset: 2px;
  }
`;

// 사이드바에서는 위로, 접었을 때는 아래로 열고 둘 다 버튼 왼쪽 끝에서 오른쪽으로 펼침
export const ThemeMenu = styled.div<{ placement: "up" | "down" }>`
  background: ${Xquare_theme.bg};
  border: 1px solid ${Xquare_theme.border};
  border-radius: 8px;
  box-shadow: 0 4px 12px ${Xquare_theme.shadow};
  display: flex;
  flex-direction: column;
  left: 0;
  min-width: 128px;
  padding: 4px;
  position: absolute;
  z-index: 2;
  ${(props) =>
    props.placement === "up"
      ? "bottom: calc(100% + 4px);"
      : "top: calc(100% + 4px);"}
`;

export const ThemeMenuItem = styled.button`
  align-items: center;
  appearance: none;
  background: transparent;
  border: 0;
  border-radius: 6px;
  color: ${Xquare_theme.text};
  cursor: pointer;
  display: flex;
  font: inherit;
  font-size: 13px;
  gap: 8px;
  line-height: 1.4;
  min-height: 32px;
  padding: 0 8px;
  text-align: left;
  width: 100%;

  &:hover,
  &:focus-visible {
    background: ${Xquare_theme.surfaceAlt};
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accent};
    outline-offset: -2px;
  }
`;

// 체크 표시 자리를 늘 비워 두어 세 항목의 글자 위치를 맞춤
export const ThemeMenuCheck = styled.span`
  color: ${Xquare_theme.accent};
  display: inline-flex;
  flex: 0 0 16px;
  height: 16px;
  margin-left: auto;
`;
