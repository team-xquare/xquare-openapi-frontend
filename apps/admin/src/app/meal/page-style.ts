import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_colors } from "../../styles/colors";
import {
  ContentTextarea,
  FormActions,
  SecondaryButton,
  TitleInput,
} from "../notice/page-style";

// 머리말, 버튼, 입력칸, 폼 카드, 삭제 모달은 공지 화면 스타일(../notice/page-style)을 같이 씀

const BORDER_STRONG = `1px solid ${Xquare_colors.slate[400]}`;
const BORDER_DEFAULT = `1px solid ${Xquare_colors.slate[200]}`;

// Figma 급식 목록의 `미등록` 글자색. 색상 토큰에 없어 이 화면에만 둠
const WARNING_TEXT = "#B45309";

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

export const DayList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 16px;
  list-style: none;
  margin: 0;
  padding: 0;
`;

// 미등록·급식 없음 날짜는 옅은 배경
export const DayCard = styled.li`
  background: ${Xquare_colors.white};
  border: ${BORDER_DEFAULT};
  border-radius: 12px;
  padding: 20px 24px;

  &[data-state="empty"],
  &[data-state="off"] {
    background: ${Xquare_colors.slate[50]};
  }

  &[data-clickable] {
    cursor: pointer;
  }

  &[data-clickable]:hover {
    border-color: ${Xquare_colors.slate[400]};
  }
`;

export const DayHead = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
  min-height: 20px;
`;

export const DayTitle = styled.h2`
  align-items: center;
  color: ${Xquare_colors.slate[900]};
  display: flex;
  font-size: 16px;
  font-weight: 700;
  gap: 10px;
  line-height: normal;
  margin: 0;
`;

export const Weekday = styled.span`
  color: ${Xquare_colors.slate[600]};
  font-size: 14px;
  font-weight: 400;

  &[data-weekend] {
    color: ${Xquare_colors.red[600]};
  }
`;

export const DayBadge = styled.span`
  color: ${Xquare_colors.slate[600]};
  font-size: 12px;
  font-weight: 700;

  &[data-tone="warning"] {
    color: ${WARNING_TEXT};
  }
`;

export const SmallLink = styled(Link)`
  align-items: center;
  background: ${Xquare_colors.white};
  border: ${BORDER_STRONG};
  border-radius: 8px;
  color: ${Xquare_colors.slate[900]};
  display: inline-flex;
  flex: 0 0 auto;
  font-size: 14px;
  font-weight: 500;
  height: 36px;
  padding: 0 14px;

  &:focus-visible {
    outline: 2px solid ${Xquare_colors.purple[400]};
    outline-offset: 2px;
  }
`;

export const MealColumns = styled.div`
  display: grid;
  gap: 24px;
  /* 조식 · 중식 · 석식을 나란히 두다가 카드가 좁아지면 아래로 내림 */
  grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr));
  margin-top: 16px;
`;

// 띄어쓰기 없는 긴 메뉴 이름이 칸을 넓혀 카드 밖으로 넘치지 않게 칸 안에서 줄을 바꿈
export const MealColumn = styled.section`
  min-width: 0;
  overflow-wrap: anywhere;

  h3 {
    color: ${Xquare_colors.slate[600]};
    font-size: 13px;
    font-weight: 700;
    line-height: normal;
    margin: 0;
  }

  ul {
    color: ${Xquare_colors.slate[900]};
    display: flex;
    flex-direction: column;
    font-size: 14px;
    gap: 6px;
    line-height: normal;
    list-style: none;
    margin: 10px 0 0;
    padding: 0;
  }
`;

export const EmptyText = styled.p`
  color: ${Xquare_colors.slate[400]};
  font-size: 14px;
  line-height: normal;
  margin: 16px 0 0;
`;

export const MenuNone = styled.p`
  color: ${Xquare_colors.slate[400]};
  font-size: 14px;
  line-height: normal;
  margin: 10px 0 0;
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
