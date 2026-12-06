import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_colors, Xquare_fonts } from "../index";

const CONTENT_WIDTH = "1180px";
const CONTENT_SIDE_PADDING = "24px";

// 초안(Figma)의 카드 테두리 · 옅은 배경 · 행 구분선
const CARD_BORDER = "#E4E4E7";
const CARD_SUBTLE_BACKGROUND = "#FAFAFA";

export const OverviewContainer = styled.main`
  display: flex;
  flex-direction: column;
  gap: 48px;
  margin: 0 auto;
  max-width: calc(${CONTENT_WIDTH} + ${CONTENT_SIDE_PADDING} * 2);
  padding: 54px ${CONTENT_SIDE_PADDING} 80px;
  width: 100%;
`;

export const OverviewHeader = styled.header`
  display: flex;
  flex-direction: column;
  gap: 16px;
  word-break: keep-all;
`;

export const OverviewBadgeList = styled.div`
  display: flex;
  gap: 8px;
`;

export const OverviewTitle = styled.h1`
  color: ${Xquare_colors.slate[900]};
  font-size: 36px;
  font-weight: 700;
  line-height: 48px;
  margin: 0;
`;

export const OverviewLead = styled.p`
  color: ${Xquare_colors.slate[600]};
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
  color: ${Xquare_colors.slate[600]};
  font-size: 12px;
  line-height: 18px;
`;

export const HeroInfoValue = styled.dd<{ isCode: boolean }>`
  color: ${Xquare_colors.slate[900]};
  font-family: ${(props) => (props.isCode ? Xquare_fonts.mono : "inherit")};
  font-size: 14px;
  font-weight: ${(props) => (props.isCode ? 400 : 700)};
  line-height: 20px;
  margin: 0;
  overflow-wrap: anywhere;
`;

export const OverviewTextLink = styled(Link)`
  color: ${Xquare_colors.blue[500]};
  font-weight: 600;
  text-decoration: none;

  &:hover,
  &:focus-visible {
    text-decoration: underline;
  }
`;
