import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_colors } from "../../styles/colors";
import { RowDeleteButton } from "../../components/row-link";
import { NARROW } from "../../components/sidebar/sidebar-style";
import {
  ContentTextarea,
  FormActions,
  NoticePage,
  NoticeTable,
  SecondaryButton,
  TitleInput,
} from "../notice/page-style";

// 머리말, 버튼, 입력칸, 폼 카드, 삭제 모달은 공지 화면 스타일(../notice/page-style)을 같이 씀

const BORDER_STRONG = `1px solid ${Xquare_colors.slate[400]}`;

// Figma 급식 목록의 `미등록` 글자색. 색상 토큰에 없어 이 화면에만 둠
const WARNING_TEXT = "#B45309";

// 좁은 화면에서 좌우 여백 58px은 표 자리를 너무 먹어 줄임
export const MealPage = styled(NoticePage)`
  ${NARROW} {
    padding: 32px 20px 48px;
  }
`;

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
})<{ width: number }>`
  display: inline-flex;
  flex: 0 0 auto;
  max-width: 100%;
  position: relative;
  width: ${({ width }) => width}px;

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

// 날짜 | 조식 | 중식 | 석식 | 관리. 사이드바를 펼친 1024px에서도 칸이 무너지지 않게 비율로 나눔
export const MealTable = styled(NoticeTable)`
  /* 좁은 화면에서는 메뉴 칸이 너무 좁아지지 않게 하고 표만 가로로 스크롤 */
  ${NARROW} {
    min-width: 800px;
  }

  /* 날짜 "12/31(수)"가 사이드바를 펼친 1024px에서도 잘리지 않는 폭. 남는 폭은 세 끼니가 나눠 가짐 */
  th:nth-of-type(1) {
    width: 112px;
  }

  /* 공지 표에서 물려받은 고정 폭을 풀어 세 끼니가 남는 폭을 똑같이 나눠 가짐 */
  th:nth-of-type(2),
  th:nth-of-type(3),
  th:nth-of-type(4) {
    width: auto;
  }

  th:nth-of-type(5) {
    width: 120px;
  }

  /* 미등록 · 급식 없음 날은 옅은 배경 */
  tr[data-state="empty"] td,
  tr[data-state="off"] td {
    background: ${Xquare_colors.slate[50]};
  }
`;

// 메뉴는 말줄임으로 숨기지 않고, 길면 칸 안에서 줄을 바꿔 다 보임
export const MenuCell = styled.td`
  && {
    line-height: 1.5;
    overflow-wrap: anywhere;
    padding-bottom: 12px;
    padding-top: 12px;
    white-space: normal;
  }
`;

export const Weekday = styled.span`
  color: ${Xquare_colors.slate[600]};

  &[data-weekend] {
    color: ${Xquare_colors.red[600]};
  }
`;

export const DayBadge = styled.span`
  color: ${Xquare_colors.slate[600]};
  font-weight: 700;

  &[data-tone="warning"] {
    color: ${WARNING_TEXT};
  }
`;

export const MenuNone = styled.span`
  color: ${Xquare_colors.slate[400]};
`;

// 지우는 버튼이 목록에서 튀지 않게 평소엔 회색, 올렸을 때만 빨강
export const MealDeleteButton = styled(RowDeleteButton)`
  color: ${Xquare_colors.slate[600]};

  &:hover {
    color: ${Xquare_colors.red[600]};
  }
`;

export const MealFormBox = styled.form`
  display: flex;
  flex-direction: column;
  max-width: 824px;
`;

// 비어 있을 때(required라 :invalid) 날짜 자리 글자를 안내 문구 색으로 보임
export const DateInput = styled(TitleInput)`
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

// 한 줄에 메뉴 하나. Figma 입력칸 높이(7줄)에 맞춤
export const MenuTextarea = styled(ContentTextarea)`
  height: auto;
  padding: 12px 16px;
`;

// 입력한 메뉴가 나뉘는 모양을 보여 주는 테두리 태그
export const MenuChips = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const MenuChip = styled.li`
  border: 1px solid ${Xquare_colors.slate[400]};
  border-radius: 999px;
  color: ${Xquare_colors.slate[900]};
  font-size: 13px;
  line-height: normal;
  max-width: 100%;
  overflow-wrap: anywhere;
  padding: 4px 10px;
`;

export const ErrorText = styled.p`
  color: ${Xquare_colors.red[600]};
  font-size: 13px;
  line-height: normal;
  margin: 0;
`;

// 겹치는 날짜 오류 옆에서 그 날짜 수정 화면으로 보내는 링크
export const ErrorLink = styled(Link)`
  color: inherit;
  font-weight: 700;
  margin-left: 8px;
  text-decoration: underline;
`;

// Figma에서 버튼은 입력 카드 아래 30px에 있음
export const MealFormActions = styled(FormActions)`
  padding-top: 30px;
`;

// 수정 화면에서 그 날짜에 급식이 없을 때의 `급식 입력`. 보조 버튼과 같은 모양의 링크
export const SecondaryLink = SecondaryButton.withComponent(Link);
