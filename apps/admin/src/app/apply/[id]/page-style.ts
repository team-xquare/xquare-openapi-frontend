import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_theme } from "../../../styles/colors";
import { NARROW } from "../../../components/sidebar/sidebar-style";

const BORDER = `1px solid ${Xquare_theme.border}`;
const STRONG_BORDER = `1px solid ${Xquare_theme.borderStrong}`;

export const DetailPage = styled.div`
  display: flex;
  flex-direction: column;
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
  margin-bottom: 36px;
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
  font-size: 16px;
  line-height: normal;
  margin: 0;
  /* 띄어쓰기 없는 긴 프로젝트 이름도 줄을 바꿔 화면을 밀지 않게 함 */
  overflow-wrap: anywhere;
`;

export const DetailCard = styled.dl`
  border: ${BORDER};
  border-radius: 14px;
  display: grid;
  gap: 22px;
  margin: 0;
  max-width: 1080px;
  padding: 34px 36px;
`;

export const DetailRow = styled.div`
  display: grid;
  font-size: 16px;
  grid-template-columns: 165px 1fr;
  line-height: 1.5;

  /* 좁은 화면에서는 이름표를 값 위에 두어 값 칸이 글자 한두 개 폭으로 줄지 않게 함 */
  ${NARROW} {
    gap: 4px;
    grid-template-columns: 1fr;
  }

  dt {
    color: ${Xquare_theme.textSub};
    font-weight: 700;
    font-size: 14px;
  }

  dd {
    color: ${Xquare_theme.text};
    margin: 0;
    font-size: 15px;
    /* 끊을 곳이 없는 긴 값(프로젝트 이름 · 서비스 URL 등)이 카드 밖으로 넘치지 않게 함 */
    overflow-wrap: anywhere;
  }
`;

export const BackLink = styled(Link)`
  align-items: center;
  border: ${STRONG_BORDER};
  border-radius: 9px;
  color: ${Xquare_theme.text};
  display: inline-flex;
  font-size: 15px;
  padding: 13px 0;
  justify-content: center;
  width: 114px;

  &:hover,
  &:focus-visible {
    border-color: ${Xquare_theme.accentFocus};
    color: ${Xquare_theme.accentText};
    outline: none;
  }
`;

export const ActionBar = styled.div`
  align-items: center;
  display: flex;
  /* 좁은 화면에서 버튼이 많으면 다음 줄로 내림 */
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
  margin-top: 34px;
  max-width: 1080px;
`;

export const ActionGroup = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

const ACTION_BUTTON = `
  border-radius: 9px;
  cursor: pointer;
  font: inherit;
  font-size: 15px;
  padding: 13px 0;
  width: 114px;

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accentFocus};
    outline-offset: 3px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
`;

export const RejectButton = styled.button`
  ${ACTION_BUTTON}
  background: ${Xquare_theme.bg};
  border: 1px solid ${Xquare_theme.danger};
  color: ${Xquare_theme.danger};
`;

export const ApproveButton = styled.button`
  ${ACTION_BUTTON}
  background: ${Xquare_theme.accent};
  border: 1px solid ${Xquare_theme.accent};
  color: ${Xquare_theme.onAccent};
`;

// 승인 · 반려한 결정을 승인 대기로 되돌림. 목록으로 버튼과 같은 테두리 모양
export const RevertButton = styled.button`
  ${ACTION_BUTTON}
  background: ${Xquare_theme.bg};
  border: ${STRONG_BORDER};
  color: ${Xquare_theme.text};
  padding: 13px 20px;
  width: auto;

  &:hover:not(:disabled) {
    border-color: ${Xquare_theme.accentFocus};
    color: ${Xquare_theme.accentText};
  }
`;

// 처리한 뒤 다음 승인 대기 신청으로 가는 링크. 승인 버튼과 같은 모양
export const NextLink = styled(Link)`
  ${ACTION_BUTTON}
  background: ${Xquare_theme.accent};
  border: 1px solid ${Xquare_theme.accent};
  color: ${Xquare_theme.onAccent};
  display: inline-flex;
  justify-content: center;
  padding: 13px 20px;
  width: auto;
`;

export const NextNote = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 14px;
  margin: 0;
