import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_colors } from "../../../index";

export const NoticeDetailContainer = styled.article`
  display: flex;
  flex-direction: column;
  word-break: keep-all;
`;

export const NoticeBackLink = styled(Link)`
  align-self: flex-start;
  color: ${Xquare_colors.purple[500]};
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 16px;

  &:hover,
  &:focus-visible {
    text-decoration: underline;
  }
`;

export const NoticeTitle = styled.h2`
  color: ${Xquare_colors.black};
  font-size: 24px;
  font-weight: 600;
  line-height: 1.4;
  margin: 0 0 14px;
  /* 띄어쓰기 없는 긴 제목도 넘치지 않게 */
  overflow-wrap: anywhere;
`;

export const NoticeMeta = styled.p`
  color: ${Xquare_colors.gray[600]};
  font-size: 14px;
  line-height: normal;
  margin: 0 0 20px;
`;

export const NoticeBody = styled.div`
  border-bottom: 1px solid ${Xquare_colors.slate[200]};
  border-top: 1px solid ${Xquare_colors.slate[200]};
  color: ${Xquare_colors.black};
  font-size: 16px;
  line-height: 1.7;
  padding: 24px 0;
  white-space: pre-wrap;
`;
