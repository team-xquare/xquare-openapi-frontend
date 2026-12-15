import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_colors } from "../../styles/colors";
import { NARROW } from "../../components/sidebar/sidebar-style";

const BORDER = `1px solid ${Xquare_colors.slate[200]}`;
const STRONG_BORDER = `1px solid ${Xquare_colors.slate[400]}`;
const CONTROL = `
  background: ${Xquare_colors.white};
  border: ${STRONG_BORDER};
  border-radius: 8px;
  color: ${Xquare_colors.slate[900]};
  font: inherit;
  font-size: 14px;
  height: 48px;
  /* 고정 폭 칸도 좁은 화면에서는 본문 폭을 넘지 않음 */
  max-width: 100%;
  padding: 0 16px;
  &:focus-visible {
    border-color: ${Xquare_colors.purple[400]};
    outline: 2px solid ${Xquare_colors.purple[100]};
  }
  &::placeholder { color: ${Xquare_colors.slate[400]}; }
`;

const BUTTON = `
  align-items: center;
  border-radius: 8px;
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  font-size: 14px;
  height: 48px;
  justify-content: center;
  padding: 0 20px;
  white-space: nowrap;
`;

export const TeacherPage = styled.main`
  display: flex;
  flex-direction: column;
  padding: 48px 58px 64px;
  word-break: keep-all;
`;

export const PageHead = styled.header`
  align-items: flex-start;
  display: flex;
  justify-content: space-between;
  margin-bottom: 34px;
`;

export const Heading = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const PageTitle = styled.h1`
  color: ${Xquare_colors.slate[900]};
  font-size: 28px;
  margin: 0;
`;

export const PageDescription = styled.p`
  color: ${Xquare_colors.slate[600]};
  font-size: 15px;
  margin: 0;
`;

export const PrimaryLink = styled(Link)`
  ${BUTTON}
  background: ${Xquare_colors.purple[400]};
  color: ${Xquare_colors.white};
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

export const FilterSelect = styled.select`
  ${CONTROL}
  cursor: pointer;
  padding-right: 34px;
  width: 156px;
`;

export const OfficeInput = styled.input`
  ${CONTROL}
  width: 178px;
`;

export const SearchButton = styled.button`
  ${BUTTON}
  background: ${Xquare_colors.white};
  border: ${STRONG_BORDER};
  color: ${Xquare_colors.slate[900]};
`;

// 목록을 불러오지 못했을 때 표 칸 안의 다시 시도 버튼. 검색 버튼과 같은 모양
export const RetryButton = styled(SearchButton)``;

export const Notice = styled.p`
  color: ${Xquare_colors.slate[600]};
  font-size: 14px;
  margin: 0 0 24px;
`;

export const TeacherTable = styled.table`
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;

  /* 좁은 화면에서만 표를 가로 스크롤로 넘기고, 칸이 말줄임으로 뭉개지지 않을 폭을 줌 */
  ${NARROW} {
    min-width: 960px;
  }

  th {
    background: ${Xquare_colors.slate[50]};
    border-bottom: ${BORDER};
    color: ${Xquare_colors.slate[600]};
    font-size: 14px;
    font-weight: 700;
    height: 56px;
    padding: 0 18px;
    text-align: left;
  }

  th:nth-of-type(1) {
    width: 10%;
  }
  th:nth-of-type(2) {
    width: 12%;
  }
  th:nth-of-type(3) {
    width: 10%;
  }
  th:nth-of-type(4) {
    width: 12%;
  }
  th:nth-of-type(5) {
    width: 12%;
  }
  th:nth-of-type(6) {
    width: 12%;
  }
  th:nth-of-type(7) {
    width: 8%;
  }
  th:nth-of-type(8) {
    width: 14%;
  }

  td {
    border-bottom: ${BORDER};
    color: ${Xquare_colors.slate[900]};
    font-size: 14px;
    height: 64px;
    overflow: hidden;
    padding: 0 18px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

export const Unassigned = styled.span`
  color: ${Xquare_colors.slate[400]};
`;

export const LeaderBadge = styled.span`
  background: ${Xquare_colors.purple[100]};
  border-radius: 999px;
  color: ${Xquare_colors.purple[400]};
  display: inline-flex;
  font-size: 13px;
  font-weight: 700;
  padding: 6px 12px;
`;

export const RowActions = styled.div`
  align-items: center;
  display: flex;
  gap: 14px;
`;

export const EditLink = styled(Link)`
  color: ${Xquare_colors.purple[400]};
  padding: 8px 0;
`;

export const DeleteButton = styled.button`
  background: transparent;
  border: 0;
  color: ${Xquare_colors.red[600]};
  cursor: pointer;
  font: inherit;
  padding: 8px 0;
`;

export const EmptyCell = styled.td`
  height: 120px !important;
  text-align: center;
`;

export const Pager = styled.div`
  align-items: center;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  padding-top: 24px;
`;

export const Total = styled.p`
  color: ${Xquare_colors.slate[600]};
  font-size: 14px;
  margin: 0;
`;

export const PageList = styled.nav`
  align-items: center;
  display: flex;
  gap: 8px;
`;

export const PageButton = styled.button`
  background: transparent;
  border: 0;
  border-radius: 8px;
  color: ${Xquare_colors.slate[600]};
  cursor: pointer;
  font: inherit;
  height: 40px;
  min-width: 40px;
  padding: 0 12px;

  &[aria-current="page"] {
    background: ${Xquare_colors.purple[100]};
    color: ${Xquare_colors.purple[400]};
    font-weight: 700;
  }

  &:disabled {
    border: ${STRONG_BORDER};
    color: ${Xquare_colors.slate[900]};
    cursor: not-allowed;
  }
`;
