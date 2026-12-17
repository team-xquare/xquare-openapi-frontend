import styled from "@emotion/styled";
import { NARROW } from "../../components/sidebar/sidebar-style";
import { Xquare_colors } from "../../styles/colors";
import type { AccessTier } from "./apply-content";

const BORDER = `1px solid ${Xquare_colors.slate[200]}`;
const STRONG_BORDER = `1px solid ${Xquare_colors.slate[400]}`;

const CONTROL = `
  background: ${Xquare_colors.white};
  border: ${STRONG_BORDER};
  border-radius: 8px;
  color: ${Xquare_colors.slate[900]};
  font: inherit;
  font-size: 15px;
  height: 48px;
  /* 고정 폭 칸도 좁은 화면에서는 본문 폭을 넘지 않음 */
  max-width: 100%;
  outline: none;

  &:focus-visible {
    border-color: ${Xquare_colors.purple[400]};
    box-shadow: 0 0 0 1px ${Xquare_colors.purple[400]};
  }
`;

export const ApplyPage = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 48px 58px 64px;
  word-break: keep-all;
`;

export const PageHead = styled.header`
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 32px;
`;

export const PageTitle = styled.h1`
  color: ${Xquare_colors.slate[900]};
  font-size: 28px;
  font-weight: 700;
  line-height: normal;
  margin: 0;
`;

// 제목 옆 총건수. 지금 조건(필터 · 검색)에 맞는 신청 수
export const TitleCount = styled.span`
  color: ${Xquare_colors.purple[400]};
  font-size: 20px;
  margin-left: 10px;
`;

export const PageDescription = styled.p`
  color: ${Xquare_colors.slate[600]};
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
    color: ${Xquare_colors.slate[600]};
  }
`;

export const FilterSelect = styled.select`
  ${CONTROL}
  cursor: pointer;
  padding: 0 38px 0 16px;
  width: 184px;
`;

export const SearchButton = styled.button`
  ${CONTROL}
  cursor: pointer;
  padding: 0 20px;

  &:hover,
  &:focus-visible {
    border-color: ${Xquare_colors.purple[400]};
    color: ${Xquare_colors.purple[400]};
  }
`;

export const RetryButton = styled.button`
  ${CONTROL}
  cursor: pointer;
  height: 40px;
  padding: 0 16px;

  &:hover,
  &:focus-visible {
    border-color: ${Xquare_colors.purple[400]};
    color: ${Xquare_colors.purple[400]};
  }
`;

export const CellStatus = styled.div`
  align-items: center;
  display: inline-flex;
  gap: 12px;
`;

export const ApplicationTable = styled.table`
  /* 좁은 화면에서는 칸이 글자 한두 개로 뭉개지지 않게 최소 폭을 두고 표만 가로로 스크롤 */
  ${NARROW} {
    min-width: 760px;
  }

  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;

  th {
    background: ${Xquare_colors.slate[50]};
    border-bottom: ${BORDER};
    color: ${Xquare_colors.slate[600]};
    font-size: 14px;
    font-weight: 700;
    height: 56px;
    padding: 0 12px;
    text-align: left;
  }

  th:nth-of-type(1) {
    width: 34%;
  }
  th:nth-of-type(2) {
    width: 7%;
  }
  th:nth-of-type(3) {
    width: 12%;
  }
  th:nth-of-type(4) {
    width: 10%;
  }
  th:nth-of-type(5) {
    width: 19%;
  }
  th:nth-of-type(6) {
    width: 18%;
  }

  td {
    border-bottom: ${BORDER};
    color: ${Xquare_colors.slate[900]};
    font-size: 15px;
    height: 66px;
    overflow: hidden;
    padding: 0 12px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

// 단계: 제한은 주황, 공개 · 교내는 회색
export const TierText = styled.span<{ $tier: AccessTier }>`
  color: ${({ $tier }) =>
    $tier === "제한"
      ? Xquare_colors.orange[600]
      : Xquare_colors.slate[600]};
`;

// 상태: 승인 대기는 주황, 승인은 초록, 반려는 빨강
export const StatusText = styled.span<{
  $status: "PENDING" | "APPROVED" | "REJECTED";
}>`
  color: ${({ $status }) =>
    $status === "PENDING"
      ? Xquare_colors.orange[600]
      : $status === "APPROVED"
        ? Xquare_colors.green[700]
        : Xquare_colors.red[600]};
  font-weight: 700;
`;

export const EmptyCell = styled.td`
  color: ${Xquare_colors.slate[600]};
  height: 120px !important;
  text-align: center;
`;
