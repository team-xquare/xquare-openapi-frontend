import styled from "@emotion/styled";
import { NARROW } from "../../components/sidebar/sidebar-style";
import { Xquare_theme } from "../../styles/colors";

const BORDER = `1px solid ${Xquare_theme.border}`;
const STRONG_BORDER = `1px solid ${Xquare_theme.borderStrong}`;

const CONTROL = `
  background: ${Xquare_theme.bg};
  border: ${STRONG_BORDER};
  border-radius: 8px;
  color: ${Xquare_theme.text};
  font: inherit;
  font-size: 15px;
  height: 48px;
  /* 고정 폭 칸도 좁은 화면에서는 본문 폭을 넘지 않음 */
  max-width: 100%;
  outline: none;

  &:focus-visible {
    border-color: ${Xquare_theme.accentFocus};
    box-shadow: 0 0 0 1px ${Xquare_theme.accentFocus};
  }
`;

export const ApplyPage = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 48px 58px 64px;
  word-break: keep-all;

  /* 좁은 화면에서는 좌우 여백을 줄여 본문 폭을 확보함 */
  ${NARROW} {
    padding: 32px 20px 48px;
  }
`;

export const PageHead = styled.header`
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 32px;
`;

export const PageTitle = styled.h1`
  color: ${Xquare_theme.text};
  font-size: 28px;
  font-weight: 700;
  line-height: normal;
  margin: 0;
`;

// 제목 옆 총건수. 지금 조건(필터 · 검색)에 맞는 신청 수
export const TitleCount = styled.span`
  color: ${Xquare_theme.accentText};
  font-size: 20px;
  margin-left: 10px;
`;

export const PageDescription = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 15px;
  line-height: normal;
  margin: 0;
`;

export const FilterBar = styled.form`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
`;

export const SearchInput = styled.input`
  ${CONTROL}
  padding: 0 16px;
  width: min(100%, 420px);

  &::placeholder {
    color: ${Xquare_theme.textSub};
  }
`;

// 기본 화살표 대신 다른 관리 화면과 같은 ▾ 글자를 오른쪽에 그림
export const FilterSelectBox = styled.span`
  display: inline-flex;
  flex: none;
  max-width: 100%;
  position: relative;
  width: 184px;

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

export const FilterSelect = styled.select`
  ${CONTROL}
  appearance: none;
  cursor: pointer;
  padding: 0 40px 0 16px;
  width: 100%;
`;

export const SearchButton = styled.button`
  ${CONTROL}
  cursor: pointer;
  padding: 0 20px;

  &:hover,
  &:focus-visible {
    border-color: ${Xquare_theme.accentFocus};
    color: ${Xquare_theme.accentText};
  }
`;

export const RetryButton = styled.button`
  ${CONTROL}
  cursor: pointer;
  height: 40px;
  padding: 0 16px;

  &:hover,
  &:focus-visible {
    border-color: ${Xquare_theme.accentFocus};
    color: ${Xquare_theme.accentText};
  }
`;

export const CellStatus = styled.div`
  align-items: center;
  display: inline-flex;
  gap: 12px;
`;

export const ApplicationTable = styled.table`
  /* 칸이 7개라 사이드바를 펼친 1024~1439px에서도 뭉개지지 않게 최소 폭을 두고 표만 가로로 스크롤 */
  min-width: 960px;

  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;

  th {
    background: ${Xquare_theme.surface};
    border-bottom: ${BORDER};
    color: ${Xquare_theme.textSub};
    font-size: 13px;
    font-weight: 700;
    /* 공지 표와 같은 높이. 머리줄 48px + 구분선 1px */
    height: 49px;
    padding: 0 12px;
    text-align: left;
  }

  /* 단계 태그가 잘리지 않는 폭 */
  th:nth-of-type(2) {
    width: 80px;
  }
  th:nth-of-type(3) {
    width: 11%;
  }
  th:nth-of-type(4) {
    width: 10%;
  }
  /* 날짜 "2026-11-24 19:39"가 잘리지 않는 폭. 남는 폭은 프로젝트 칸이 가짐 */
  th:nth-of-type(5),
  th:nth-of-type(6) {
    width: 168px;
  }
  th:nth-of-type(7) {
    width: 12%;
  }

  td {
    border-bottom: ${BORDER};
    color: ${Xquare_theme.text};
    font-size: 14px;
    /* 행 56px + 구분선 1px */
    height: 57px;
    overflow: hidden;
    padding: 0 12px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

// 프로젝트 · 분야 아래의 사용 목적 또는 반려 사유. 한 줄만 보이고 넘치면 …
export const RowNote = styled.span`
  color: ${Xquare_theme.textSub};
  display: block;
  font-size: 13px;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const EmptyCell = styled.td`
  color: ${Xquare_theme.textSub};
  height: 120px !important;
  text-align: center;
`;
