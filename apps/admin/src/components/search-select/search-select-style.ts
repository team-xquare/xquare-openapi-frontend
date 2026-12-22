import styled from "@emotion/styled";
import { Xquare_theme } from "../../styles/colors";

const BORDER_STRONG = `1px solid ${Xquare_theme.borderStrong}`;

// 입력칸 모양은 폼의 다른 선택 칸(SelectBox · Select)과 같음
export const SearchSelectBox = styled.span`
  display: inline-flex;
  flex: 0 1 auto;
  max-width: 100%;
  min-width: 0;
  position: relative;
  width: 100%;

  &::after {
    color: ${Xquare_theme.textSub};
    content: "▾";
    font-size: 14px;
    pointer-events: none;
    position: absolute;
    right: 17px;
    top: 50%;
    transform: translateY(-50%);
  }
`;

export const SearchSelectInput = styled.input`
  background: ${Xquare_theme.bg};
  border: ${BORDER_STRONG};
  border-radius: 8px;
  color: ${Xquare_theme.text};
  font: inherit;
  font-size: 15px;
  height: 48px;
  min-width: 0;
  padding: 0 40px 0 16px;
  text-overflow: ellipsis;
  width: 100%;

  &::placeholder {
    color: ${Xquare_theme.textSub};
    opacity: 1;
  }

  &[aria-invalid="true"] {
    border-color: ${Xquare_theme.dangerLine};
  }

  &:focus {
    border-color: ${Xquare_theme.accentFocus};
    outline: none;
  }

  /* 테두리 색만으로는 잘 안 보여 두께를 더함 */
  &:focus-visible {
    box-shadow: 0 0 0 1px ${Xquare_theme.accentFocus};
  }

  &:disabled {
    cursor: not-allowed;
  }
`;

export const Popup = styled.div`
  background: ${Xquare_theme.bg};
  border: ${BORDER_STRONG};
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  left: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 8px;
  position: absolute;
  right: 0;
  top: calc(100% + 4px);
  z-index: 5;

  &[data-above] {
    bottom: calc(100% + 4px);
    top: auto;
  }
`;

export const OptionList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const Option = styled.li`
  align-items: center;
  border-radius: 6px;
  color: ${Xquare_theme.text};
  cursor: pointer;
  display: flex;
  font-size: 14px;
  line-height: 20px;
  min-height: 44px;
  overflow-wrap: anywhere;
  padding: 6px 12px;

  &[data-empty] {
    color: ${Xquare_theme.textSub};
  }

  &[aria-selected="true"] {
    font-weight: 700;
  }

  &:hover {
    background: ${Xquare_theme.surface};
  }

  /* Enter를 누르면 골라질 항목 */
  &[data-active] {
    background: ${Xquare_theme.accentSoft};
  }
`;

export const PopupStatus = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 14px;
  line-height: 20px;
  margin: 0;
  padding: 12px;
`;
