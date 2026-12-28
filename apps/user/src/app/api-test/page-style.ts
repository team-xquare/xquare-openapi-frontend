import styled from "@emotion/styled";
import { Xquare_colors, Xquare_theme, Xquare_fonts } from "../../index";

const BORDER = `1px solid ${Xquare_theme.borderStrong}`;
const ACCENT_COLOR = Xquare_theme.primaryBright;
// 배경 대비 4.5:1 이상이 되는 색
const PLACEHOLDER_COLOR = Xquare_theme.textGray;
const DISABLED_FIELD = `
  background: ${Xquare_theme.surface};
  cursor: not-allowed;
`;
// 사이드바(280px)를 뺀 본문이 좁아 요청 바에 기본 URL이 다 안 보이는 폭
const REQUEST_BAR_NARROW = "@media (max-width: 900px)";
// 두 칸이 한 줄로 쌓이는 폭 (page.tsx의 STACKED_QUERY와 같음)
const STACKED = "@media (max-width: 1024px)";

export const ApiTestContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 28px;
  min-height: 100%;
  padding: 40px;
  word-break: keep-all;

  @media (max-width: 720px) {
    padding: 24px 18px 48px;
  }
`;

export const ApiTestHeader = styled.header`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const ApiTestTitle = styled.h1`
  color: ${Xquare_theme.text};
  font-size: 28px;
  font-weight: 700;
  line-height: normal;
  margin: 0;
`;

export const ApiTestLead = styled.p`
  color: ${Xquare_theme.textGray};
  font-size: 16px;
  line-height: normal;
  margin: 0;
`;

// 좁은 화면에서는 URL 입력칸이 한 줄을 다 쓰도록 세로로 쌓음
export const RequestBar = styled.div`
  align-items: center;
  display: flex;
  gap: 12px;

  ${REQUEST_BAR_NARROW} {
    align-items: stretch;
    flex-direction: column;
  }
`;

// GET 하나뿐이라 고를 수 없게 고정해 보여 줌
export const MethodBadge = styled.span`
  background: ${Xquare_theme.bg};
  border: ${BORDER};
  border-radius: 8px;
  color: ${Xquare_theme.linkBright};
  flex: 0 0 auto;
  font-size: 16px;
  font-weight: 700;
  line-height: 20px;
  padding: 14px 18px;

  ${REQUEST_BAR_NARROW} {
    width: 100%;
  }
`;

export const UrlInput = styled.input`
  border: ${BORDER};
  border-radius: 8px;
  color: ${Xquare_theme.text};
  flex: 1;
  font: inherit;
  font-size: 16px;
  line-height: 20px;
  min-width: 0;
  padding: 14px 18px;

  &:focus {
    border-color: ${ACCENT_COLOR};
    outline: none;
  }

  /* 테두리 색만으로는 잘 안 보여 두께를 더함 */
  &:focus-visible {
    box-shadow: 0 0 0 1px ${ACCENT_COLOR};
  }
`;

export const SendButton = styled.button`
  background: ${ACCENT_COLOR};
  border: 0;
  border-radius: 8px;
  color: ${Xquare_theme.onAccent};
  cursor: pointer;
  flex: 0 0 auto;
  font-size: 16px;
  font-weight: 700;
  line-height: 20px;
  padding: 14px 36px;
`;

// 보내는 중에만 나오는 취소 버튼 (보내기 버튼과 같은 크기)
export const CancelButton = styled.button`
  background: ${Xquare_theme.bg};
  border: ${BORDER};
  border-radius: 8px;
  color: ${Xquare_theme.text};
  cursor: pointer;
  flex: 0 0 auto;
  font-size: 16px;
  font-weight: 700;
  line-height: 20px;
  padding: 14px 28px;

  &:hover,
  &:focus-visible {
    border-color: ${ACCENT_COLOR};
    outline: none;
  }

  /* 마우스를 올렸을 때와 구분되게 키보드 포커스에는 두께를 더함 */
  &:focus-visible {
    box-shadow: 0 0 0 1px ${ACCENT_COLOR};
  }
`;

// 요청 바는 넓은 화면에서는 맨 위, 칸이 쌓이는 화면에서는 인증 칸 아래에 보여 줌
export const WideOnly = styled.div`
  ${STACKED} {
    display: none;
  }
`;

export const StackedOnly = styled.div`
  display: none;

  ${STACKED} {
    display: block;
  }
`;

export const ApiTestColumns = styled.div`
  display: grid;
  flex: 1;
  gap: 24px;
  grid-template-columns: repeat(2, minmax(0, 1fr));

  ${STACKED} {
    align-content: start;
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const ApiTestPanel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
`;

export const Card = styled.section`
  background: ${Xquare_theme.bg};
  border: ${BORDER};
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

// 응답이 오면 이 카드로 내려 줌. 좁은 화면에서는 위에 고정된 메뉴 줄(56px)에 가리지 않게 띄움
export const ResponseCard = styled(Card)`
  scroll-margin-top: 24px;

  ${STACKED} {
    scroll-margin-top: 72px;
  }
