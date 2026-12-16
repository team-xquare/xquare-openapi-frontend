import styled from "@emotion/styled";
import { Xquare_colors } from "../../../index";

export const ThemeSwitchContainer = styled.div`
  align-items: center;
  background-color: ${Xquare_colors.purple[700]};
  display: flex;
  gap: 4px;
  font-size: 12px;
  line-height: 1.4;
  padding: 8px 18px 0;
`;

export const ThemeSwitchButton = styled.button`
  appearance: none;
  background: transparent;
  border: 0;
  color: ${Xquare_colors.slate[400]};
  cursor: pointer;
  font: inherit;
  /* 누르는 영역을 24px 이상으로 */
  min-height: 24px;
  padding: 0 6px;

  &[aria-checked="true"],
  &:hover,
  &:focus-visible {
    color: ${Xquare_colors.white};
  }

  &[aria-checked="true"] {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_colors.white};
    outline-offset: 2px;
  }
`;
