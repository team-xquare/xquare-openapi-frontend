import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_theme } from "../../styles/colors";
import { NARROW } from "../../components/sidebar/sidebar-style";
import {
  FormActions,
  NoticeTable,
  PrimaryButton,
  SecondaryButton,
  TitleInput,
} from "../notice/page-style";

// 머리말, 버튼, 입력칸, 폼 카드, 삭제 모달은 공지 화면 스타일(../notice/page-style)을 같이 씀

const BORDER_STRONG = `1px solid ${Xquare_theme.borderStrong}`;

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

export const Select = styled.select`
  appearance: none;
  background: ${Xquare_theme.bg};
  border: ${BORDER_STRONG};
  border-radius: 8px;
  color: ${Xquare_theme.text};
  cursor: pointer;
  font: inherit;
  font-size: 15px;
  height: 48px;
  padding: 0 40px 0 16px;
  width: 100%;

  &:focus {
    border-color: ${Xquare_theme.accentFocus};
    outline: none;
  }

  /* 테두리 색만으로는 잘 안 보여 두께를 더함 */
  &:focus-visible {
    box-shadow: 0 0 0 1px ${Xquare_theme.accentFocus};
  }
`;

export const Hint = styled.p`
  color: ${Xquare_theme.textSub};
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
    background: ${Xquare_theme.surface};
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
  color: ${Xquare_theme.textSub};

  &[data-weekend] {
    color: ${Xquare_theme.danger};
  }
`;

export const DayBadge = styled.span`
  color: ${Xquare_theme.textSub};
  font-weight: 700;

  &[data-tone="warning"] {
    color: ${Xquare_theme.warning};
  }
`;

export const MenuNone = styled.span`
  color: ${Xquare_theme.textHint};
`;

export const MealFormBox = styled.form`
  display: flex;
  flex-direction: column;
  max-width: 944px;
`;

// 비어 있을 때(required라 :invalid) 날짜 자리 글자를 안내 문구 색으로 보임
export const DateInput = styled(TitleInput)`
  /* 달력 아이콘이 날짜에서 너무 멀어지지 않게 함 */
  max-width: 360px;

  &:invalid {
    color: ${Xquare_theme.textHint};
  }

  &[aria-invalid="true"] {
    border-color: ${Xquare_theme.dangerLine};
  }

  &::-webkit-calendar-picker-indicator {
    cursor: pointer;
  }
`;

// 끼니마다 메뉴 입력칸 목록. 칸이 많아도 길게 늘어지지 않게 폭이 되는 만큼 옆으로 놓음
export const MenuList = styled.ul`
  display: grid;
  gap: 8px 16px;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const MenuItem = styled.li`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
`;

export const MenuRow = styled.div`
  align-items: center;
  display: flex;
`;

export const MenuInput = styled(TitleInput)`
  flex: 1;
  min-width: 0;
`;

// 칸을 지우는 X. 목록의 삭제 버튼처럼 평소 회색, 올리거나 포커스했을 때만 빨강
export const MenuRemoveButton = styled.button`
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: 8px;
  color: ${Xquare_theme.textSub};
  cursor: pointer;
  display: inline-flex;
  flex: 0 0 auto;
  height: 48px;
  justify-content: center;
  padding: 0;
  width: 44px;

  &:hover:not(:disabled),
  &:focus-visible {
    color: ${Xquare_theme.danger};
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accentFocus};
    outline-offset: -2px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
`;

export const MenuAddButton = styled(SecondaryButton)`
  align-self: flex-start;
`;

export const ErrorText = styled.p`
  color: ${Xquare_theme.danger};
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

// 급식 없음 저장 확인 창의 확인 버튼. 지우는 동작이 아니라 Danger 대신 기본 버튼 색을 씀
export const ModalConfirmButton = styled(PrimaryButton)`
  font-size: 14px;
`;
