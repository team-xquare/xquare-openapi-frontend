import styled from "@emotion/styled";
import { NARROW } from "../../components/sidebar/sidebar-style";
import { Xquare_colors } from "../../styles/colors";

// 활용신청 목록(apply/page-style.ts)과 같은 모양을 쓰되, 그쪽 파일이 따로 바뀌는 중이라 여기에 복사해 둡니다.
const BORDER = `1px solid ${Xquare_colors.slate[200]}`;
const STRONG_BORDER = `1px solid ${Xquare_colors.slate[400]}`;
// admin 팔레트에 초록이 없어 성공 응답 색은 이 화면에서만 씁니다.
// 흰 배경 글자 대비 4.5:1 이상(WCAG AA)이 되도록 고른 값 (5.0:1)
const OK_COLOR = "#0C8048";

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

export const UsagePage = styled.div`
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
  color: ${Xquare_colors.slate[900]};
  font-size: 28px;
  font-weight: 700;
  line-height: normal;
  margin: 0;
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

// 상세 조건 버튼부터 검색 버튼까지는 늘 다음 줄에 모아 둠
export const DetailFilterRow = styled.div`
  align-items: center;
  display: flex;
  flex: 1 0 100%;
  flex-wrap: wrap;
  gap: 12px;
  min-width: 0;
`;

export const SearchInput = styled.input`
  ${CONTROL}
  flex: 1 1 220px;
  min-width: 0;
  padding: 0 16px;

  &::placeholder {
    color: ${Xquare_colors.slate[600]};
  }
`;

// 기본 화살표 대신 다른 관리 화면과 같은 ▾ 글자를 오른쪽에 그림
export const FilterSelectBox = styled.span`
  display: inline-flex;
  flex: none;
  max-width: 100%;
  position: relative;
  /* "응답 코드 전체" 같은 가장 긴 옵션이 잘리지 않고, 1440px에서 검색칸과 선택칸 다섯 개가 한 줄에 들어가는 폭 */
  width: 152px;

  &::after {
    color: ${Xquare_colors.slate[600]};
    content: "▾";
    font-size: 14px;
    pointer-events: none;
    position: absolute;
    right: 14px;
    top: 50%;
    transform: translateY(-50%);
  }
`;

export const FilterSelect = styled.select`
  ${CONTROL}
  appearance: none;
  cursor: pointer;
  padding: 0 32px 0 16px;
  width: 100%;
`;

export const DateInput = styled.input`
  ${CONTROL}
  flex: none;
  padding: 0 12px;
  width: 168px;
`;

// 값을 넣으면 placeholder가 사라지므로 칸 앞에 이름을 붙임
export const IdField = styled.label`
  align-items: center;
  color: ${Xquare_colors.slate[600]};
  display: inline-flex;
  font-size: 14px;
  font-weight: 700;
  gap: 8px;
  max-width: 100%;
  white-space: nowrap;
`;

export const IdInput = styled.input`
  ${CONTROL}
  flex: none;
  font-weight: 400;
  padding: 0 16px;
  width: 112px;

  &::placeholder {
    color: ${Xquare_colors.slate[600]};
  }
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

export const UsageTable = styled.table`
  /* 칸이 8개라 사이드바를 펼친 1024~1439px에서도 뭉개지지 않게 최소 폭을 두고 표만 가로로 스크롤 */
  min-width: 1020px;

  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;

  th {
    background: ${Xquare_colors.slate[50]};
    border-bottom: ${BORDER};
    color: ${Xquare_colors.slate[600]};
    font-size: 13px;
    font-weight: 700;
    /* 공지 표와 같은 높이. 머리줄 48px + 구분선 1px */
    height: 49px;
    padding: 0 12px;
    text-align: left;
  }

  /* 시각 · 메서드 · 응답 코드 · 응답 시간 · 번호 · 키가 잘리지 않는 폭. 남는 폭은 경로 칸이 가짐 */
  th:nth-of-type(1) {
    width: 152px;
  }
  th:nth-of-type(2),
  th:nth-of-type(5) {
    width: 92px;
  }
  th:nth-of-type(4),
  th:nth-of-type(6),
  th:nth-of-type(8) {
    width: 84px;
  }
  th:nth-of-type(7) {
    width: 148px;
  }

  td {
    border-bottom: ${BORDER};
    color: ${Xquare_colors.slate[900]};
    font-size: 14px;
    /* 행 56px + 구분선 1px */
    height: 57px;
    overflow: hidden;
    padding: 0 12px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

// API 경로. user 앱 Xquare_fonts.mono에서 admin이 불러오지 않는 Roboto Mono만 뺀 글꼴
export const RoutePath = styled.span`
  font-family:
    ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
`;

// 응답 코드는 성공이면 초록, 실패면 빨강으로 구분
export const Status = styled.span<{ ok: boolean }>`
  color: ${({ ok }) => (ok ? OK_COLOR : Xquare_colors.red[600])};
  font-weight: 700;
`;

// 목록 위에 띄우는 불러오기 실패 알림
export const AlertBar = styled.div`
  align-items: center;
  background: ${Xquare_colors.slate[50]};
  border: ${BORDER};
  border-radius: 8px;
  color: ${Xquare_colors.red[600]};
  display: flex;
  flex-wrap: wrap;
  font-size: 15px;
  gap: 12px;
  margin-bottom: 16px;
  padding: 12px 16px;
`;

export const CellStatus = styled.div`
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const EmptyCell = styled.td`
  color: ${Xquare_colors.slate[600]};
  height: 120px !important;
  text-align: center;
`;
