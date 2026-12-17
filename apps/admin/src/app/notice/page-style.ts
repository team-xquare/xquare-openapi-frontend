import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_colors } from "../../styles/colors";
import { LAPTOP, NARROW } from "../../components/sidebar/sidebar-style";

const BORDER_STRONG = `1px solid ${Xquare_colors.slate[400]}`;
const BORDER_DEFAULT = `1px solid ${Xquare_colors.slate[200]}`;

const BUTTON = `
  align-items: center;
  border-radius: 8px;
  cursor: pointer;
  display: inline-flex;
  flex: 0 0 auto;
  font-size: 15px;
  height: 44px;
  justify-content: center;
  line-height: normal;
  padding: 0 20px;
  white-space: nowrap;

  &:focus-visible {
    outline: 2px solid ${Xquare_colors.purple[400]};
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
`;

const PRIMARY_BUTTON = `
  ${BUTTON}
  background: ${Xquare_colors.purple[400]};
  border: 0;
  color: ${Xquare_colors.white};
  font-weight: 700;
`;

const FIELD = `
  border: ${BORDER_STRONG};
  border-radius: 8px;
  color: ${Xquare_colors.slate[900]};
  font: inherit;
  font-size: 15px;
  width: 100%;

  &::placeholder {
    color: ${Xquare_colors.slate[600]};
  }

  &[aria-invalid="true"] {
    border-color: ${Xquare_colors.red[500]};
  }

  &:focus {
    border-color: ${Xquare_colors.purple[400]};
    outline: none;
  }

  /* 테두리 색만으로는 잘 안 보여 두께를 더함 */
  &:focus-visible {
    box-shadow: 0 0 0 1px ${Xquare_colors.purple[400]};
  }
`;

export const NoticePage = styled.div`
  display: flex;
  flex-direction: column;
  padding: 48px 58px 64px;
  word-break: keep-all;

  /* 좁은 화면에서 좌우 여백 58px은 본문 자리를 너무 먹어 줄임 */
  ${NARROW} {
    padding: 32px 20px 48px;
  }
`;

export const PageHead = styled.header`
  align-items: center;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  margin-bottom: 32px;

  /* 등록 버튼이 설명 자리를 좁혀 여러 줄로 꺾이지 않게 아래로 내림 */
  ${NARROW} {
    align-items: flex-start;
    flex-direction: column;
  }
`;

export const PageHeading = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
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
  /* 공지 수정 화면은 제목을 보여 줌. 띄어쓰기 없는 긴 제목도 줄을 바꿔 화면을 밀지 않게 함 */
  overflow-wrap: anywhere;
`;

export const PrimaryButton = styled.button`
  ${PRIMARY_BUTTON}
`;

export const PrimaryLink = styled(Link)`
  ${PRIMARY_BUTTON}
`;

export const SecondaryButton = styled.button`
  ${BUTTON}
  background: ${Xquare_colors.white};
  border: ${BORDER_STRONG};
  color: ${Xquare_colors.slate[900]};
  font-weight: 500;
`;

export const DangerOutlineButton = styled.button`
  ${BUTTON}
  background: ${Xquare_colors.white};
  border: 1px solid ${Xquare_colors.red[500]};
  color: ${Xquare_colors.red[600]};
  font-weight: 700;
`;

export const SearchBar = styled.form`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
`;

export const SearchInput = styled.input`
  ${FIELD}
  height: 48px;
  max-width: 360px;
  padding: 0 16px;
`;

export const NoticeSaved = styled.p`
  color: ${Xquare_colors.green[700]};
  font-size: 14px;
  line-height: normal;
  margin: 0 0 16px;

  &:empty {
    margin: 0;
  }
