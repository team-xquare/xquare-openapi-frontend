"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { consumeApplySuccessResult } from "../../success/result";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import {
  apiTestHref,
  consumeApiTestKey,
  handOffApiTestKey,
} from "../../../api-test-content";
import {
  ApiKeyPanel,
  ApiKeyValue,
  CopyButton,
  DetailList,
  DetailRow,
  MealSuccessPage,
  SuccessActions,
  SuccessLead,
  SuccessTitle,
  PrimaryLink,
  SecondaryLink,
  KeyNotice,
} from "./page-style";

export function MealApplySuccessContent() {
  const searchParams = useSearchParams();
  const [applicationResult] = useState(() => consumeApplySuccessResult());
  const project = searchParams.get("project")?.trim() || "-";
  // 프로젝트 첫 신청이면 서버가 새 키를 한 번만 내려 준다. 없으면 기존 키에 추가된 것
  const apiKey = applicationResult?.apiKey ?? null;
  const isFirstKey = apiKey !== null;
  // 결과는 신청 직후 한 번만 받으므로 새로고침 · 뒤로 가기로 다시 열면 없다. 이때는 키 발급 여부를 단정하지 않음
  const isResultLost = applicationResult === null;
  const appliedAt = applicationResult?.appliedAt
    ? applicationResult.appliedAt.slice(0, 16).replace("T", " ")
    : "-";
  // 새 키는 발급일부터 60일. 발급일을 모르면 날짜는 비워 둔다
  const expiresAt = (() => {
    const issued = applicationResult?.appliedAt
      ? new Date(applicationResult.appliedAt)
      : null;
    if (!issued || Number.isNaN(issued.getTime())) return null;
    issued.setDate(issued.getDate() + 60);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${issued.getFullYear()}-${pad(issued.getMonth() + 1)}-${pad(issued.getDate())}`;
  })();
  const apiTestLink = apiTestHref("GET", "/meals");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );

  // 새 키를 복사하기 전에 화면을 나가려 하면 확인을 받음. 키 전체는 이 화면에서만 보임
  const { leaveModal } = useLeaveGuard(null, "/mypage", {
    active: apiKey !== null && copyStatus !== "copied",
    title: "API 키를 아직 복사하지 않았습니다",
    description:
      "이 화면을 나가면 키 전체를 다시 볼 수 없습니다. 잃어버리면 마이페이지에서 재발급해야 합니다.",
    cancelLabel: "머무르기",
    // 링크를 눌러 넘겨 둔 키는 머무르면 지움
    onStay: () => consumeApiTestKey(""),
  });

  // 키를 직접 선택해 복사해도 복사한 것으로 봄
  useEffect(() => {
    if (!apiKey || copyStatus === "copied") return;
    const handleCopy = () => {
      if (window.getSelection()?.toString().includes(apiKey)) {
        setCopyStatus("copied");
      }
    };
    document.addEventListener("copy", handleCopy);
    return () => document.removeEventListener("copy", handleCopy);
  }, [apiKey, copyStatus]);

  const copyKey = async () => {
    if (!apiKey) return;
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  return (
    <MealSuccessPage>
      <header>
        <SuccessTitle>활용신청이 접수되었습니다</SuccessTitle>
        <SuccessLead>
          급식 분야 · 공개 · 바로 사용
          {isResultLost
            ? ""
            : isFirstKey
              ? " · 프로젝트 첫 신청 · API 키 발급"
              : " · 기존 키에 추가"}
        </SuccessLead>
      </header>

      <DetailList aria-label="급식 활용신청 결과">
        <DetailRow>
          <dt>신청 분야</dt>
          <dd>급식 (GET /meals, GET /meals/{"{mealId}"})</dd>
        </DetailRow>
        <DetailRow>
          <dt>프로젝트</dt>
          <dd>{project}</dd>
        </DetailRow>
        <DetailRow>
          <dt>사용 가능 분야</dt>
          <dd>급식</dd>
        </DetailRow>
        <DetailRow>
          <dt>상태</dt>
          <dd><strong>승인 완료 — 바로 호출 가능</strong></dd>
        </DetailRow>
        <DetailRow>
          <dt>신청일시</dt>
          <dd>{appliedAt}</dd>
        </DetailRow>
        <DetailRow>
          <dt>만료일</dt>
          <dd>
            {isResultLost
              ? "마이페이지에서 확인"
              : !isFirstKey
              ? "키 만료일 그대로"
              : expiresAt
                ? `${expiresAt} (발급일부터 60일)`
                : "발급일부터 60일"}
          </dd>
        </DetailRow>
      </DetailList>

      <ApiKeyPanel>
        <ApiKeyValue>
          {apiKey ??
            (isResultLost
              ? "API 키는 마이페이지에서 관리할 수 있습니다."
              : "기존 프로젝트의 API 키를 사용합니다.")}
        </ApiKeyValue>
        {apiKey && (
          <CopyButton type="button" onClick={copyKey}>
            {copyStatus === "copied" ? "복사 완료" : "키 복사"}
          </CopyButton>
        )}
      </ApiKeyPanel>
      <KeyNotice>
        {apiKey
          ? "이 키는 지금만 전체가 표시되고, 마이페이지에서는 키 앞부분만 보입니다. 복사해 안전한 곳에 보관하고, 브라우저(프론트엔드) 코드에 넣으면 누구나 볼 수 있으니, 서버나 서버리스 함수를 거쳐 호출하세요. 이 프로젝트에서 다른 분야를 신청해도 이 키로 호출합니다."
          : isResultLost
            ? "새로고침하거나 다시 들어온 화면에서는 이번 신청의 키 발급 결과를 다시 볼 수 없습니다. 키 값은 발급할 때만 보이므로, 키를 잃어버렸다면 마이페이지에서 재발급하세요."
            : "새 키는 발급되지 않습니다. 이메일 인증이나 승인 없이 이 프로젝트의 기존 키로 급식 API를 바로 호출할 수 있습니다."}
      </KeyNotice>
      <KeyNotice role="status">
        {copyStatus === "error"
          ? "키를 복사하지 못했습니다. 키를 직접 선택해 복사해 주세요."
          : copyStatus === "copied"
            ? "API 키를 복사했습니다."
            : ""}
      </KeyNotice>

      <SuccessActions>
        <PrimaryLink
          href={apiTestLink}
          // 키를 API 테스트로 넘기므로 복사 확인 없이 이동
          data-keeps-input=""
          onClick={(event) => {
            // 새 탭 · 새 창으로 열면 이 화면이 남으므로 키를 넘기지 않음
            if (
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey ||
              event.button !== 0
            ) {
              return;
            }
            if (apiKey) handOffApiTestKey(apiKey, apiTestLink);
          }}
        >
          API 테스트 하러가기
        </PrimaryLink>
        <SecondaryLink href="/mypage">내 신청 내역</SecondaryLink>
        <SecondaryLink href="/meal">문서로 돌아가기</SecondaryLink>
      </SuccessActions>
      {leaveModal}
    </MealSuccessPage>
  );
}
