import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_theme } from "../../styles/colors";
import { CALENDAR_MAX_LANES } from "../schedule-content";
import { TitleInput } from "../notice/page-style";

// 머리말, 버튼, 입력칸, 행 동작, 삭제 모달은 공지 화면 스타일(../notice/page-style)을 같이 씀

const BORDER_STRONG = `1px solid ${Xquare_theme.borderStrong}`;
const BORDER_DEFAULT = `1px solid ${Xquare_theme.border}`;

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

  option {
    color: ${Xquare_theme.text};
  }
`;

// 시간표 카드 머리말의 작은 선택 상자 (높이 36px)
export const SmallSelectBox = styled(SelectBox)`
  &::after {
    right: 13px;
  }
`;

export const SmallSelect = styled(Select)`
  font-size: 14px;
  height: 36px;
  padding: 0 32px 0 12px;
`;

export const FilterHint = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 13px;
  line-height: normal;
  margin: 0 0 20px;
`;

export const CardList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

export const Card = styled.section`
  background: ${Xquare_theme.bg};
  border: ${BORDER_DEFAULT};
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
`;

export const CardHead = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-between;
`;

export const CardHeading = styled.div`
  align-items: center;
  display: flex;
  gap: 10px;
  line-height: normal;
  white-space: nowrap;
`;

export const CardTitle = styled.h2`
  color: ${Xquare_theme.text};
  font-size: 18px;
  font-weight: 700;
  margin: 0;
`;

export const CardMeta = styled.span`
  color: ${Xquare_theme.textSub};
  font-size: 13px;