`;

export const ReasonTextarea = styled.textarea`
  background: ${Xquare_theme.bg};
  border: ${STRONG_BORDER};
  border-radius: 8px;
  color: ${Xquare_theme.text};
  font: inherit;
  font-size: 15px;
  min-height: 96px;
  padding: 12px 16px;
  resize: vertical;
  width: 100%;

  &::placeholder {
    color: ${Xquare_theme.textSub};
  }

  &:focus-visible {
    border-color: ${Xquare_theme.accentFocus};
    box-shadow: 0 0 0 1px ${Xquare_theme.accentFocus};
    outline: none;
  }
`;

export const ReasonHelp = styled.p<{ $isError?: boolean }>`
  color: ${({ $isError }) =>
    $isError ? Xquare_theme.danger : Xquare_theme.textSub};
  font-size: 13px;
  margin: 8px 0 0;
`;

// 승인 · 반려 결과 안내 (성공은 초록, 실패는 빨강)
export const ActionMessage = styled.p<{ $isError: boolean }>`
  color: ${({ $isError }) =>
    $isError ? Xquare_theme.danger : Xquare_theme.success};
  font-size: 14px;
  margin: 16px 0 0;
  max-width: 1080px;
  /* 안내가 없을 때도 자리를 남겨 둬야 스크린 리더가 새 안내를 읽음 */
  min-height: 1.5em;
  text-align: right;
`;

// 활용신청을 불러오는 중이거나 불러오지 못했을 때
export const LoadStatus = styled.div`
  color: ${Xquare_theme.textSub};
  font-size: 14px;

  p {
    margin: 0 0 16px;
  }
`;

export const LoadButton = styled.button`
  background: ${Xquare_theme.bg};
  border: ${STRONG_BORDER};
  border-radius: 9px;
  color: ${Xquare_theme.text};
  cursor: pointer;
  font: inherit;
  font-size: 15px;
  padding: 13px 0;
  width: 114px;

  &:hover,
  &:focus-visible {
    border-color: ${Xquare_theme.accentFocus};
    color: ${Xquare_theme.accentText};
    outline: none;
  }
`;

// 승인 확인 모달. 공지 · 일정 삭제 확인 모달과 같은 모양
export const ModalDialog = styled.dialog`
  background: ${Xquare_theme.bg};
  border: 0;
  border-radius: 16px;
  box-shadow: 0 8px 24px ${Xquare_theme.shadow};
  color: ${Xquare_theme.text};
  margin: auto;
  max-width: calc(100vw - 40px);
  padding: 32px;
  width: 480px;
  word-break: keep-all;

  &::backdrop {
    background: ${Xquare_theme.backdrop};
  }
`;

export const ModalTitle = styled.h2`
  font-size: 22px;
  font-weight: 700;
  line-height: 30px;
  margin: 0;
`;

export const ModalDescription = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 14px;
  line-height: 20px;
  margin: 8px 0 0;
`;

export const ModalSummary = styled.dl`
  display: grid;
  gap: 8px 16px;
  grid-template-columns: auto 1fr;
  margin: 20px 0 0;

  dt {
    color: ${Xquare_theme.textSub};
    font-size: 14px;
  }

  dd {
    font-size: 14px;
    margin: 0;
    overflow-wrap: anywhere;
  }
`;

// 사용 목적 · 반려 사유처럼 길 수 있는 글. 줄바꿈은 그대로, 너무 길면 이 칸 안에서 스크롤
export const ModalLongText = styled.dd`
  max-height: 160px;
  overflow-wrap: anywhere;
  overflow-y: auto;
  white-space: pre-wrap;
`;

export const ModalActions = styled.form`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 24px;
`;

const MODAL_BUTTON = `
  align-items: center;
  border-radius: 8px;
  cursor: pointer;
  display: inline-flex;
  flex: 0 0 auto;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  height: 44px;
  justify-content: center;
  line-height: normal;
  padding: 0 20px;
  white-space: nowrap;

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accentFocus};
    outline-offset: 2px;
  }
`;

export const ModalCancelButton = styled.button`
  ${MODAL_BUTTON}
  background: ${Xquare_theme.bg};
  border: ${STRONG_BORDER};
  color: ${Xquare_theme.text};
`;

export const ModalApproveButton = styled.button`
  ${MODAL_BUTTON}
  background: ${Xquare_theme.accent};
  border: 0;
  color: ${Xquare_theme.onAccent};
`;

export const ModalRejectButton = styled.button`
  ${MODAL_BUTTON}
  background: ${Xquare_theme.dangerFill};
  border: 0;
  color: ${Xquare_theme.onAccent};
`;
