import styled from "@emotion/styled";
import { NARROW } from "../../components/sidebar/sidebar-style";
import { Xquare_theme } from "../../styles/colors";

// 활용신청 목록(apply/page-style.ts)과 같은 모양을 쓰되, 그쪽 파일이 따로 바뀌는 중이라 여기에 복사해 둡니다.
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
  color: ${Xquare_theme.text};
  font-size: 28px;
  font-weight: 700;
  line-height: normal;
  margin: 0;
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
    color: ${Xquare_theme.textSub};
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
    color: ${Xquare_theme.textSub};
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
  color: ${Xquare_theme.textSub};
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
    color: ${Xquare_theme.textSub};
  }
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

export const UsageTable = styled.table`
  /* 칸이 8개라 사이드바를 펼친 1024~1439px에서도 뭉개지지 않게 최소 폭을 두고 표만 가로로 스크롤 */
  min-width: 1020px;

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

  /* 시각 · 메서드 · 응답 코드 · 응답 시간 · 키가 잘리지 않는 폭. 이름은 길면 말줄임. 남는 폭은 경로 칸이 가짐 */
  th:nth-of-type(1) {
    width: 152px;
  }
  th:nth-of-type(2),
  th:nth-of-type(4),
  th:nth-of-type(5) {
    width: 84px;
  }
  /* 이름은 한글 7자 정도까지 보이고 길면 말줄임 (전체는 마우스를 올려 봄) */
  th:nth-of-type(6),
  th:nth-of-type(8) {
    width: 124px;
  }
  th:nth-of-type(7) {
    width: 148px;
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

// API 경로. user 앱 Xquare_fonts.mono에서 admin이 불러오지 않는 Roboto Mono만 뺀 글꼴
export const RoutePath = styled.span`
  font-family:
    ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
`;

// 목록의 프로젝트 · 신청자 이름. 글자처럼 보이다가 올리면 밑줄로 누를 수 있음을 알림
export const FilterNameButton = styled.button`
  background: none;
  border: 0;
  color: inherit;
  cursor: pointer;
  font: inherit;
  max-width: 100%;
  overflow: hidden;
  padding: 0;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;

  &:hover,
  &:focus-visible {
    color: ${Xquare_theme.accentText};
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accentFocus};
    outline-offset: 2px;
  }
`;

// 응답 코드는 성공이면 초록, 실패면 빨강으로 구분
export const Status = styled.span<{ ok: boolean }>`
  color: ${({ ok }) => (ok ? Xquare_theme.success : Xquare_theme.danger)};
  font-weight: 700;
`;

// 목록 위에 띄우는 불러오기 실패 알림
export const AlertBar = styled.div`
  align-items: center;
  background: ${Xquare_theme.surface};
  border: ${BORDER};
  border-radius: 8px;
  color: ${Xquare_theme.danger};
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
  color: ${Xquare_theme.textSub};
  height: 120px !important;
  text-align: center;
`;
