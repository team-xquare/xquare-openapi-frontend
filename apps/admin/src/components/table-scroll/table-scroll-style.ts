import styled from "@emotion/styled";
import { Xquare_colors } from "../../styles/colors";
import { NARROW } from "../sidebar/sidebar-style";

// 좁은 화면에서 본문보다 넓은 목록 표는 화면 대신 표만 가로로 스크롤 (넓은 화면은 그냥 감싸기만 함)
// 표에는 좁은 화면에서만 칸이 말줄임으로 뭉개지지 않을 만큼의 min-width를 줌
export const TableScroll = styled.div`
  /* 표 안의 화면에 안 보이는 글자(position: absolute)가 이 영역 밖으로 빠져 문서 폭을 늘리지 않게 기준을 잡음 */
  position: relative;

  ${NARROW} {
    /* 칸 안 버튼의 포커스 테두리가 스크롤 영역에 잘리지 않게 4px을 띄우고,
       그만큼 바깥 여백을 당겨 배치는 그대로 둠 */
    margin: -4px;
    overflow-x: auto;
    padding: 4px;
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_colors.purple[400]};
    outline-offset: 2px;
  }
`;
