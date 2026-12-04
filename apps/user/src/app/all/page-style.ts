import styled from "@emotion/styled";
import Link from "next/link";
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

export const EndpointList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

export const EndpointGroupSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
  scroll-margin-top: 24px;

  h2 {
    color: #111;
    font-size: 21px;
    font-weight: 700;
    line-height: 1.35;
    margin: 0;
  }

  > div {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
`;

export const EndpointGroupHeader = styled.header`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  // 배지는 제목 바로 옆에 (Figma와 같은 8px)
  gap: 6px 8px;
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

// comingSoon: 상세가 아직 없는 API. 누를 수 없으므로 보라색을 빼고 회색으로
export const EndpointCard = styled.article<{ comingSoon?: boolean }>`
  align-items: center;
  background: ${(props) => (props.comingSoon ? "#f4f4f5" : "#f5efff")};
  border: 1px solid ${(props) => (props.comingSoon ? "#d4d4d8" : "#a45aff")};
  border-radius: 4px;
  box-shadow: 0 1px 4px rgb(105 54 166 / 16%);
  display: flex;
  gap: 14px;
  min-height: 46px;
  padding: 6px 8px;

  @media (max-width: 520px) {
    align-items: flex-start;
    gap: 10px;
  }
`;

// 상세가 없는 카드 오른쪽 끝의 "준비 중" (단계 배지와 같은 회색 태그)
export const ComingSoonBadge = styled.span`
  border: 1px solid #d4d4d8;
  border-radius: 4px;
  color: #52525b;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
  margin-left: auto;
  padding: 2px 8px;
  white-space: nowrap;
`;

export const EndpointCardLink = styled(Link)`
  border-radius: 4px;
  display: block;
`;

export const EndpointMethod = styled.span`
  align-items: center;
  background: #9650fa;
  border-radius: 4px;
  color: #fff;
  display: inline-flex;
  flex: 0 0 82px;
  font-size: 14px;
  height: 32px;
  justify-content: center;
`;

export const EndpointDescription = styled.span`
  color: #17131d;
  font-size: 14px;
  line-height: 1.5;
  word-break: keep-all;
`;
