import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_theme } from "../../styles/colors";

export const NoticeHeading = styled.h2`
  color: ${Xquare_theme.textInk};
  font-size: 21px;
  font-weight: 700;
  line-height: 1.4;
  margin: 0;
`;

export const NoticeDescription = styled.p`
  color: ${Xquare_theme.textCool};
  font-size: 13px;
  line-height: 1.5;
  margin: 0 0 20px;
`;

export const NoticeTable = styled.div`
  width: 100%;
`;

const TableGrid = `
  align-items: center;
  display: grid;
  column-gap: 16px;
  grid-template-columns: minmax(0, 1fr) 140px 180px;
  padding-inline: 14px;

  @media (max-width: 640px) {
    column-gap: 12px;
    grid-template-columns: minmax(0, 1fr) 80px 104px;
    padding-inline: 10px;
  }
`;

export const NoticeTableHeader = styled.div`
  ${TableGrid}
  background: ${Xquare_theme.surfaceCool};
  border-bottom: 1px solid ${Xquare_theme.borderCool};
  border-top: 2px solid ${Xquare_theme.lineStrong};
  color: ${Xquare_theme.textInk};
  font-size: 12px;
  font-weight: 600;
  height: 42px;
`;

export const NoticeTableBody = styled.div``;

export const NoticeTableRow = styled.div`
  ${TableGrid}
  border-bottom: 1px solid ${Xquare_theme.borderCool};
  color: ${Xquare_theme.textInk};
  font-size: 14px;
  min-height: 50px;
  padding-block: 12px;

  /* 띄어쓰기 없는 긴 제목도 칸 안에서 줄바꿈 */
  > span:first-child {
    overflow-wrap: anywhere;
  }

  > span:nth-child(2),
  > span:nth-child(3) {
    color: ${Xquare_theme.textCool};
    font-size: 12px;
  }

  > span:nth-child(2) {
    overflow-wrap: anywhere;
  }
`;

export const NoticeTitleLink = styled(Link)`
  &:hover,
  &:focus-visible {
    color: ${Xquare_theme.accentText};
    text-decoration: underline;
  }
`;

// 불러오는 중이거나 공지가 없을 때 표 아래에 보이는 문구
export const NoticeTableMessage = styled.p`
  border-bottom: 1px solid ${Xquare_theme.borderCool};
  color: ${Xquare_theme.textCool};
  font-size: 14px;
  margin: 0;
  padding: 16px 14px;
  text-align: center;
`;

// 건수 · 페이지는 왼쪽, 이전 · 다음 버튼은 오른쪽
export const NoticePager = styled.div`
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
  margin-top: 18px;
`;

export const NoticePageCount = styled.p`
  color: ${Xquare_theme.textCool};
  font-size: 12px;
  line-height: 1.5;
  margin: 0;
`;

export const NoticePagerButtons = styled.div`
  display: flex;
  gap: 8px;
`;

export const NoticePagerButton = styled.button`
  background: ${Xquare_theme.bg};
  border: 1px solid ${Xquare_theme.borderCool};
  border-radius: 6px;
  color: ${Xquare_theme.textInk};
  cursor: pointer;
  font: inherit;
  font-size: 12px;
  height: 30px;
  padding: 0 12px;

  &:hover:not(:disabled) {
    border-color: ${Xquare_theme.accent};
    color: ${Xquare_theme.accentText};
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accent};
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
`;
