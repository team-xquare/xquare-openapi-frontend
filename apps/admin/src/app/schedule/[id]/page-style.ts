import styled from "@emotion/styled";
import { ActionBar, NextLink } from "../../apply/[id]/page-style";
import { PageDescription } from "../../usage-log/[id]/page-style";

// 사용 기록 상세 · 활용신청 상세와 같은 모양을 쓰고, 일정 상세에만 필요한 것만 여기에 둠

// 띄어쓰기 없는 긴 제목도 줄을 바꿔 화면을 밀지 않게 함
export const ScheduleDescription = styled(PageDescription)`
  overflow-wrap: anywhere;
`;

// 좁은 화면에서는 버튼 세 개가 폭을 줄여 한 줄에 들어가게 함
export const ScheduleActionBar = styled(ActionBar)`
  gap: 12px;

  > div {
    min-width: 0;
  }
`;

// 승인 버튼과 같은 모양의 링크
export const EditLink = styled(NextLink)`
  padding: 13px 0;
  width: 114px;
`;
