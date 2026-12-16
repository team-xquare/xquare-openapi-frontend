import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_theme } from "../../index";

export const CategoryBackLink = styled(Link)`
  align-self: flex-start;
  color: ${Xquare_theme.accentText};
  font-size: 14px;
  font-weight: 500;

  &:hover,
  &:focus-visible {
    text-decoration: underline;
  }
`;

export const CategoryHeader = styled.header`
  display: flex;
  flex-direction: column;
  gap: 16px;
  word-break: keep-all;
`;

// 제목 + 단계 배지 왼쪽, 신청하기 버튼 오른쪽. 좁은 화면에서는 위아래로
export const CategoryTitleRow = styled.div`
  align-items: center;
  display: flex;
  gap: 16px;
  justify-content: space-between;

  @media (max-width: 640px) {
    align-items: flex-start;
    flex-direction: column;
  }
`;

export const CategoryTitleGroup = styled.div`
  align-items: center;
  display: flex;
  gap: 10px;
`;

export const CategoryTitle = styled.h1`
  color: ${Xquare_theme.text};
  font-size: 32px;
  font-weight: 700;
  line-height: 1.4;
  margin: 0;
`;

// 흰 글씨 대비가 4.5:1 이상이 되도록 accent보다 진한 accentHover를 씀
export const CategoryApplyLink = styled(Link)`
  background-color: ${Xquare_theme.accentHover};
  border-radius: 8px;
  color: ${Xquare_theme.onAccent};
  flex-shrink: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
  padding: 11px 22px;
  text-decoration: none;
  white-space: nowrap;
`;

// 신청서가 아직 없는 분야: 신청하기와 같은 크기의 누를 수 없는 회색 칸
export const CategoryApplyDisabled = styled.span`
  background-color: ${Xquare_theme.borderDisabled};
  border-radius: 8px;
  color: ${Xquare_theme.textQuiet};
  cursor: not-allowed;
  flex-shrink: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
  padding: 11px 22px;
  white-space: nowrap;
`;

export const CategoryLead = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 16px;
  line-height: 1.5;
  margin: 0;
`;

export const CategoryFacts = styled.dl`
  display: flex;
  flex-wrap: wrap;
  gap: 12px 48px;
  margin: 8px 0 0;

  div {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  dt {
    color: ${Xquare_theme.textSub};
    font-size: 13px;
  }

  dd {
    color: ${Xquare_theme.text};
    font-size: 16px;
    font-weight: 600;
    margin: 0;
  }
`;

export const CategorySectionTitle = styled.h2`
  color: ${Xquare_theme.text};
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
  margin: 0 0 16px;
`;

export const CategoryEndpointList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const CategoryEndpointLink = styled(Link)`
  border-radius: 12px;
  display: block;
`;

export const CategoryEndpointCard = styled.article`
  border: 1px solid ${Xquare_theme.border};
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 24px 28px;
  word-break: keep-all;

  @media (max-width: 520px) {
    padding: 20px;
  }
`;

export const CategoryEndpointMeta = styled.div`
  align-items: center;
  display: flex;
  gap: 10px;
  min-width: 0;

  code {
    color: ${Xquare_theme.textSub};
    font-family: inherit;
    font-size: 15px;
    font-weight: 500;
    overflow-wrap: anywhere;
  }
`;

export const CategoryEndpointMethod = styled.span`
  color: ${Xquare_theme.accentText};
  font-size: 13px;
  font-weight: 600;
`;

export const CategoryEndpointChevron = styled.span`
  color: ${Xquare_theme.textFaint};
  font-size: 20px;
  line-height: 1;
  margin-left: auto;
`;

export const CategoryEndpointTitle = styled.h3`
  color: ${Xquare_theme.text};
  font-size: 22px;
  font-weight: 600;
  line-height: 1.4;
  margin: 0;
`;

export const CategoryEndpointDescription = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 15px;
  line-height: 1.5;
  margin: 0;
`;
