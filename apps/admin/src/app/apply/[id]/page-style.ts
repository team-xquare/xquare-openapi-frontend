import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_colors } from "../../../styles/colors";
import { NARROW } from "../../../components/sidebar/sidebar-style";
import type { AccessTier } from "../apply-content";

const BORDER = `1px solid ${Xquare_colors.slate[200]}`;
const STRONG_BORDER = `1px solid ${Xquare_colors.slate[400]}`;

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
  color: ${Xquare_colors.slate[900]};
  font-size: 28px;
  font-weight: 700;
  line-height: normal;
  margin: 0;
`;

export const PageDescription = styled.p`
  color: ${Xquare_colors.slate[600]};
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
    color: ${Xquare_colors.slate[600]};
    font-weight: 700;
    font-size: 14px;
  }

  dd {
    color: ${Xquare_colors.slate[900]};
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
  color: ${Xquare_colors.slate[900]};
  display: inline-flex;
  font-size: 15px;
  padding: 13px 0;
  justify-content: center;
  width: 114px;

  &:hover,
  &:focus-visible {
    border-color: ${Xquare_colors.purple[400]};
    color: ${Xquare_colors.purple[400]};
    outline: none;
  }
`;

export const ActionBar = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-top: 34px;
  max-width: 1080px;
`;

export const ActionGroup = styled.div`
  display: flex;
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
    outline: 2px solid ${Xquare_colors.purple[400]};
    outline-offset: 3px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
`;

export const RejectButton = styled.button`
  ${ACTION_BUTTON}
  background: ${Xquare_colors.white};
  border: 1px solid ${Xquare_colors.red[600]};
  color: ${Xquare_colors.red[600]};
`;

export const ApproveButton = styled.button`
  ${ACTION_BUTTON}
  background: ${Xquare_colors.purple[400]};
  border: 1px solid ${Xquare_colors.purple[400]};
  color: ${Xquare_colors.white};
`;

// 처리한 뒤 다음 승인 대기 신청으로 가는 링크. 승인 버튼과 같은 모양
export const NextLink = styled(Link)`
  ${ACTION_BUTTON}
  background: ${Xquare_colors.purple[400]};
  border: 1px solid ${Xquare_colors.purple[400]};
  color: ${Xquare_colors.white};
  display: inline-flex;
  justify-content: center;
  padding: 13px 20px;
  width: auto;
`;

export const NextNote = styled.p`
  color: ${Xquare_colors.slate[600]};
  font-size: 14px;
  margin: 0;
`;

export const ReasonTextarea = styled.textarea`
  background: ${Xquare_colors.white};
  border: ${STRONG_BORDER};
  border-radius: 8px;
  color: ${Xquare_colors.slate[900]};
  font: inherit;
  font-size: 15px;
  min-height: 96px;
  padding: 12px 16px;
  resize: vertical;
  width: 100%;

  &::placeholder {
    color: ${Xquare_colors.slate[600]};
  }

  &:focus-visible {
    border-color: ${Xquare_colors.purple[400]};
    box-shadow: 0 0 0 1px ${Xquare_colors.purple[400]};
    outline: none;
  }
`;

export const ReasonHelp = styled.p<{ $isError?: boolean }>`
  color: ${({ $isError }) =>
    $isError ? Xquare_colors.red[600] : Xquare_colors.slate[600]};
  font-size: 13px;
  margin: 8px 0 0;
`;

// 승인 · 반려 결과 안내 (성공은 초록, 실패는 빨강)
export const ActionMessage = styled.p<{ $isError: boolean }>`
  color: ${({ $isError }) =>
    $isError ? Xquare_colors.red[600] : Xquare_colors.green[700]};
  font-size: 14px;
  margin: 16px 0 0;
  max-width: 1080px;
  /* 안내가 없을 때도 자리를 남겨 둬야 스크린 리더가 새 안내를 읽음 */
  min-height: 1.5em;
  text-align: right;
`;

export const TierValue = styled.span<{ $tier: AccessTier }>`
  color: ${({ $tier }) =>
    $tier === "제한" ? Xquare_colors.orange[600] : Xquare_colors.slate[900]};
`;

// 활용신청을 불러오는 중이거나 불러오지 못했을 때
export const LoadStatus = styled.div`
  color: ${Xquare_colors.slate[600]};
  font-size: 14px;

  p {
    margin: 0 0 16px;
  }
`;

export const LoadButton = styled.button`
  background: ${Xquare_colors.white};
  border: ${STRONG_BORDER};
  border-radius: 9px;
  color: ${Xquare_colors.slate[900]};
  cursor: pointer;
  font: inherit;
  font-size: 15px;
  padding: 13px 0;
  width: 114px;

  &:hover,
  &:focus-visible {
    border-color: ${Xquare_colors.purple[400]};
    color: ${Xquare_colors.purple[400]};
    outline: none;
  }
`;

// 승인 확인 모달. 공지 · 일정 삭제 확인 모달과 같은 모양
export const ModalDialog = styled.dialog`
  background: ${Xquare_colors.white};
  border: 0;
  border-radius: 16px;
  box-shadow: 0 8px 24px ${Xquare_colors.black}1F;
  color: ${Xquare_colors.slate[900]};
  margin: auto;
  max-width: calc(100vw - 40px);
  padding: 32px;
  width: 480px;
  word-break: keep-all;

  &::backdrop {
    background: ${Xquare_colors.black}80;
  }
`;

export const ModalTitle = styled.h2`
  font-size: 22px;
  font-weight: 700;
  line-height: 30px;
  margin: 0;
`;

export const ModalDescription = styled.p`
  color: ${Xquare_colors.slate[600]};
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
    color: ${Xquare_colors.slate[600]};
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
    outline: 2px solid ${Xquare_colors.purple[400]};
    outline-offset: 2px;
  }
`;

export const ModalCancelButton = styled.button`
  ${MODAL_BUTTON}
  background: ${Xquare_colors.white};
  border: ${STRONG_BORDER};
  color: ${Xquare_colors.slate[900]};
`;

export const ModalApproveButton = styled.button`
  ${MODAL_BUTTON}
  background: ${Xquare_colors.purple[400]};
  border: 0;
  color: ${Xquare_colors.white};
`;

export const ModalRejectButton = styled.button`
  ${MODAL_BUTTON}
  background: ${Xquare_colors.red[600]};
  border: 0;
  color: ${Xquare_colors.white};
`;
