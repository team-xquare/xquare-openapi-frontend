import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_theme } from "../../styles/colors";
import { NARROW } from "../../components/sidebar/sidebar-style";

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
  padding: 0 16px;
  &:focus-visible {
    border-color: ${Xquare_theme.accentFocus};
    outline: 2px solid ${Xquare_theme.accentSoft};
  }
  &::placeholder { color: ${Xquare_theme.textSub}; }
`;

const BUTTON = `
  align-items: center;
  border-radius: 8px;
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  font-size: 15px;
  height: 44px;
  justify-content: center;
  padding: 0 20px;
  white-space: nowrap;
`;

export const TeacherPage = styled.div`
  display: flex;
  flex-direction: column;
  padding: 48px 58px 64px;
  word-break: keep-all;

  ${NARROW} {
    padding: 32px 20px 48px;
  }
`;

export const PageHead = styled.header`
  align-items: flex-start;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  margin-bottom: 34px;

  /* 등록 버튼 둘이 설명 자리를 좁혀 여러 줄로 꺾이지 않게 아래로 내림 (공지 목록과 같음) */
  ${NARROW} {
    flex-direction: column;
  }
`;

export const Heading = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const PageTitle = styled.h1`
  color: ${Xquare_theme.text};
  font-size: 28px;
  margin: 0;
`;

export const PageDescription = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 15px;
  margin: 0;
`;

export const PrimaryLink = styled(Link)`
  ${BUTTON}
  background: ${Xquare_theme.accent};
  color: ${Xquare_theme.onAccent};
  font-weight: 700;
`;

export const FilterBar = styled.form`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
`;

export const SearchInput = styled.input`
  ${CONTROL}
  width: 246px;
`;

export const OfficeInput = styled.input`
  ${CONTROL}
  width: 178px;
`;

export const SearchButton = styled.button`
  ${BUTTON}
  background: ${Xquare_theme.bg};
  border: ${STRONG_BORDER};
  color: ${Xquare_theme.text};
  font-weight: 500;
`;

// 목록을 불러오지 못했을 때 표 칸 안의 다시 시도 버튼. 검색 버튼과 같은 모양
export const RetryButton = styled(SearchButton)``;

export const Notice = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 14px;
  margin: 0 0 24px;
`;

export const TeacherTable = styled.table`
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;

  /* 본문이 이보다 좁으면 칸이 말줄임으로 뭉개지지 않게 표만 가로로 스크롤 */
  min-width: 960px;

  th {
    background: ${Xquare_theme.surface};
    border-bottom: ${BORDER};
    color: ${Xquare_theme.textSub};
    font-size: 13px;
    font-weight: 700;
    /* 머리줄 48px + 구분선 1px (공지 표와 같음) */
    height: 49px;
    padding: 0 16px;
    text-align: left;
  }

  th:nth-of-type(1) {
    width: 16%;
  }
  th:nth-of-type(2) {
    width: 13%;
  }
  th:nth-of-type(3) {
    width: 11%;
  }
  th:nth-of-type(4) {
    width: 14%;
  }
  th:nth-of-type(5) {
    width: 13%;
  }
  th:nth-of-type(6) {
    width: 17%;
  }
  th:nth-of-type(7) {
    width: 16%;
  }

  td {
    border-bottom: ${BORDER};
    color: ${Xquare_theme.text};
    font-size: 14px;
    /* 행 56px + 구분선 1px */
    height: 57px;
    overflow: hidden;
    padding: 0 16px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

export const Dash = styled.span`
  color: ${Xquare_theme.textHint};
`;

// 이름 옆에 부장 태그를 둠. 이름이 길면 태그 대신 이름을 줄임
export const NameCell = styled.div`
  align-items: center;
  display: flex;
  gap: 8px;

  a {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

// user 앱 태그처럼 배경 없는 얇은 테두리 태그
export const LeaderTag = styled.span`
  border: 1px solid ${Xquare_theme.borderStrong};
  border-radius: 4px;
  color: ${Xquare_theme.textSub};
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
  padding: 1px 8px;
`;

export const EmptyCell = styled.td`
  height: 120px !important;
  text-align: center;
`;