`;

export const NoticeTable = styled.table`
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;

  /* 좁은 화면에서는 고정 폭 칸을 뺀 제목 칸이 160px은 남게 하고 표만 가로로 스크롤 */
  ${NARROW} {
    min-width: 952px;
  }

  th {
    background: ${Xquare_colors.slate[50]};
    border-bottom: ${BORDER_DEFAULT};
    color: ${Xquare_colors.slate[600]};
    font-size: 13px;
    font-weight: 700;
    /* 겹친 테두리 표에서는 높이에 아래 구분선 1px이 들어가므로,
       Figma의 머리줄 48px + 구분선 1px에 맞춰 49px */
    height: 49px;
    padding: 0 16px;
    text-align: left;
  }

  th:nth-of-type(2) {
    width: 150px;
  }

  th:nth-of-type(3) {
    width: 220px;
  }

  th:nth-of-type(4) {
    width: 202px;
  }

  /* 노트북 폭에서는 나머지 칸을 글자에 맞게 줄여 제목 칸을 넓힘 */
  ${LAPTOP} {
    th:nth-of-type(2) {
      width: 120px;
    }

    th:nth-of-type(3) {
      width: 160px;
    }

    th:nth-of-type(4) {
      width: 120px;
    }
  }

  td {
    border-bottom: ${BORDER_DEFAULT};
    color: ${Xquare_colors.slate[900]};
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
  color: ${Xquare_colors.slate[600]};
  text-align: center;
`;

export const VisuallyHidden = styled.span`
  clip-path: inset(50%);
  height: 1px;
  overflow: hidden;
  position: absolute;
  white-space: nowrap;
  width: 1px;
`;

export const NoticeFormBox = styled.form`
  display: flex;
  flex-direction: column;
  max-width: 944px;
`;

export const FormCard = styled.div`
  background: ${Xquare_colors.white};
  border: ${BORDER_DEFAULT};
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 28px;
  padding: 32px;
`;

export const FormField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const FieldLabelRow = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
`;

export const FieldLabel = styled.label`
  color: ${Xquare_colors.slate[900]};
  display: flex;
  font-size: 14px;
  font-weight: 700;
  gap: 6px;
`;

export const RequiredMark = styled.span`
  color: ${Xquare_colors.red[600]};
`;

export const FieldCount = styled.span`
  color: ${Xquare_colors.slate[400]};
  font-size: 13px;
`;

export const TitleInput = styled.input`
  ${FIELD}
  height: 48px;
  padding: 0 16px;
`;

export const ContentTextarea = styled.textarea`
  ${FIELD}
  height: 392px;
  line-height: 25px;
  padding: 12px 16px;
  resize: vertical;
`;

export const FormNote = styled.div`
  color: ${Xquare_colors.slate[600]};
  display: flex;
  flex-direction: column;
  font-size: 13px;
  gap: 4px;

  p {
    margin: 0;
  }
`;

// 수정 화면은 삭제가 왼쪽, 취소·저장이 오른쪽. 등록 화면은 취소·저장만 왼쪽
// Figma에서 버튼은 입력 카드 아래 30px에 있음
export const FormActions = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
  padding-top: 30px;
`;

export const ActionGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

// 디자인 시스템 Modal(Type=Danger)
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

export const ModalActions = styled.form`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 24px;
`;

export const ModalCancelButton = styled(SecondaryButton)`
  font-size: 14px;
`;

export const ModalDangerButton = styled.button`
  ${BUTTON}
  background: ${Xquare_colors.red[600]};
  border: 0;
  color: ${Xquare_colors.white};
  font-size: 14px;
  font-weight: 500;
`;

// 공지 미리보기. 글자 크기 · 줄 간격은 user 공지 상세 화면과 같음
export const PreviewDialog = styled(ModalDialog)`
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 80px);
  width: 800px;
  word-break: keep-all;

  &:not([open]) {
    display: none;
  }
`;

export const PreviewLabel = styled.p`
  color: ${Xquare_colors.purple[400]};
  font-size: 13px;
  font-weight: 700;
  line-height: normal;
  margin: 0 0 12px;
`;

export const PreviewTitle = styled.h2`
  color: ${Xquare_colors.black};
  font-size: 24px;
  font-weight: 600;
  line-height: normal;
  margin: 0 0 10px;
`;

export const PreviewMeta = styled.p`
  color: ${Xquare_colors.slate[600]};
  font-size: 14px;
  line-height: normal;
  margin: 0 0 20px;
`;

// 긴 본문은 창 안에서 스크롤
export const PreviewBody = styled.div`
  border-bottom: ${BORDER_DEFAULT};
  border-top: ${BORDER_DEFAULT};
  color: ${Xquare_colors.black};
  font-size: 16px;
  line-height: 1.7;
  overflow-y: auto;
  padding: 24px 0;
  white-space: pre-wrap;
`;

export const ModalError = styled.p`
  color: ${Xquare_colors.red[600]};
  font-size: 13px;
  line-height: normal;
  margin: 12px 0 0;
`;

// 저장 실패 문구. 입력 카드와 버튼 사이에 둠
export const FormError = styled.p`
  color: ${Xquare_colors.red[600]};
  font-size: 13px;
  line-height: normal;
  margin: 16px 0 0;
`;

// 표 칸 안의 불러오기 실패 문구와 다시 시도 버튼
export const CellStatus = styled.div`
  align-items: center;
  display: inline-flex;
  gap: 12px;
`;

// 수정 화면에서 공지를 불러오는 중이거나 불러오지 못했을 때
export const LoadStatus = styled.div`
  align-items: flex-start;
  color: ${Xquare_colors.slate[600]};
  display: flex;
  flex-direction: column;
  font-size: 14px;
  gap: 16px;

  p {
    margin: 0;
  }
`;
