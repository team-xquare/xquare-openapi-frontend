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

  &:focus-visible {
    border-color: ${Xquare_theme.accentFocus};
    outline: 2px solid ${Xquare_theme.accentSoft};
    outline-offset: 0;
  }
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

export const StudentPage = styled.div`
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
  font-weight: 700;
  margin: 0;
`;

export const PageDescription = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 15px;
  margin: 0;
`;

export const PrimaryButton = styled.button`
  ${BUTTON}
  background: ${Xquare_theme.accent};
  border: 0;
  color: ${Xquare_theme.onAccent};
  font-weight: 700;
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
  padding: 0 16px;
  width: 322px;

  &::placeholder {
    color: ${Xquare_theme.textSub};
  }
`;

export const SearchButton = styled.button`
  ${BUTTON}
  background: ${Xquare_theme.bg};
  border: ${STRONG_BORDER};
  color: ${Xquare_theme.text};
  font-weight: 500;
`;

export const Notice = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 14px;
  margin: 0 0 24px;
`;

export const StudentTable = styled.table`
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;

  /* 본문이 이보다 좁으면 칸이 말줄임으로 뭉개지지 않게 표만 가로로 스크롤 */
  min-width: 860px;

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

  /* 학생 API에 학과가 없어 학과 칸을 빼고 나머지 칸에 나눔 */
  th:nth-of-type(1) {
    width: 16%;
  }
  th:nth-of-type(2) {
    width: 14%;
  }
  th:nth-of-type(3) {
    width: 30%;
  }
  th:nth-of-type(4) {
    width: 20%;
  }
  th:nth-of-type(5) {
    width: 20%;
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

export const EmptyCell = styled.td`
  height: 120px !important;
  text-align: center;
`;

// 목록을 불러오지 못했을 때의 다시 시도 버튼. 검색 버튼과 같은 모양
export const RetryButton = styled(SearchButton)``;
