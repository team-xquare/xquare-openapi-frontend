import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_theme, Xquare_tones, Xquare_fonts } from "../index";
import type { EndpointAccess } from "./all-content";

const CONTENT_WIDTH = "820px";
const TOC_WIDTH = "160px";
const TOC_GAP = "48px";
const CONTENT_SIDE_PADDING = "24px";

// 초안(Figma)의 카드 테두리 · 옅은 배경 · 행 구분선
const CARD_BORDER = Xquare_theme.borderZinc;
const CARD_SUBTLE_BACKGROUND = Xquare_theme.surfaceZinc;
const ROW_DIVIDER = Xquare_theme.divider;

// 본문 + 오른쪽 '이 페이지' 목차
export const OverviewLayout = styled.div`
  display: flex;
  gap: ${TOC_GAP};
  justify-content: center;
  margin: 0 auto;
  max-width: calc(
    ${CONTENT_WIDTH} + ${TOC_GAP} + ${TOC_WIDTH} + ${CONTENT_SIDE_PADDING} * 2
  );
  padding: 54px ${CONTENT_SIDE_PADDING} 80px;
  width: 100%;
`;

export const OverviewContainer = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 48px;
  max-width: ${CONTENT_WIDTH};
  min-width: 0;
`;

export const OverviewToc = styled.nav`
  align-self: flex-start;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 8px;
  position: sticky;
  top: 54px;
  width: ${TOC_WIDTH};

  @media (max-width: 1200px) {
    display: none;
  }
`;

export const OverviewTocTitle = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 12px;
  font-weight: 700;
  line-height: 18px;
  margin: 0;
`;

export const OverviewTocList = styled.ol`
  display: flex;
  flex-direction: column;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const OverviewTocLink = styled.a<{ isActive: boolean }>`
  color: ${(props) =>
    props.isActive ? Xquare_theme.accentText : Xquare_theme.textSub};
  font-size: 13px;
  font-weight: ${(props) => (props.isActive ? 700 : 400)};
  line-height: 20px;
  text-decoration: none;

  &:hover,
  &:focus-visible {
    color: ${Xquare_theme.accentText};
  }
`;

export const OverviewHeader = styled.header`
  display: flex;
  flex-direction: column;
  gap: 16px;
  word-break: keep-all;
`;

export const OverviewTitle = styled.h1`
  color: ${Xquare_theme.text};
  font-size: 36px;
  font-weight: 700;
  line-height: 48px;
  margin: 0;
`;

export const OverviewLead = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 17px;
  font-weight: 400;
  line-height: 28px;
  margin: 0;
`;

export const HeroInfoGrid = styled.dl`
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 8px 0 0;

  @media (max-width: 760px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const HeroInfoCard = styled.div`
  background-color: ${CARD_SUBTLE_BACKGROUND};
  border: 1px solid ${CARD_BORDER};
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  padding: 12px 16px;
`;

export const HeroInfoLabel = styled.dt`
  color: ${Xquare_theme.textSub};
  font-size: 12px;
  line-height: 18px;
`;

export const HeroInfoValue = styled.dd<{ isCode: boolean }>`
  color: ${Xquare_theme.text};
  font-family: ${(props) => (props.isCode ? Xquare_fonts.mono : "inherit")};
  font-size: 14px;
  font-weight: ${(props) => (props.isCode ? 400 : 700)};
  line-height: 20px;
  margin: 0;
  overflow-wrap: anywhere;
