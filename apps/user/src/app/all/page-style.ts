import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_colors } from "../../index";
import type { EndpointAccess } from "../all-content";

export const EndpointPage = styled.main`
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
  color: #111111;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.3;
  margin: 0;

  @media (max-width: 520px) {
    font-size: 22px;
  }
`;

export const WelcomeLead = styled.p`
  color: #111111;
  font-size: 15px;
  line-height: 1.5;
  margin: 0;
`;

export const PageDivider = styled.hr`
  border: 0;
  border-top: 1px solid #dedede;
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
  background: #fff;
  border: 1px solid #e4e4e7;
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
    color: #18181b;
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

export const ApplyButton = styled(Link)`
  ${applyButtonStyle}
  background: ${Xquare_colors.purple[500]};
  color: ${Xquare_colors.white};

  &:hover {
    background: ${Xquare_colors.purple[400]};
  }
`;

// 신청서가 아직 없는 분야: 누를 수 없는 회색 태그
export const ApplyButtonDisabled = styled.span`
  ${applyButtonStyle}
  background: #f4f4f5;
  color: #a1a1aa;
  cursor: not-allowed;
`;

export const EndpointGroupMeta = styled.p`
  color: #71717a;
  font-size: 13px;
  line-height: 1.5;
  margin: 0;
`;

// 단계 배지: 단계 이름만 얇은 테두리 태그로. 회색 기본, 제한만 주황
const ACCESS_BADGE_COLORS: Record<
  EndpointAccess,
  { border: string; color: string }
> = {
  public: { border: "#d4d4d8", color: "#52525b" },
  school: { border: "#d4d4d8", color: "#52525b" },
  restricted: { border: "#f0b37a", color: "#b86105" },
};

export const AccessBadge = styled.span<{ access: EndpointAccess }>`
  border: 1px solid ${(props) => ACCESS_BADGE_COLORS[props.access].border};
  border-radius: 4px;
  color: ${(props) => ACCESS_BADGE_COLORS[props.access].color};
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
  padding: 2px 8px;
  white-space: nowrap;
`;

export const EndpointRows = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const endpointRowStyle = `
  align-items: center;
  border-top: 1px solid #f4f4f5;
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
    background: #fafafa;
  }
`;

export const EndpointMethod = styled.span`
  color: #6d28d9;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
`;

export const EndpointDescription = styled.span`
  color: #18181b;
  flex: 1;
  font-size: 14px;
  line-height: 1.5;
  min-width: 0;
  word-break: keep-all;
`;

export const EndpointChevron = styled.span`
  color: #a1a1aa;
  flex-shrink: 0;
  font-size: 18px;
  line-height: 1;
`;

// 상세가 없는 행 오른쪽 끝의 "준비 중" (단계 배지와 같은 회색 태그)
export const ComingSoonBadge = styled.span`
  border: 1px solid #d4d4d8;
  border-radius: 4px;
  color: #52525b;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
  padding: 2px 8px;
  white-space: nowrap;
`;
