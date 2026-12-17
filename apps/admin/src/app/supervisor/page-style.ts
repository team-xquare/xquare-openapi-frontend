import styled from "@emotion/styled";
import { Xquare_colors } from "../../styles/colors";
import { LAPTOP, NARROW } from "../../components/sidebar/sidebar-style";
import { FormActions, NoticeTable, TitleInput } from "../notice/page-style";

// 머리말, 버튼, 입력칸, 폼 카드, 삭제 모달은 공지 화면 스타일(../notice/page-style)을 같이 씀

const BORDER_STRONG = `1px solid ${Xquare_colors.slate[400]}`;

export const FilterBar = styled.form`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
`;

// 기본 화살표 대신 Figma의 ▾ 글자를 오른쪽에 그림
// width는 span의 HTML 속성으로 새지 않도록 스타일에만 씀
export const SelectBox = styled("span", {
  shouldForwardProp: (prop) => prop !== "width",
})<{ width?: number }>`
  display: inline-flex;
  flex: 0 1 auto;
  max-width: 100%;
  position: relative;
  width: ${({ width }) => (width ? `${width}px` : "100%")};

  &::after {
    color: ${Xquare_colors.slate[600]};
    content: "▾";
    font-size: 14px;
    pointer-events: none;
    position: absolute;
    right: 17px;
    top: 50%;
    transform: translateY(-50%);
  }
`;

// 값이 비어 있으면(data-empty) 안내 문구 색으로 보임
export const Select = styled.select`
  appearance: none;
  background: ${Xquare_colors.white};
  border: ${BORDER_STRONG};
  border-radius: 8px;
  color: ${Xquare_colors.slate[900]};
  cursor: pointer;
  font: inherit;
  font-size: 15px;
  height: 48px;
  padding: 0 40px 0 16px;
  width: 100%;

  &[data-empty] {
    color: ${Xquare_colors.slate[600]};
  }

  option {
    color: ${Xquare_colors.slate[900]};
  }

  &[aria-invalid="true"] {
    border-color: ${Xquare_colors.red[500]};
  }

  &:focus {
    border-color: ${Xquare_colors.purple[400]};
    outline: none;
  }

  /* 테두리 색만으로는 잘 안 보여 두께를 더함 */
  &:focus-visible {
    box-shadow: 0 0 0 1px ${Xquare_colors.purple[400]};
  }
`;

export const Hint = styled.p`
  color: ${Xquare_colors.slate[600]};
  font-size: 13px;
  line-height: normal;
  margin: 0;
`;

export const ListHint = styled(Hint)`
  margin-bottom: 20px;
`;

// 교직원 선택지를 불러오지 못했을 때 선택 칸 가까이에 두는 실패 문구와 다시 시도 버튼
export const ChoiceError = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
`;

// 목록 조회 조건 아래. 안내 문구와 FilterBar 사이 간격을 같이 맞춤
export const FilterChoiceError = styled(ChoiceError)`
  margin-bottom: 12px;
`;

// 열 너비는 Figma 자습감독 목록 기준. 마지막(수정·삭제) 열이 남는 폭을 가짐
export const SupervisionTable = styled(NoticeTable)`
  /* 좁은 화면에서는 고정 폭 칸을 뺀 관리 칸이 120px은 남게 하고 표만 가로로 스크롤 */
  ${NARROW} {
    min-width: 1040px;
  }

  /* 겹친 테두리 표에서는 높이에 아래 구분선 1px이 들어가므로 Figma 높이 + 1px */
  th {
    height: 49px;
  }

  td {
    height: 57px;
  }

  th:nth-of-type(1) {
    width: 160px;
  }

  th:nth-of-type(2) {
    width: 100px;
  }

  th:nth-of-type(3),
  th:nth-of-type(4),
  th:nth-of-type(5) {
    width: 220px;
  }

  th:nth-of-type(6) {
    width: auto;
  }

  /* 노트북 폭에서는 고정 칸 합 920px이 본문보다 넓어, 칸을 글자에 맞게 줄이고 층 칸이 남는 폭을 나눠 가짐 */
  ${LAPTOP} {
    th:nth-of-type(1) {
      width: 120px;
    }

    th:nth-of-type(2) {
      width: 64px;
    }

    th:nth-of-type(3),
    th:nth-of-type(4),
    th:nth-of-type(5) {
      width: auto;
    }

    th:nth-of-type(6) {
      width: 120px;
    }
  }

  /* 층별 교직원 이름은 말줄임으로 숨기지 않고, 길면 칸 안에서 줄을 바꿔 다 보임 */
  td:nth-of-type(3),
  td:nth-of-type(4),
  td:nth-of-type(5) {
    overflow-wrap: anywhere;
    white-space: normal;
  }
`;

export const Muted = styled.span`
  color: ${Xquare_colors.slate[400]};
`;

export const SupervisionFormBox = styled.form`
  display: flex;
  flex-direction: column;
  max-width: 944px;
`;

// 비어 있을 때(required라 :invalid) 날짜 자리 글자를 안내 문구 색으로 보임
export const DateInput = styled(TitleInput)`
  /* 달력 아이콘이 날짜에서 너무 멀어지지 않게 함 */
  max-width: 360px;

  &:invalid {
    color: ${Xquare_colors.slate[400]};
  }

  &[aria-invalid="true"] {
    border-color: ${Xquare_colors.red[500]};
  }

  &::-webkit-calendar-picker-indicator {
    cursor: pointer;
  }
`;

export const ErrorText = styled.p`
  color: ${Xquare_colors.red[600]};
  font-size: 13px;
  line-height: normal;
  margin: 0;
`;

export const FloorList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const FloorRow = styled.div`
  align-items: center;
  display: flex;
  gap: 16px;
`;

export const FloorLabel = styled.label`
  color: ${Xquare_colors.slate[900]};
  flex: 0 0 80px;
  font-size: 14px;
  font-weight: 700;
`;

// Figma에서 버튼은 입력 카드 아래 30px에 있음
export const SupervisionFormActions = styled(FormActions)`
  padding-top: 30px;
`;