`;

// 등급색: 글씨 · 막대(text), 태그 테두리(border)
export const TIER_COLORS: Record<
  EndpointAccess,
  { text: string; border: string }
> = {
  public: Xquare_tones.public,
  school: Xquare_tones.school,
  restricted: Xquare_tones.restricted,
};

export const TierGrid = styled.div`
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(3, minmax(0, 1fr));

  @media (max-width: 760px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const TierCard = styled.article`
  border: 1px solid ${CARD_BORDER};
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding: 16px 16px 20px;
`;

export const TierBar = styled.div<{ tone: EndpointAccess }>`
  background-color: ${(props) => TIER_COLORS[props.tone].text};
  border-radius: 2px;
  height: 4px;
`;

export const TierName = styled.h3<{ tone: EndpointAccess }>`
  color: ${(props) => TIER_COLORS[props.tone].text};
  font-size: 20px;
  font-weight: 700;
  line-height: 28px;
  margin: 0;
`;

export const OutlineTagList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

export const OutlineTag = styled.span<{ tone: EndpointAccess }>`
  border: 1px solid ${(props) => TIER_COLORS[props.tone].border};
  border-radius: 4px;
  color: ${(props) => TIER_COLORS[props.tone].text};
  display: inline-flex;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  padding: 1px 8px;
  white-space: nowrap;
`;

export const TierDescription = styled.p`
  color: ${Xquare_theme.text};
  font-size: 14px;
  line-height: 22px;
  margin: 0;
  word-break: keep-all;
`;

export const TierSteps = styled.ol`
  display: flex;
  flex-direction: column;
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const TierStep = styled.li`
  color: ${Xquare_theme.textSub};
  display: flex;
  font-size: 13px;
  gap: 8px;
  line-height: 20px;
`;

export const TierStepNumber = styled.span<{ tone: EndpointAccess }>`
  color: ${(props) => TIER_COLORS[props.tone].text};
  font-weight: 700;
`;

export const QuickStartSteps = styled.ol`
  display: flex;
  flex-direction: column;
  gap: 16px;
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const QuickStartStep = styled.li`
  column-gap: 12px;
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  row-gap: 2px;
`;

// 흰 글씨 대비가 4.5:1 이상이 되도록 accent보다 진한 accentHover를 씀
export const QuickStartNumber = styled.span`
  align-items: center;
  background-color: ${Xquare_theme.accentHover};
  border-radius: 50%;
  color: ${Xquare_theme.onAccent};
  display: flex;
  font-size: 14px;
  font-weight: 700;
  grid-row: 1 / 3;
  height: 28px;
  justify-content: center;
  width: 28px;
`;

export const QuickStartTitle = styled.strong`
  color: ${Xquare_theme.text};
  font-size: 16px;
  font-weight: 700;
  line-height: 28px;
`;

export const QuickStartDescription = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 14px;
  line-height: 22px;
  margin: 0;
`;

// 테두리 카드 안에 행을 구분선으로 나눠 쌓는 목록 (인증 · 엔드포인트 · 오류 코드)
export const RowCard = styled.div`
  border: 1px solid ${CARD_BORDER};
  border-radius: 10px;
  margin: 0;
  overflow: hidden;
`;

export const KeyValueRow = styled.div`
  display: flex;
  gap: 16px;
  padding: 14px 16px;

  & + & {
    border-top: 1px solid ${ROW_DIVIDER};
  }
`;

export const KeyValueKey = styled.dt`
  color: ${Xquare_theme.text};
  flex-shrink: 0;
  font-size: 14px;
  font-weight: 700;
  line-height: 22px;
  width: 110px;
`;

export const KeyValueValue = styled.dd`
  color: ${Xquare_theme.text};
  flex: 1;
  font-size: 14px;
  line-height: 22px;
  margin: 0;
  min-width: 0;
  word-break: keep-all;
`;

export const EndpointRow = styled.div`
  align-items: center;
  display: flex;
  gap: 16px;
  padding: 14px 16px;

  & + & {
    border-top: 1px solid ${ROW_DIVIDER};
  }

  @media (max-width: 640px) {
    align-items: flex-start;
    flex-direction: column;
    gap: 8px;
  }
`;

// 이름 칸을 고정 폭으로 둬서 등급 태그가 행마다 같은 자리에 오게 함
export const EndpointGroupCell = styled.div`
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
`;

export const EndpointGroupName = styled(Link)`
  color: ${Xquare_theme.text};
  font-size: 15px;
  font-weight: 700;
  line-height: 22px;
  text-decoration: none;
  width: 84px;

  &:hover,
  &:focus-visible {
    text-decoration: underline;
  }
`;

export const EndpointList = styled.ul`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  list-style: none;
  margin: 0;
  min-width: 0;
  padding: 0;
`;

export const EndpointItem = styled.li`
  align-items: baseline;
  column-gap: 8px;
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr);
`;

export const EndpointMethod = styled.span`
  color: ${Xquare_theme.accentStrong};
  font-size: 12px;
  font-weight: 600;
  line-height: 22px;