`;

const TABLE = `
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;

  th {
    background: ${Xquare_theme.surface};
    border-bottom: ${BORDER_DEFAULT};
    color: ${Xquare_theme.textSub};
    font-size: 13px;
    font-weight: 700;
    /* 공지 표와 같이 높이에 아래 구분선 1px을 포함 (머리줄 48px, 행 56px) */
    height: 49px;
    padding: 0 16px;
    text-align: left;
  }

  td {
    border-bottom: ${BORDER_DEFAULT};
    color: ${Xquare_theme.text};
    font-size: 14px;
    height: 57px;
    overflow: hidden;
    padding: 0 16px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

// 날짜 · 제목 · 설명 · 관리. 설명 칸이 남는 폭을 채움
export const ScheduleTable = styled.table`
  ${TABLE}
  /* 본문이 이보다 좁으면 제목 · 설명 칸을 뭉개지 않고 표만 가로로 스크롤 */
  min-width: 760px;

  /* 여러 날 일정 "2026-11-30 ~ 2026-12-04"가 끝나는 날까지 다 보이는 폭 */
  th:nth-of-type(1) {
    width: 216px;
  }

  th:nth-of-type(2) {
    width: 36%;
  }

  th:nth-of-type(4) {
    width: 124px;
  }
`;

// 제목 칸. 긴 제목은 말줄임하고 나이스 태그는 끝까지 보이게 함
export const TitleCell = styled.span`
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
`;

export const TitleText = styled.span`
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
`;

// 조회 조건 줄 오른쪽 끝의 리스트 · 캘린더 전환
export const ViewSwitch = styled.div`
  display: flex;
  margin-left: auto;
`;

export const ViewButton = styled.button`
  background: ${Xquare_theme.bg};
  border: ${BORDER_STRONG};
  color: ${Xquare_theme.textSub};
  cursor: pointer;
  font: inherit;
  font-size: 15px;
  height: 44px;
  padding: 0 16px;
  white-space: nowrap;

  &:first-of-type {
    border-radius: 8px 0 0 8px;
  }

  /* 맞닿은 테두리가 두 줄로 보이지 않게 겹침 */
  &:last-of-type {
    border-radius: 0 8px 8px 0;
    margin-left: -1px;
  }

  &[aria-pressed="true"] {
    background: ${Xquare_theme.accentSoft};
    border-color: ${Xquare_theme.accentFocus};
    color: ${Xquare_theme.accentText};
    font-weight: 700;
    position: relative;
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accentFocus};
    outline-offset: 2px;
    position: relative;
  }
`;

// 캘린더 위의 불러오는 중 · 실패 · 일정 없음 안내
export const CalendarStatus = styled.div`
  color: ${Xquare_theme.textSub};
  font-size: 14px;
  padding: 12px 0;
  text-align: center;
`;

// 일곱 칸이 40px 남짓으로 좁아지는 휴대폰 폭
const PHONE = "@media (max-width: 600px)";

// 휴대폰에서는 카드 여백을 줄여 날짜 칸을 넓힘
export const CalendarCard = styled(Card)`
  ${PHONE} {
    padding: 16px 8px;
  }
`;

export const CalendarBox = styled.div`
  border: ${BORDER_DEFAULT};
  border-radius: 8px;
  overflow: hidden;
`;

const WEEK_COLUMNS = `
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
`;

export const CalendarWeekdays = styled.div`
  ${WEEK_COLUMNS}
  background: ${Xquare_theme.surface};
  color: ${Xquare_theme.textSub};
  font-size: 13px;
  font-weight: 700;
  line-height: 36px;
  text-align: center;
`;

// 한 주. 1행은 날짜 숫자, 그 아래는 일정 줄과 "+N" 줄, 마지막은 남는 자리
export const CalendarWeekRow = styled.ul`
  ${WEEK_COLUMNS}
  border-top: ${BORDER_DEFAULT};
  grid-template-rows: 36px repeat(${CALENDAR_MAX_LANES + 1}, auto) minmax(8px, 1fr);
  /* 막대의 z-index가 캘린더 밖에 영향을 주지 않게 함 */
  isolation: isolate;
  list-style: none;
  margin: 0;
  min-height: 112px;
  padding: 0;

  ${PHONE} {
    min-height: 88px;
  }
`;

// 안의 링크들이 한 주 격자에 바로 놓이게 함
export const DayItem = styled.li`
  display: contents;
`;

const DAY_CELL = `
  /* 왼쪽 구분선. 일요일 칸의 선은 캘린더 테두리 밖이라 잘림 */
  box-shadow: -1px 0 0 ${Xquare_theme.border};
  grid-row: 1 / -1;
`;

export const BlankDay = styled.li`
  ${DAY_CELL}
  background: ${Xquare_theme.surface};
`;

// 칸 전체가 눌리는 등록 링크
export const DayLink = styled(Link)`
  ${DAY_CELL}
  color: ${Xquare_theme.text};
  padding: 6px;

  &:hover {
    background: ${Xquare_theme.surface};
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accentFocus};
    outline-offset: -2px;
  }
`;

export const DayNumber = styled.span`
  border-radius: 12px;
  display: block;
  font-size: 13px;
  height: 24px;
  line-height: 24px;
  text-align: center;
  width: 24px;

  [aria-current="date"] > & {
    background: ${Xquare_theme.accent};
    color: ${Xquare_theme.onAccent};
    font-weight: 700;
  }
`;

// 걸친 날만큼 이어지는 일정 막대. 앞뒤 주 · 달로 이어지는 쪽은 칸 끝까지 붙임
export const ScheduleBar = styled(Link)`
  align-items: center;
  background: ${Xquare_theme.accentSoft};
  border-radius: 4px;
  color: ${Xquare_theme.text};
  display: flex;
  font-size: 13px;
  height: 28px;
  line-height: 1.2;
  margin: 0 4px 4px;
  min-width: 0;
  padding: 0 8px;
  /* 뒤에 오는 날짜 칸보다 위에 놓음 */
  z-index: 1;

  /* 나이스 일정은 배경 없이 테두리만 둬서 학교 일정과 구분 */
  &[data-neis] {
    background: transparent;
    box-shadow: inset 0 0 0 1px ${Xquare_theme.borderStrong};
  }

  &[data-continues-before] {
    border-bottom-left-radius: 0;
    border-top-left-radius: 0;
    margin-left: 0;
  }

  &[data-continues-after] {
    border-bottom-right-radius: 0;
    border-top-right-radius: 0;
    margin-right: 0;
  }

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accentFocus};
    outline-offset: -2px;
  }

  /* 휴대폰에서는 글자를 줄이고 두 줄까지 보여 줌 */
  ${PHONE} {
    font-size: 11px;
    height: 36px;
    margin: 0 1px 2px;
    padding: 0 3px;
  }
`;

export const ScheduleBarTitle = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  ${PHONE} {
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    display: -webkit-box;
    white-space: normal;
    word-break: break-all;
  }
`;

export const MoreLink = styled(Link)`
  border-radius: 4px;
  color: ${Xquare_theme.textSub};
  font-size: 13px;
  font-weight: 700;
  line-height: 28px;
  margin: 0 4px 4px;
  padding: 0 8px;
  z-index: 1;

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accentFocus};
    outline-offset: -2px;
  }

  ${PHONE} {
    line-height: 36px;
    margin: 0 1px 2px;
    padding: 0;
    text-align: center;
  }
