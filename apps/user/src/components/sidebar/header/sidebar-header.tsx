import { memo, type ReactNode } from "react";
import {
  SideBarHeader,
  SideBarHeaderDescriptionDiv,
  SideBarHeaderDescriptionDivSpan,
  SideBarHeaderDiv,
  SideBarHeaderNameSpan,
} from "./sidebar-header-style";

// action: 헤더 오른쪽 끝에 두는 버튼 (사이드바 접기)
function SidebarHeaderComponent({ action }: { action?: ReactNode }) {
  return (
    <SideBarHeader>
      <SideBarHeaderDiv>
        <SideBarHeaderNameSpan>XQUARE</SideBarHeaderNameSpan>
        <SideBarHeaderDescriptionDiv>
          <SideBarHeaderDescriptionDivSpan>
            DSM Open API 플랫폼
          </SideBarHeaderDescriptionDivSpan>
        </SideBarHeaderDescriptionDiv>
      </SideBarHeaderDiv>
      {action}
    </SideBarHeader>
  );
}

export const SidebarHeader = memo(SidebarHeaderComponent);
