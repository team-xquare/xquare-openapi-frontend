import styled from "@emotion/styled";
import { Xquare_theme } from "../../styles/colors";

export const SquareButton = styled.button`
  align-items: center;
  background-color: ${Xquare_theme.bg};
  border: 1px solid ${Xquare_theme.borderQuiet};
  border-radius: 15px;
  color: ${Xquare_theme.textQuiet};
  cursor: pointer;
  display: flex;
  font-size: 1rem;
  font-weight: 600;
  height: 60px;
  justify-content: center;
  transition: 0.2s ease;
  width: 300px;

  &:hover,
  &:focus-visible {
    border: 1px solid ${Xquare_theme.accentHover};
    color: ${Xquare_theme.accentFocus};
    outline: none;
  }

  &:active {
    background-color: ${Xquare_theme.accentPressedBg};
    border: 1px solid ${Xquare_theme.accentPressed};
    color: ${Xquare_theme.accentPressed};
  }

  &:disabled {
    background-color: ${Xquare_theme.bg};
    border: 1px solid ${Xquare_theme.borderDisabled};
    color: ${Xquare_theme.textDisabledAlt};
    cursor: not-allowed;
  }
`;