`;

export const TimetableControls = styled.div`
  display: flex;
  flex: 0 1 auto;
  flex-wrap: wrap;
  gap: 8px;
`;

// 교시 · 월~금. 요일 칸이 남는 폭을 똑같이 나눔
export const TimetableTable = styled.table`
  ${TABLE}
  /* 본문이 이보다 좁으면 요일 칸을 뭉개지 않고 표만 가로로 스크롤 */
  min-width: 720px;

  thead th:first-of-type {
    width: 120px;
  }

  thead th[data-today] {
    color: ${Xquare_theme.accentText};
  }

  /* 교시 칸은 행 머리지만 본문 행과 같은 모양 */
  tbody th {
    background: none;
    color: ${Xquare_theme.text};
    font-size: 14px;
    font-weight: 500;
  }

  /* 행 높이 64px + 아래 구분선 1px */
  tbody th,
  td {
    height: 65px;
  }

  /* 긴 과목명은 자르지 않고 칸 안에서 줄바꿈함 (칸 높이가 늘어남).
     한글은 띄어쓰기에서 나누고, 칸보다 긴 낱말은 중간에서 나눔 */
  td {
    line-height: normal;
    overflow-wrap: anywhere;
    padding: 8px 16px;
    white-space: normal;
    word-break: keep-all;
  }
`;

export const TimetableDate = styled.span`
  color: ${Xquare_theme.textHint};
  font-size: 12px;
  font-weight: 400;
  /* 앞의 공백(약 3px)과 합쳐 요일과 6px 간격 */
  margin-left: 3px;

  [data-today] > & {
    color: inherit;
  }
`;

export const CellStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  line-height: normal;
`;

export const CellSub = styled.span`
  color: ${Xquare_theme.textHint};
  font-size: 12px;
  font-weight: 400;
`;

export const LessonSubject = styled.span`
  align-items: center;
  display: flex;
  gap: 6px;

  &[data-changed] {
    color: ${Xquare_theme.accentText};
    font-weight: 500;
  }
`;

export const NoLesson = styled.span`
  color: ${Xquare_theme.textHint};
`;

export const ScheduleFormBox = styled.form`
  display: flex;
  flex-direction: column;
  max-width: 944px;
`;

export const FieldHint = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 13px;
  line-height: normal;
  margin: 0;
`;

// 비어 있을 때 브라우저가 보여주는 "연도-월-일"을 placeholder처럼 흐리게
export const DateInput = styled(TitleInput)`
  /* 달력 아이콘이 날짜에서 너무 멀어지지 않게 함 */
  max-width: 360px;

  &[data-empty] {
    color: ${Xquare_theme.textSub};
  }
`;
