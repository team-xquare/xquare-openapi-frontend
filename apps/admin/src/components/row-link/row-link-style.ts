import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_colors } from "../../styles/colors";

// 누르면 그 행의 첫 칸 링크로 가는 표 행
export const LinkRow = styled.tr`
  cursor: pointer;

  &:hover td {
    background: ${Xquare_colors.slate[50]};
  }
`;

// 행의 첫 칸 링크. 글자는 다른 칸과 같게 두고, 키보드로 왔을 때만 테두리를 보여 줌
export const RowLink = styled(Link)`
  color: inherit;

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    border-radius: 2px;
    outline: 2px solid ${Xquare_colors.purple[400]};
    outline-offset: 2px;
  }
`;

// 행 오른쪽 끝의 수정 · 삭제. 모든 목록에서 같은 모양
export const RowActions = styled.div`
  align-items: center;
  display: flex;
  font-size: 14px;
  font-weight: 500;
  gap: 12px;
`;

// 글자 크기와 줄 높이는 그대로 두고 누르는 곳만 44px 높이로 넓힘
const ROW_ACTION_HIT_AREA = `
  align-items: center;
  display: inline-flex;
  margin: -13px -4px;
  min-height: 44px;
  padding: 0 4px;
`;

export const RowEditLink = styled(Link)`
  ${ROW_ACTION_HIT_AREA}
  color: ${Xquare_colors.purple[400]};
`;

// 행마다 반복되는 삭제가 목록에서 튀지 않게 평소엔 회색, 올리거나 키보드로 왔을 때만 빨강
export const RowDeleteButton = styled.button`
  ${ROW_ACTION_HIT_AREA}
  appearance: none;
  background: transparent;
  border: 0;
  color: ${Xquare_colors.slate[600]};
  cursor: pointer;
  font-weight: 500;

  &:hover,
  &:focus-visible {
    color: ${Xquare_colors.red[600]};
  }
`;
