import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_colors } from "../../../index";

const CONTENT_WIDTH = "1180px";
const CONTENT_SIDE_PADDING = "24px";
const BACK_LINK_BORDER_COLOR = "#58616A";

export const ApiDetailContainer = styled.main`
  display: flex;
  flex-direction: column;
  gap: 48px;
  margin: 0 auto;
  max-width: calc(${CONTENT_WIDTH} + ${CONTENT_SIDE_PADDING} * 2);
  padding: 54px ${CONTENT_SIDE_PADDING} 80px;
  width: 100%;
  word-break: keep-all;
`;

export const ApiDetailHeader = styled.header`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

// 배지 오른쪽은 비어 있지만 디자인과 같이 제목과의 간격을 유지
export const ApiBadgeList = styled.div`
  align-items: flex-start;
  display: flex;
  gap: 8px;
  min-height: 40px;
`;

export const ApiBadge = styled.span`
  align-items: center;
  background-color: ${Xquare_colors.blue[50]};
  border-radius: 4px;
  color: ${Xquare_colors.blue[700]};
  display: inline-flex;
  font-size: 15px;
  height: 24px;
  line-height: 24px;
  padding: 0 8px;
`;

export const ApiDetailTitle = styled.h1`
  color: ${Xquare_colors.slate[900]};
  font-size: 32px;
  font-weight: 700;
  line-height: 48px;
  margin: 0;
`;

// 제목 오른쪽에 분야 활용신청 버튼
export const ApiDetailTitleRow = styled.div`
  align-items: center;
  display: flex;
  gap: 16px;
  justify-content: space-between;
`;

// API 테스트 칸 대신 설명 한 줄과 [API 테스트에서 열기]
export const ApiTestLinkRow = styled.div`
  align-items: center;
  display: flex;
  gap: 24px;
  justify-content: space-between;

  p {
    color: ${Xquare_colors.slate[600]};
    font-size: 16px;
    line-height: 24px;
    margin: 0;
  }
`;

export const ApplyFieldLink = styled(Link)`
  background-color: ${Xquare_colors.blue[500]};
  border-radius: 8px;
  color: ${Xquare_colors.white};
  flex-shrink: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 20px;
  padding: 14px 28px;
  text-decoration: none;
  white-space: nowrap;
`;

export const ApiDetailBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 60px;
`;

export const DetailSectionContainer = styled.section`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

export const DetailSectionTitle = styled.h2`
  color: ${Xquare_colors.slate[900]};
  font-size: 24px;
  font-weight: 700;
  line-height: 36px;
  margin: 0;
`;

// 응답 코드별 목록은 간격 없이 이어 붙임
export const DetailListStack = styled.div`
  display: flex;
  flex-direction: column;
`;

export const DetailReportGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 40px;
`;

export const DetailReport = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const DetailReportTitle = styled.h3`
  color: ${Xquare_colors.slate[900]};
  font-size: 19px;
  font-weight: 700;
  line-height: 28.5px;
  margin: 0;
`;

export const CodeBox = styled.pre`
  background-color: ${Xquare_colors.gray[700]};
  border-radius: 12px;
  color: ${Xquare_colors.white};
  font: inherit;
  font-size: 16px;
  line-height: 24px;
  margin: 0;
  overflow-wrap: anywhere;
  padding: 20px;
  white-space: pre-wrap;
`;

export const SendButton = styled.button`
  background-color: ${Xquare_colors.blue[500]};
  border: 0;
  border-radius: 8px;
  color: ${Xquare_colors.white};
  cursor: pointer;
  font-size: 16px;
  font-weight: 700;
  line-height: 20px;
  padding: 14px 28px;
`;

export const BackLinkGroup = styled.div`
  display: flex;
  justify-content: flex-end;
`;

export const BackLink = styled(Link)`
  align-items: center;
  background-color: ${Xquare_colors.white};
  border: 1px solid ${BACK_LINK_BORDER_COLOR};
  border-radius: 8px;
  color: ${Xquare_colors.slate[900]};
  display: inline-flex;
  font-size: 19px;
  height: 56px;
  line-height: 28.5px;
  padding: 0 20px;
`;

// 이용 조건의 '내 신청 상태' 값
export const StatusLine = styled.span`
  color: ${Xquare_colors.slate[900]};
`;

export const StatusList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const StatusLink = styled(Link)`
  color: ${Xquare_colors.blue[500]};
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
`;

export const StatusRetryButton = styled.button`
  background: none;
  border: 0;
  color: ${Xquare_colors.blue[500]};
  cursor: pointer;
  font: inherit;
  font-weight: 700;
  padding: 0;
  text-decoration: underline;
  text-underline-offset: 3px;
`;