`;

// 왼쪽 패널의 남은 높이를 요청 카드가 채움
export const FillCard = styled(Card)`
  flex: 1 0 auto;
`;

export const CardHead = styled.header`
  align-items: center;
  border-bottom: ${BORDER};
  display: flex;
  gap: 12px;
  padding: 16px 20px;

  h2 {
    color: ${Xquare_theme.text};
    font-size: 18px;
    font-weight: 700;
    line-height: normal;
    margin: 0 auto 0 0;
  }
`;

export const CardBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px;
`;

export const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const FieldLabel = styled.label`
  color: ${Xquare_theme.text};
  font-size: 15px;
  font-weight: 700;
  line-height: normal;
`;

export const TextInput = styled.input`
  border: ${BORDER};
  border-radius: 6px;
  color: ${Xquare_theme.text};
  font: inherit;
  font-size: 15px;
  line-height: normal;
  padding: 12px 14px;
  width: 100%;

  &::placeholder {
    color: ${PLACEHOLDER_COLOR};
  }

  &:focus {
    border-color: ${ACCENT_COLOR};
    outline: none;
  }

  /* 테두리 색만으로는 잘 안 보여 두께를 더함 */
  &:focus-visible {
    box-shadow: 0 0 0 1px ${ACCENT_COLOR};
  }

  &:disabled {
    ${DISABLED_FIELD}
  }
`;

export const FieldHint = styled.p`
  color: ${Xquare_theme.textGray};
  font-size: 14px;
  line-height: normal;
  margin: 0;
`;

export const TabList = styled.div`
  align-items: flex-start;
  display: flex;
  gap: 24px;
`;

export const TabButton = styled.button`
  appearance: none;
  background: transparent;
  border: 0;
  border-bottom: 2px solid transparent;
  color: ${Xquare_theme.textGray};
  cursor: pointer;
  font-size: 15px;
  line-height: normal;
  padding: 0 0 10px;

  &[aria-pressed="true"] {
    border-bottom-color: ${ACCENT_COLOR};
    color: ${Xquare_theme.linkBright};
    font-weight: 700;
  }
`;

export const CodePanel = styled.pre`
  background: ${Xquare_colors.gray[700]};
  border-radius: 10px;
  color: ${Xquare_theme.onCode};
  font-family: ${Xquare_fonts.mono};
  font-size: 15px;
  line-height: normal;
  margin: 0;
  overflow-x: auto;
  padding: 16px;
`;

// 응답이 길어도 화면이 늘어나지 않게 칸 안에서 스크롤
export const ResponseCodePanel = styled(CodePanel)`
  max-height: min(520px, 60vh);
  overflow: auto;
  padding: 18px;
`;

// 응답 탭 옆에 복사 버튼을 둬서 응답이 길어도 바로 누를 수 있게 함
export const ResponseToolbar = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
`;

// 화면에는 안 보이고 스크린 리더만 읽는 복사 결과
export const CopyStatus = styled.span`
  border: 0;
  clip-path: inset(50%);
  height: 1px;
  margin: -1px;
  overflow: hidden;
  padding: 0;
  position: absolute;
  white-space: nowrap;
  width: 1px;
`;

export const ActionList = styled.div`
  display: flex;
  gap: 10px;
`;

export const ActionButton = styled.button`
  background: ${Xquare_theme.bg};
  border: ${BORDER};
  border-radius: 8px;
  color: ${Xquare_theme.text};
  cursor: pointer;
  font-size: 14px;
  font-weight: 700;
  line-height: normal;
  padding: 10px 18px;

  &:hover,
  &:focus-visible {
    border-color: ${ACCENT_COLOR};
    outline: none;
  }

  /* 마우스를 올렸을 때와 구분되게 키보드 포커스에는 두께를 더함 */
  &:focus-visible {
    box-shadow: 0 0 0 1px ${ACCENT_COLOR};
  }
`;

// 카드 제목 줄에 들어가는 작은 버튼 (히스토리 비우기)
export const HeadActionButton = styled(ActionButton)`
  padding: 6px 12px;

  &:disabled {
    color: ${Xquare_theme.textGray};
    cursor: not-allowed;
  }
`;

export const ResponseMeta = styled.span`
  color: ${Xquare_theme.textGray};
  font-size: 14px;
  line-height: normal;
  white-space: nowrap;
`;

export const HistoryList = styled.ol`
  display: flex;
  flex-direction: column;
  gap: 14px;
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const HistoryItem = styled.li`
  align-items: center;
  display: flex;
  gap: 14px;
`;

export const HistoryPath = styled.span`
  color: ${Xquare_theme.text};
  font-size: 15px;
  line-height: normal;
  margin-right: auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const HistoryStatus = styled.span<{ isError: boolean }>`
  color: ${(props) =>
    props.isError ? Xquare_theme.danger : Xquare_theme.success};
  font-size: 14px;
  font-weight: 700;
  line-height: normal;
`;

export const HistoryTime = styled.time`
  color: ${Xquare_theme.textGray};
  font-size: 14px;
  line-height: normal;
`;
