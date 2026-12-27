import { css, keyframes } from "@emotion/react";
import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_theme } from "../../styles/colors";

// 누르면 그 행의 첫 칸 링크로 가는 표 행
export const LinkRow = styled.tr`
  cursor: pointer;

  &:hover td {
    background: ${Xquare_theme.surface};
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
    outline: 2px solid ${Xquare_theme.accentFocus};
    outline-offset: 2px;
  }
`;

// 표가 본문보다 넓어 가로로 스크롤될 때 관리 칸 왼쪽에 그림자를 넣어, 칸 아래로 내용이 더 있다는 걸 알림.
// 스크롤 위치를 따라가는 애니메이션이라 오른쪽 끝까지 밀면 사라지고,
// 스크롤이 없는 넓은 화면이나 이 기능이 없는 브라우저에서는 그림자 없이 지금 모양 그대로임
const actionsEdgeShadow = keyframes`
  /* 1px 구분선은 다크모드에서도 보이게 테마 선 색, 바깥 그림자는 라이트에서 깊이를 줌.
     가려진 칸이 남아 있는 동안은 그대로 두고, 오른쪽 끝에 거의 닿았을 때만 흐려짐 */
  0%,
  92% {
    box-shadow:
      inset 1px 0 0 ${Xquare_theme.border},
      -8px 0 8px -8px rgb(0 0 0 / 0.24);
  }

  100% {
    box-shadow: none;
  }
`;

// 관리 칸을 표를 감싼 가로 스크롤 영역의 오른쪽 끝에 붙여, 좁은 화면에서도 밀지 않고 수정 · 삭제가 보이게 함.
// 배경은 표의 머리줄 · 행 스타일이 정한 색을 그대로 쓰고, 정해지지 않은 행만 카드 배경으로 채워 아래 칸 글자를 가림
const STICKY_ACTIONS = css`
  position: sticky;
  /* TableScroll은 포커스 테두리용 안쪽 여백 4px이 있어 right: 0이면 그 4px 사이로 뒤 칸 글자가 비침.
     여백만큼 더 붙여 스크롤 영역 끝까지 덮음 */
  right: -4px;
  z-index: 1;
  animation: ${actionsEdgeShadow} linear both;
  /* 칸 자체도 overflow: hidden이라 nearest를 쓰면 칸을 따라가므로, 표를 감싼 TableScroll의 타임라인을 이름으로 씀 */
  animation-timeline: --table-scroll;
`;

export const RowActionsHead = styled.th`
  ${STICKY_ACTIONS}
`;

export const RowActionsCell = styled.td`
  ${STICKY_ACTIONS}
  background: ${Xquare_theme.bg};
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
  color: ${Xquare_theme.accentText};
`;

// 행마다 반복되는 삭제가 목록에서 튀지 않게 평소엔 회색, 올리거나 키보드로 왔을 때만 빨강
export const RowDeleteButton = styled.button`
  ${ROW_ACTION_HIT_AREA}
  appearance: none;
  background: transparent;
  border: 0;
  color: ${Xquare_theme.textSub};
  cursor: pointer;
  font-weight: 500;

  &:hover,
  &:focus-visible {
    color: ${Xquare_theme.danger};
  }
`;