`;

export const EndpointPath = styled.code`
  color: ${Xquare_theme.text};
  font-family: ${Xquare_fonts.mono};
  font-size: 14px;
  line-height: 22px;
  overflow-wrap: anywhere;
`;

export const EndpointDescription = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 13px;
  grid-column: 2;
  line-height: 20px;
  margin: 0;
  word-break: keep-all;
`;

export const ResponseExampleList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const ResponseExample = styled.details`
  background-color: ${CARD_SUBTLE_BACKGROUND};
  border: 1px solid ${CARD_BORDER};
  border-radius: 10px;

  &[open] > summary > span {
    transform: rotate(90deg);
  }
`;

export const ResponseExampleSummary = styled.summary`
  align-items: center;
  color: ${Xquare_theme.text};
  cursor: pointer;
  display: flex;
  font-size: 14px;
  font-weight: 700;
  gap: 8px;
  line-height: 22px;
  list-style: none;
  padding: 12px 16px;

  &::-webkit-details-marker {
    display: none;
  }
`;

export const ResponseExampleMarker = styled.span`
  color: ${Xquare_theme.textSub};
  display: inline-block;
  transition: transform 0.15s ease;
`;

export const ResponseExampleBody = styled.div`
  padding: 0 16px 16px;
`;

// HTTP 상태별 태그색 (글씨 / 배경). 없는 상태는 회색
const STATUS_TAG_COLORS: Record<string, { text: string; background: string }> =
  {
    401: {
      text: Xquare_theme.status401Text,
      background: Xquare_theme.status401Bg,
    },
    403: {
      text: Xquare_theme.status403Text,
      background: Xquare_theme.status403Bg,
    },
    503: {
      text: Xquare_theme.status503Text,
      background: Xquare_theme.status503Bg,
    },
  };
const DEFAULT_STATUS_TAG_COLOR = {
  text: Xquare_theme.textStatus,
  background: Xquare_theme.surfaceStrong,
};

const statusTagColor = (status: string) =>
  STATUS_TAG_COLORS[status] ?? DEFAULT_STATUS_TAG_COLOR;

export const ErrorCodeRow = styled.div`
  align-items: center;
  column-gap: 12px;
  display: grid;
  grid-template-columns: 48px 220px minmax(0, 1fr);
  padding: 12px 16px;
  row-gap: 4px;

  & + & {
    border-top: 1px solid ${ROW_DIVIDER};
  }

  @media (max-width: 760px) {
    grid-template-columns: 48px minmax(0, 1fr);
  }
`;

export const StatusTag = styled.span<{ status: string }>`
  background-color: ${(props) => statusTagColor(props.status).background};
  border-radius: 6px;
  color: ${(props) => statusTagColor(props.status).text};
  font-size: 12px;
  font-weight: 700;
  line-height: 18px;
  padding: 2px 0;
  text-align: center;
`;

export const ErrorCodeName = styled.code`
  color: ${Xquare_theme.text};
  font-family: ${Xquare_fonts.mono};
  font-size: 13px;
  line-height: 20px;
  overflow-wrap: anywhere;
`;

export const ErrorCodeDescription = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 14px;
  line-height: 22px;
  margin: 0;
  word-break: keep-all;

  @media (max-width: 760px) {
    grid-column: 2;
  }
`;

export const MetaBar = styled.dl`
  background-color: ${CARD_SUBTLE_BACKGROUND};
  border: 1px solid ${CARD_BORDER};
  border-radius: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  margin: 0;
  padding: 14px 16px;
`;

export const MetaItem = styled.div`
  align-items: baseline;
  display: flex;
  gap: 8px;
`;

export const MetaLabel = styled.dt`
  color: ${Xquare_theme.textSub};
  font-size: 12px;
  line-height: 18px;
`;

export const MetaValue = styled.dd`
  color: ${Xquare_theme.text};
  font-size: 14px;
  font-weight: 700;
  line-height: 20px;
  margin: 0;
`;

export const OverviewTextLink = styled(Link)`
  color: ${Xquare_theme.link};
  font-weight: 600;
  text-decoration: none;

  &:hover,
  &:focus-visible {
    text-decoration: underline;
  }
`;
