"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import {
  getAdminHome,
  loadMyInfo,
  logout,
  NOT_ADMIN_REASON,
  useMyInfo,
} from "@/lib/my-info";
import { AuthLayout } from "../../components/auth-layout/auth-layout";
import {
  PrimaryLink,
  SecondaryAnchor,
  SecondaryLink,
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

// useSearchParams는 미리 그릴 때 Suspense 안에 있어야 해서, 그 전에는 이유 없이 보여 줌
export default function ForbiddenPage() {
  return (
    <AuthLayout>
      <Suspense fallback={<ForbiddenContent notAdmin={false} />}>
        <ForbiddenWithReason />
      </Suspense>
    </AuthLayout>
  );
}

function ForbiddenWithReason() {
  const notAdmin = useSearchParams().get("reason") === NOT_ADMIN_REASON;
  return <ForbiddenContent notAdmin={notAdmin} />;
}

function ForbiddenContent({ notAdmin }: { notAdmin: boolean }) {
  const role = useMyInfo()?.role;
  const home = getAdminHome(role);

  // 주소를 직접 열면 내 정보가 아직 없어서, 로그인돼 있으면 받아 와 돌아갈 곳을 보여 줌
  useEffect(() => {
    // 토큰 재발급까지 실패하면 api의 onSessionExpired가 /login으로 보내는 게 의도한 동작
    if (api.auth.isLoggedIn()) loadMyInfo().catch(() => {});
  }, []);

  return (
    <ForbiddenBox>
      <StatusCode aria-hidden="true">403</StatusCode>
      <ForbiddenTitle>이 페이지에 접근할 권한이 없습니다</ForbiddenTitle>
      <ForbiddenDescription>
        {role === "ADMIN" ? (
          <p>데이터 관리자 계정은 모든 메뉴를 이용할 수 있습니다.</p>
        ) : role === "SCHEDULE_MANAGER" ? (
          <p>일정 관리자 계정은 일정 메뉴만 이용할 수 있습니다.</p>
        ) : notAdmin ? (
          <p>
            이 계정은 관리자 권한이 없습니다. 데이터 관리자 또는 일정 관리자
            계정으로 로그인해 주세요.
          </p>
        ) : (
          <p>데이터 관리자 또는 일정 관리자 계정으로 로그인해 주세요.</p>
        )}
      </ForbiddenDescription>
      <ForbiddenActions>
        {/* 관리자면 자기 첫 화면으로 돌아가는 게 주 동작, 아니면 다시 로그인이 주 동작 */}
        {home ? (
          <>
            <PrimaryLink href={home}>
              {home === "/schedule" ? "일정으로 돌아가기" : "홈으로 돌아가기"}
            </PrimaryLink>
            <SecondaryLink href="/login" onClick={() => logout()}>
              다른 계정으로 로그인
            </SecondaryLink>
          </>
        ) : (
          <PrimaryLink href="/login" onClick={() => logout()}>
            다른 계정으로 로그인
          </PrimaryLink>
        )}
        <SecondaryAnchor href={OPEN_API_DOCS_URL}>Open API 문서로</SecondaryAnchor>
      </ForbiddenActions>
    </ForbiddenBox>
  );
}
