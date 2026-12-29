import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_theme } from "../../styles/colors";
import { Actions } from "../../app/student/new/page-style";

const BORDER = `1px solid ${Xquare_theme.border}`;
const STRONG_BORDER = `1px solid ${Xquare_theme.borderStrong}`;

// 목록 머리의 `일괄 등록`과 `OO 등록`을 한 줄에 둠. 좁으면 아래로 내림
export const HeadActions = styled.div`
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
`;

// 목록 머리의 `일괄 등록`. 옆 등록 버튼과 같은 크기의 보조 버튼
export const BulkLink = styled(Link)`
  align-items: center;
  background: ${Xquare_theme.bg};
  border: ${STRONG_BORDER};
  border-radius: 8px;
  color: ${Xquare_theme.text};
  display: inline-flex;
  font-size: 15px;
  font-weight: 500;
  height: 44px;
  justify-content: center;
  padding: 0 20px;
  white-space: nowrap;
`;

// 일괄 등록 뒤 목록 위에 뜨는 안내
export const BulkNoticeText = styled.p`
  color: ${Xquare_theme.success};
  font-size: 14px;
  margin: -18px 0 20px;

  /* 안내가 없을 때는 자리를 차지하지 않음 (알림 영역은 남겨 둠) */
  &:empty {
    margin: 0;
  }
`;

export const Step = styled.h2`
  align-items: center;
  color: ${Xquare_theme.text};
  display: flex;
  font-size: 16px;
  font-weight: 700;
  gap: 8px;
  margin: 0 0 8px;
`;

export const StepNumber = styled.span`
  align-items: center;
  background: ${Xquare_theme.accent};
  border-radius: 50%;
  color: ${Xquare_theme.onAccent};
  display: inline-flex;
  font-size: 12px;
  height: 20px;
  justify-content: center;
  width: 20px;
`;

export const Hint = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 14px;
  line-height: 1.6;
  margin: 0 0 10px;
`;

export const ColumnName = styled.code`
  background: ${Xquare_theme.surface};
  border: ${BORDER};
  border-radius: 4px;
  color: ${Xquare_theme.text};
  font-family: inherit;
  font-size: 13px;
  margin-right: 4px;
  padding: 1px 6px;
  white-space: nowrap;
`;

export const PasteArea = styled.textarea`
  background: ${Xquare_theme.bg};
  border: ${STRONG_BORDER};
  border-radius: 8px;
  color: ${Xquare_theme.text};
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  line-height: 1.6;
  min-height: 140px;
  padding: 12px 14px;
  resize: vertical;
  tab-size: 12;
  white-space: pre;
  width: 100%;

  &::placeholder {
    color: ${Xquare_theme.textHint};
  }

  &:focus-visible {
    border-color: ${Xquare_theme.accentFocus};
    outline: 2px solid ${Xquare_theme.accentSoft};
    outline-offset: 0;
  }

  &:disabled {
    background: ${Xquare_theme.surfaceDisabled};
  }
`;

export const Section = styled.section`
  margin-top: 32px;
`;

export const PreviewTable = styled.table`
  border-collapse: collapse;
  min-width: 640px;
  width: 100%;

  th {
    background: ${Xquare_theme.surface};
    border-bottom: ${BORDER};
    color: ${Xquare_theme.textSub};
    font-size: 13px;
    font-weight: 700;
    height: 41px;
    padding: 0 12px;
    text-align: left;
    white-space: nowrap;
  }

  td {
    border-bottom: ${BORDER};
    color: ${Xquare_theme.text};
    font-size: 14px;
    line-height: 1.45;
    padding: 9px 12px;
    vertical-align: top;
  }

  /* 확인 칸이 넓어도 2-3 · 3-1처럼 짧은 값이 꺾이지 않게 칸마다 최소 너비를 둠 */
  td + td:not(:last-of-type) {
    min-width: 4em;
  }

  td:first-of-type,
  th:first-of-type {
    color: ${Xquare_theme.textSub};
    width: 48px;
  }

  tr[data-invalid] td {
    background: ${Xquare_theme.dangerSoft};
  }

  td[data-invalid] {
    color: ${Xquare_theme.danger};
    font-weight: 600;
  }
`;

// 비어 있는 칸
export const EmptyValue = styled.span`
  color: ${Xquare_theme.textHint};
`;

// 500줄을 넘어 그리지 않은 줄 수
export const MoreRows = styled.td`
  color: ${Xquare_theme.textSub} !important;
  text-align: center;
`;

export const RowErrors = styled.ul`
  color: ${Xquare_theme.danger};
  font-size: 13px;
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const Summary = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
  margin-top: 16px;
`;

export const SummaryText = styled.p`
  color: ${Xquare_theme.text};
  font-size: 14px;
  margin: 0;

  strong {
    color: ${Xquare_theme.danger};
  }
`;

// 취소 · 등록 버튼. 등록 폼과 같은 배치
export const SubmitActions = styled(Actions)`
  margin-top: 24px;
`;
