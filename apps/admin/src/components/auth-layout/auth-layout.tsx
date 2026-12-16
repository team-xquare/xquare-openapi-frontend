"use client";

import type { ReactNode } from "react";
import {
  AuthContainer,
  AuthIntro,
  AuthPanel,
  IntroDescription,
  IntroLogo,
  IntroSubtitle,
} from "./auth-layout-style";

// 관리자 로그인, 권한 없음(403)이 같이 쓰는 소개 + 패널 레이아웃
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthContainer>
      <AuthIntro>
        <IntroLogo>XQUARE</IntroLogo>
        <IntroSubtitle>DSM Open API 관리자</IntroSubtitle>
        <IntroDescription>
          교직원과 학생회·자치부 담당자가 학교 데이터와 일정을 관리하는 화면입니다.
        </IntroDescription>
      </AuthIntro>
      <AuthPanel>{children}</AuthPanel>
    </AuthContainer>
  );
}
