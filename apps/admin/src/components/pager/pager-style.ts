import styled from "@emotion/styled";
import { Xquare_colors } from "../../styles/colors";
import { NARROW } from "../sidebar/sidebar-style";

// 전체 건수는 왼쪽, 페이지 버튼은 가운데.
// 좁은 화면에서는 세 칸 격자가 본문 폭을 넘쳐 버튼이 한쪽으로 밀리므로,
// 건수 아래에 버튼을 두고 둘 다 본문 가운데에 놓은 뒤 버튼은 줄을 바꿈
export const PagerBox = styled.div`
  align-items: center;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  padding-top: 24px;

  ${NARROW} {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
`;

export const PagerTotal = styled.p`
  color: ${Xquare_colors.slate[600]};
  font-size: 14px;
  line-height: normal;
  margin: 0;
`;

export const PageList = styled.nav`
  align-items: center;
  display: flex;
  gap: 8px;

  ${NARROW} {
    flex-wrap: wrap;
    justify-content: center;
    max-width: 100%;
  }
`;

export const PageButton = styled.button`
  appearance: none;
  background: transparent;
  border: 0;
  border-radius: 8px;
  color: ${Xquare_colors.slate[600]};
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  height: 40px;
  min-width: 40px;
  padding: 0 12px;

  &[aria-current="page"] {
    background: ${Xquare_colors.purple[100]};
    color: ${Xquare_colors.purple[400]};
    font-weight: 700;
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_colors.purple[400]};
    outline-offset: 2px;
  }

  &:disabled {
    color: ${Xquare_colors.slate[400]};
    cursor: not-allowed;
  }
`;
