import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_theme } from "../../../styles/colors";
import { NARROW } from "../../../components/sidebar/sidebar-style";

const BORDER = `1px solid ${Xquare_theme.border}`;
const STRONG_BORDER = `1px solid ${Xquare_theme.borderStrong}`;

// 활용신청 상세(apply/[id]/page-style.ts)와 같은 모양
export const DetailPage = styled.div`
  display: flex;
  flex-direction: column;
  padding: 48px 58px 64px;
  word-break: keep-all;

  /* 좁은 화면에서는 좌우 여백을 줄여 본문 폭을 확보함 */
  ${NARROW} {
    padding: 32px 20px 48px;
  }
`;

export const PageHead = styled.header`
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 36px;
`;

export const PageTitle = styled.h1`
  color: ${Xquare_theme.text};
  font-size: 28px;
  font-weight: 700;
  line-height: normal;
  margin: 0;
`;

export const PageDescription = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 16px;
  line-height: normal;
  margin: 0;
`;

export const DetailCard = styled.dl`
  border: ${BORDER};
  border-radius: 14px;
  display: grid;
  gap: 22px;
  margin: 0;
  max-width: 1080px;
  padding: 34px 36px;
`;

export const DetailRow = styled.div`
  display: grid;
  font-size: 16px;
  grid-template-columns: 165px 1fr;
  line-height: 1.5;

  /* 좁은 화면에서는 이름표를 값 위에 두어 값 칸이 글자 한두 개 폭으로 줄지 않게 함 */
  ${NARROW} {
    gap: 4px;
    grid-template-columns: 1fr;
  }

  dt {
    color: ${Xquare_theme.textSub};
    font-weight: 700;
    font-size: 14px;
  }

  dd {
    color: ${Xquare_theme.text};
    margin: 0;
    font-size: 15px;
    overflow-wrap: anywhere;
  }
`;

export const EmptyValue = styled.span`
  color: ${Xquare_theme.textSub};
`;

export const BackLink = styled(Link)`
  align-items: center;
  border: ${STRONG_BORDER};
  border-radius: 9px;
  color: ${Xquare_theme.text};
  display: inline-flex;
  font-size: 15px;
  padding: 13px 0;
  justify-content: center;
  width: 114px;

  &:hover,
  &:focus-visible {
    border-color: ${Xquare_theme.accentFocus};
    color: ${Xquare_theme.accentText};
    outline: none;
  }
`;

export const ActionBar = styled.div`
  margin-top: 34px;
  max-width: 1080px;
`;

// 상세 값 안의 링크 (활용신청 상세로 이동)
export const InlineLink = styled(Link)`
  color: ${Xquare_theme.accentText};
  text-decoration: underline;
  text-underline-offset: 3px;

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accentFocus};
    outline-offset: 2px;
  }
`;
