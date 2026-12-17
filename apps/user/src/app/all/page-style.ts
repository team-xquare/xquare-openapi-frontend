import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_theme } from "../../index";

export const EndpointPage = styled.div`
  margin: 0 auto;
  max-width: 1480px;
  min-height: 100%;
  padding: 32px 32px 64px;
  width: 100%;

  @media (max-width: 720px) {
    padding: 24px 18px 48px;
  }
`;

export const ListHeader = styled.header`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const WelcomeHeading = styled.h1`
  color: ${Xquare_theme.textInk};
  font-size: 28px;
  font-weight: 700;
  line-height: 1.3;
  margin: 0;

  @media (max-width: 520px) {
    font-size: 22px;
  }
`;

export const WelcomeLead = styled.p`
  color: ${Xquare_theme.textInk};
  font-size: 15px;
  line-height: 1.5;
  margin: 0;
`;

export const PageDivider = styled.hr`
  border: 0;
  border-top: 1px solid ${Xquare_theme.borderDivider};
  margin: 18px 0 26px;
`;

// 분야 카드 2열. 한 줄의 두 카드는 grid stretch로 높이를 맞춤
export const EndpointList = styled.div`
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(2, minmax(0, 1fr));

  @media (max-width: 960px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const EndpointGroupCard = styled.section`
  background: ${Xquare_theme.bg};
  border: 1px solid ${Xquare_theme.borderZinc};
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  scroll-margin-top: 24px;
`;

export const EndpointGroupHeader = styled.header`
  align-items: center;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  padding: 20px;
`;

export const EndpointGroupInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
`;

export const EndpointGroupTitleRow = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  // 배지는 제목 바로 옆에 (Figma와 같은 8px)
  gap: 6px 8px;

  h2 {
    color: ${Xquare_theme.textZinc};
    font-size: 20px;
    font-weight: 600;
    line-height: 1.4;
    margin: 0;
  }
`;

const applyButtonStyle = `
  border-radius: 8px;
  flex-shrink: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  padding: 8px 16px;
  text-decoration: none;
  white-space: nowrap;
`;

// 흰 글씨 대비가 4.5:1 이상이 되도록 accent보다 진한 accentHover를 씀 (올려 두면 조금 더 어둡게)
export const ApplyButton = styled(Link)`
  ${applyButtonStyle}
  background: ${Xquare_theme.accentHover};
  color: ${Xquare_theme.onAccent};

  &:hover {
    filter: brightness(0.9);
  }
`;

// 신청서가 아직 없는 분야: 누를 수 없는 회색 태그
export const ApplyButtonDisabled = styled.span`
  ${applyButtonStyle}
  background: ${Xquare_theme.surfaceStrong};
  color: ${Xquare_theme.textMuted};
  cursor: not-allowed;
`;

export const EndpointGroupMeta = styled.p`
  color: ${Xquare_theme.textSubZinc};
  font-size: 13px;
  line-height: 1.5;
  margin: 0;
`;

export const EndpointRows = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const endpointRowStyle = `
  align-items: center;
  border-top: 1px solid ${Xquare_theme.divider};
  color: inherit;
  display: flex;
  gap: 12px;
  padding: 12px 20px;
  text-decoration: none;
`;

export const EndpointRow = styled.div`
  ${endpointRowStyle}
`;

export const EndpointRowLink = styled(Link)`
  ${endpointRowStyle}

  &:hover {
    background: ${Xquare_theme.surfaceZinc};
  }
`;

export const EndpointMethod = styled.span`
  color: ${Xquare_theme.accentStrong};
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
`;

export const EndpointDescription = styled.span`
  color: ${Xquare_theme.textZinc};
  flex: 1;
  font-size: 14px;
  line-height: 1.5;
  min-width: 0;
  word-break: keep-all;
`;

export const EndpointChevron = styled.span`
  color: ${Xquare_theme.textMuted};
  flex-shrink: 0;
  font-size: 18px;
  line-height: 1;
`;
