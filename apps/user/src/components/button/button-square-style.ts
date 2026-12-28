import styled from "@emotion/styled";
import { Xquare_theme } from "../../styles/colors";

// 누를 수 있을 때는 보라색으로 채워 휴대폰에서도 바로 알아보게 함.
// 흰 글씨 대비가 4.5:1 이상이 되도록 accent보다 진한 accentHover를 씀
export const SquareButton = styled.button`
  align-items: center;
  background-color: ${Xquare_theme.accentHover};
  border: 1px solid ${Xquare_theme.accentHover};
  border-radius: 15px;
  color: ${Xquare_theme.onAccent};
  cursor: pointer;
  display: flex;
  font-size: 1rem;
  font-weight: 600;
  height: 60px;
  justify-content: center;
  transition: 0.2s ease;
  width: 300px;

  /* 휴대폰에서 누른 뒤 어두운 색이 남지 않도록 마우스가 있을 때만 적용 */
  @media (hover: hover) {
    &:hover:not(:disabled) {
      filter: brightness(0.9);
    }
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accent};
    outline-offset: 2px;
  }

  &:active:not(:disabled) {
    filter: brightness(0.8);
  }

  /* 누를 수 없을 때는 채우지 않고 흐린 테두리로 둠 */
  &:disabled {
    background-color: ${Xquare_theme.bg};
    border: 1px solid ${Xquare_theme.borderDisabled};
    color: ${Xquare_theme.textDisabledAlt};
    cursor: not-allowed;
  }
`;
