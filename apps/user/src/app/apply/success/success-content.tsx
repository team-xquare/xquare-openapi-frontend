"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { notFound, useSearchParams } from "next/navigation";
import { consumeApplySuccessResult, readAppliedPurpose } from "./result";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import {
  apiTestHref,
  consumeApiTestKey,
  handOffApiTestKey,
  withRequiredQuery,
} from "../../api-test-content";
import {
  SuccessPage,
  SuccessTitle,
  SuccessLead,
  ApplicationDetails,
  DetailRow,
  KeyPanel,
  ApiKey,
  CopyButton,
  KeyNotice,
  SuccessActions,
  PrimaryLink,
  SecondaryLink,
  PendingStatus,
} from "./page-style";

export function ApplySuccessContent() {
  const searchParams = useSearchParams();
  const [applicationResult] = useState(() => consumeApplySuccessResult());
  const serviceName = searchParams.get("serviceName")?.trim() || "-";
  const category = searchParams.get("category");
  // 서버 렌더에는 sessionStorage가 없으므로 서버 값은 빈 문자열로 두고 브라우저에서 읽음
  const savedPurpose = useSyncExternalStore(
    () => () => {},
    () => readAppliedPurpose(serviceName, category ?? ""),
    () => "",
  );
  const purpose = savedPurpose.trim() || "-";
  // 프로젝트 첫 신청이면 서버가 새 키를 한 번만 내려 준다. 없으면 기존 키에 추가된 것
  const apiKey = applicationResult?.apiKey ?? null;
  const isFirstKey = apiKey !== null;
  // 결과는 신청 직후 한 번만 받으므로 새로고침 · 뒤로 가기로 다시 열면 없다. 이때는 키 발급 여부를 단정하지 않음
  const isResultLost = applicationResult === null;
  const appliedAt = applicationResult?.appliedAt
    ? applicationResult.appliedAt.slice(0, 16).replace("T", " ")
    : "-";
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

  if (["student", "teacher"].includes(category ?? "")) {
    const restrictedConfig = {
      student: {
        label: "학생",
        api: "학생 (GET /students, GET /students/{studentId})",
        document: "/student",
      },
      teacher: {
        label: "교직원",
        api: "교직원 (GET /teachers, GET /teachers/{teacherId})",
        document: "/teacher",
      },
    }[category as "student" | "teacher"];

    return (
      <SuccessPage>
        <header>
          <SuccessTitle>활용신청이 접수되었습니다</SuccessTitle>
          <SuccessLead>
            {restrictedConfig.label} 분야 · 제한 API · 관리자 승인 대기
          </SuccessLead>
        </header>

        <ApplicationDetails aria-label="제한 API 활용신청 결과">
          <DetailRow>
            <dt>신청 분야</dt>
            <dd>{restrictedConfig.api}</dd>
          </DetailRow>
          <DetailRow>
            <dt>프로젝트</dt>
            <dd>{serviceName}</dd>
          </DetailRow>
          <DetailRow>
            <dt>사용 목적</dt>
            <dd>{purpose}</dd>
          </DetailRow>
          <DetailRow>
            <dt>상태</dt>
            <dd>
              <PendingStatus>
                승인 대기 — 관리자가 승인하면 호출 가능
              </PendingStatus>
            </dd>
          </DetailRow>
          <DetailRow>
            <dt>신청일시</dt>
            <dd>{appliedAt}</dd>
          </DetailRow>
          <DetailRow>
            <dt>승인 결과</dt>
            <dd>
              마이페이지 · 신청한 분야에서 확인 (반려되면 사유가 함께
              표시됩니다)
            </dd>
          </DetailRow>
        </ApplicationDetails>

        <section aria-label="API 키">
          <KeyPanel>
            <ApiKey>
              {apiKey ??
                (isResultLost
                  ? "API 키는 마이페이지에서 관리할 수 있습니다."
                  : "기존 프로젝트의 API 키를 사용합니다.")}
            </ApiKey>
            {apiKey && (
              <CopyButton type="button" onClick={copyKey}>
                {copyStatus === "copied" ? "복사 완료" : "키 복사"}
              </CopyButton>
            )}
          </KeyPanel>
          <KeyNotice>
            {apiKey
              ? "프로젝트의 첫 신청이라 키가 발급되었습니다. 이 키는 지금만 전체가 표시되고, 마이페이지에서는 키 앞부분만 보입니다. 복사해 안전한 곳에 보관하고, 브라우저(프론트엔드) 코드에 넣으면 누구나 볼 수 있으니, 서버나 서버리스 함수를 거쳐 호출하세요. "
              : isResultLost
                ? "새로고침하거나 다시 들어온 화면에서는 이번 신청의 키 발급 결과를 다시 볼 수 없습니다. 키 값은 발급할 때만 보이므로, 키를 잃어버렸다면 마이페이지에서 재발급하세요. "
                : "새 키는 발급되지 않습니다. 이 프로젝트의 기존 키를 계속 사용합니다. "}
            하지만 {restrictedConfig.label} 분야는 관리자가 승인한 뒤에 호출할
            수 있습니다. 승인되기 전에 호출하면 403 API_KEY_FIELD_FORBIDDEN
            오류가 납니다. 승인되면 새 키 없이 이 프로젝트의 키로 바로 호출할 수
            있습니다.
          </KeyNotice>
          <KeyNotice role="status">
            {copyStatus === "error"
              ? "키를 복사하지 못했습니다. 키를 직접 선택해 복사해 주세요."
              : copyStatus === "copied"
                ? "API 키를 복사했습니다."
                : ""}
          </KeyNotice>
        </section>

        <SuccessActions>
          <PrimaryLink href="/mypage">내 신청 내역</PrimaryLink>
          <SecondaryLink href={restrictedConfig.document}>
            문서로 돌아가기
          </SecondaryLink>
        </SuccessActions>
        {leaveModal}
      </SuccessPage>
    );
  }

  if (
    category === "supervisor" ||
    category === "schedule" ||
    category === "club"
  ) {
    const isSupervisor = category === "supervisor";
    const isClub = category === "club";
    const label = isSupervisor ? "자습감독" : isClub ? "동아리" : "일정";
    const apiLabel = isSupervisor
      ? "자습감독 (GET /study-supervisors, GET /study-supervisors/day)"
      : isClub
        ? "동아리 (GET /clubs, GET /clubs/{clubId})"
        : "일정 (GET /schedules, GET /schedules/{scheduleId})";
    // 이번에 승인된 분야만 표시 (프로젝트의 다른 승인 분야는 서버 연동 후)
    const availableAreas = label;
    const apiTestLink = apiTestHref(
      "GET",
      withRequiredQuery(
        isSupervisor ? "/study-supervisors" : isClub ? "/clubs" : "/schedules",
      ),
    );
    const lead = `${label} 분야 · 교내 · 자동 승인${isResultLost ? "" : isFirstKey ? " · 프로젝트 첫 신청 · API 키 발급" : " · 기존 키에 추가"}`;

    return (
      <SuccessPage>
        <header>
          <SuccessTitle>활용신청이 접수되었습니다</SuccessTitle>
          <SuccessLead>{lead}</SuccessLead>
        </header>

        <ApplicationDetails aria-label="활용신청 결과">
          <DetailRow>
            <dt>신청 분야</dt>
            <dd>{apiLabel}</dd>
          </DetailRow>
          <DetailRow>
            <dt>프로젝트</dt>
            <dd>{serviceName}</dd>
          </DetailRow>
          <DetailRow>
            <dt>사용 가능 분야</dt>
            <dd>{availableAreas}</dd>
          </DetailRow>
          <DetailRow>
            <dt>상태</dt>
            <dd>
              <strong>승인 완료 — 바로 호출 가능</strong>
            </dd>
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
                : isFirstKey
                  ? "발급일부터 60일"
                  : "키 만료일 그대로"}
            </dd>
          </DetailRow>
        </ApplicationDetails>

        <section aria-label="발급된 API 키">
          <KeyPanel>
            <ApiKey>
              {apiKey ??
                (isResultLost
                  ? "API 키는 마이페이지에서 관리할 수 있습니다."
                  : "기존 프로젝트의 API 키를 사용합니다.")}
            </ApiKey>
            {apiKey && (
              <CopyButton type="button" onClick={copyKey}>
                {copyStatus === "copied" ? "복사 완료" : "키 복사"}
              </CopyButton>
            )}
          </KeyPanel>
          <KeyNotice>
            {apiKey
              ? "이 키는 지금만 전체가 표시되고, 마이페이지에서는 키 앞부분만 보입니다. 복사해 안전한 곳에 보관하고, 브라우저(프론트엔드) 코드에 넣으면 누구나 볼 수 있으니, 서버나 서버리스 함수를 거쳐 호출하세요. 이 프로젝트에서 다른 분야를 신청해도 이 키로 호출합니다."
              : isResultLost
                ? "새로고침하거나 다시 들어온 화면에서는 이번 신청의 키 발급 결과를 다시 볼 수 없습니다. 키 값은 발급할 때만 보이므로, 키를 잃어버렸다면 마이페이지에서 재발급하세요."
                : `새 키는 발급되지 않습니다. 이 프로젝트의 키로 ${label} API를 바로 호출할 수 있습니다. 키를 잃어버렸다면 마이페이지에서 재발급하세요.`}
          </KeyNotice>
          <KeyNotice role="status">
            {copyStatus === "error"
              ? "키를 복사하지 못했습니다. 키를 직접 선택해 복사해 주세요."
              : copyStatus === "copied"
                ? "API 키를 복사했습니다."
                : ""}
          </KeyNotice>
        </section>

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
          <SecondaryLink
            href={isSupervisor ? "/supervisor" : isClub ? "/club" : "/schedule"}
          >
            문서로 돌아가기
          </SecondaryLink>
        </SuccessActions>
        {leaveModal}
      </SuccessPage>
    );
  }

  // 신청 결과 화면이 없는 분야 주소(category 없음 · 오타)는 다른 분야 결과를 지어내지 않고 404
  notFound();
}
