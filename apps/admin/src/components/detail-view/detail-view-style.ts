import styled from "@emotion/styled";
import Link from "next/link";
import {
  ActionBar,
  ActionGroup,
  NextLink,
} from "../../app/apply/[id]/page-style";
import { PageDescription } from "../../app/usage-log/[id]/page-style";
import { Xquare_colors } from "../../styles/colors";

// 띄어쓰기 없는 긴 이름 · 제목도 줄을 바꿔 화면을 밀지 않게 함
export const DetailDescription = styled(PageDescription)`
  overflow-wrap: anywhere;
`;

// 좁은 화면에서는 버튼 세 개가 폭을 줄여 한 줄에 들어가게 함
export const DetailActionBar = styled(ActionBar)`
  gap: 12px;

  > div {
    min-width: 0;
  }
`;

export const DetailActionGroup = styled(ActionGroup)`
  margin-left: auto;
`;

// 활용신청 상세의 승인 버튼과 같은 모양의 링크
export const EditLink = styled(NextLink)`
  padding: 13px 0;
  width: 114px;
`;

// 이어지는 다른 상세로 가는 링크. 글자 자리는 그대로 두고 누르는 곳만 44px 높이로 넓힘
export const DetailLink = styled(Link)`
  align-items: center;
  color: ${Xquare_colors.purple[400]};
  display: inline-flex;
  margin: -11px 0;
  min-height: 44px;

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    border-radius: 2px;
    outline: 2px solid ${Xquare_colors.purple[400]};
    outline-offset: 2px;
  }
`;
