"use client";

import { logout, useMyInfo } from "@/lib/my-info";
import { AuthLayout } from "../../components/auth-layout/auth-layout";
import {
  PrimaryLink,
  SecondaryAnchor,
} from "../../components/auth-layout/auth-layout-style";
import {
  ForbiddenActions,
  ForbiddenBox,
  ForbiddenDescription,
  ForbiddenTitle,
  StatusCode,
} from "./page-style";

// user 앱(Open API 문서) 주소. next build는 값이 없으면 next.config에서 멈추므로
// 로컬 user 앱 기본값은 개발 서버(next dev)에서만 쓰임
const OPEN_API_DOCS_URL =
  process.env.NEXT_PUBLIC_OPEN_API_DOCS_URL || "http://localhost:3000";

export default function ForbiddenPage() {
  const isScheduleManager = useMyInfo()?.role === "SCHEDULE_MANAGER";

  return (
    <AuthLayout>
      <ForbiddenBox>
        <StatusCode aria-hidden="true">403</StatusCode>
        <ForbiddenTitle>이 페이지에 접근할 권한이 없습니다</ForbiddenTitle>
        <ForbiddenDescription>
          {isScheduleManager ? (
            <p>일정 관리자 계정은 일정 메뉴만 이용할 수 있습니다.</p>
          ) : (
            <p>데이터 관리자(ADMIN) 또는 일정 관리자(SCHEDULE_MANAGER) 계정으로 로그인해 주세요.</p>
          )}
        </ForbiddenDescription>
        <ForbiddenActions>
          <PrimaryLink href="/login" onClick={() => logout()}>
            다른 계정으로 로그인
          </PrimaryLink>
          {isScheduleManager && <PrimaryLink href="/schedule">일정으로 돌아가기</PrimaryLink>}
          <SecondaryAnchor href={OPEN_API_DOCS_URL}>Open API 문서로</SecondaryAnchor>
        </ForbiddenActions>
      </ForbiddenBox>
    </AuthLayout>
  );
}
