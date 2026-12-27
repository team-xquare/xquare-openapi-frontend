import styled from "@emotion/styled";
import { Xquare_theme } from "../../styles/colors";

// 본문보다 넓은 목록 표는 화면 대신 표만 가로로 스크롤 (본문에 들어가는 표는 스크롤이 생기지 않음)
// 표에는 칸이 말줄임으로 뭉개지지 않을 만큼의 min-width를 줌
export const TableScroll = styled.div`
  /* 표 안의 화면에 안 보이는 글자(position: absolute)가 이 영역 밖으로 빠져 문서 폭을 늘리지 않게 기준을 잡음 */
  position: relative;
  /* 칸 안 버튼의 포커스 테두리가 스크롤 영역에 잘리지 않게 4px을 띄우고,
     그만큼 바깥 여백을 당겨 배치는 그대로 둠 */
  margin: -4px;
  overflow-x: auto;
  padding: 4px;
  /* 관리 칸(RowActionsCell)이 가로 스크롤 위치에 맞춰 그림자를 넣고 뺄 때 쓰는 타임라인 */
  scroll-timeline: --table-scroll inline;
  /* 오른쪽에 붙는 관리 칸의 z-index가 이 영역 안에서만 쓰이게 해,
     사이드바를 접었을 때 맨 위에 붙는 배경 줄 위로 관리 칸만 올라오지 않게 함 */
  isolation: isolate;

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accentFocus};
    outline-offset: 2px;
  }
`;
