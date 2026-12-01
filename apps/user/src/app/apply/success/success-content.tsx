"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { consumeApplySuccessResult } from "./result";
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
  HistoryButton,
  PendingStatus,
} from "./page-style";

export function ApplySuccessContent() {
  const searchParams = useSearchParams();
  const [applicationResult] = useState(() => consumeApplySuccessResult());
  const serviceName = searchParams.get("serviceName")?.trim() || "team-xquare";
  const category = searchParams.get("category");
  const purpose = searchParams.get("purpose")?.trim() || "-";
  const hasApiKey = searchParams.get("hasApiKey") === "true";
  const apiKey = applicationResult?.apiKey ?? null;
  const appliedAt = applicationResult?.appliedAt
    ? applicationResult.appliedAt.slice(0, 16).replace("T", " ")
    : "-";
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );

  const copyKey = async () => {
    if (!apiKey) return;
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  if (["student", "teacher", "club"].includes(category ?? "")) {
    const restrictedConfig = {
      student: {
        label: "학생",
        api: "학생 (GET /students, GET /students/{studentId})",
        document: "/student",
      },
      teacher: {
        label: "교직원",
        api: "교직원 조회 API",
        document: "/teacher",
      },
      club: {
        label: "동아리",
        api: "동아리 (GET /clubs, GET /clubs/{clubId})",
        document: "/club",
      },
    }[category as "student" | "teacher" | "club"];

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
              {apiKey ?? "기존 프로젝트의 API 키를 사용합니다."}
            </ApiKey>
            {apiKey && (
              <CopyButton type="button" onClick={copyKey}>
                {copyStatus === "copied" ? "복사 완료" : "키 복사"}
              </CopyButton>
            )}
          </KeyPanel>
          <KeyNotice>
            {apiKey
              ? "프로젝트의 첫 신청이라 키가 발급되었습니다. 이 키는 지금만 전체가 표시됩니다. 복사해 안전한 곳에 보관하고, 서버에서만 쓰세요(프론트엔드 코드에 넣지 마세요). "
              : "새 키는 발급되지 않습니다. 이 프로젝트의 기존 키를 계속 사용합니다. "}
            하지만 {restrictedConfig.label} 분야는 관리자가 승인한 뒤에 호출할
            수 있습니다. 승인되기 전에 호출하면 403 API_KEY_FIELD_FORBIDDEN
            오류가 납니다. 승인되면 새 키 없이 이 프로젝트의 키로 바로 호출할 수
            있습니다.
          </KeyNotice>
        </section>

        <SuccessActions>
          <PrimaryLink href="/mypage">내 신청 내역</PrimaryLink>
          <SecondaryLink href={restrictedConfig.document}>
            문서로 돌아가기
          </SecondaryLink>
        </SuccessActions>
      </SuccessPage>
    );
  }

  if (category === "supervisor" || category === "schedule") {
    const isSupervisor = category === "supervisor";
    const apiLabel = isSupervisor
      ? "자습감독 (GET /study-supervisors, GET /study-supervisors/day)"
      : "일정 (학교 통합 일정 조회)";
    const availableAreas = isSupervisor ? "자습감독" : "자습감독, 일정";
    const lead = `${isSupervisor ? "자습감독" : "일정"} 분야 · 교내 · 자동 승인 · ${hasApiKey ? "기존 키에 추가" : "프로젝트 첫 신청 · API 키 발급"}`;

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
              2026-12-20 ({hasApiKey ? "키 만료일 그대로" : "발급일부터 60일"})
            </dd>
          </DetailRow>
        </ApplicationDetails>

        <section aria-label="발급된 API 키">
          <KeyPanel>
            <ApiKey>
              {apiKey ?? "기존 프로젝트의 API 키를 사용합니다."}
            </ApiKey>
            {apiKey && (
              <CopyButton type="button" onClick={copyKey}>
                {copyStatus === "copied" ? "복사 완료" : "키 복사"}
              </CopyButton>
            )}
          </KeyPanel>
          <KeyNotice>
            {apiKey
              ? "이 키는 지금만 전체가 표시됩니다. 복사해 안전한 곳에 보관하고, 서버에서만 쓰세요(프론트엔드 코드에 넣지 마세요). 이 프로젝트에서 다른 분야를 신청해도 이 키로 호출합니다."
              : `새 키는 발급되지 않습니다. 이 프로젝트의 키로 ${isSupervisor ? "자습감독" : "일정"} API를 바로 호출할 수 있습니다. 키를 잃어버렸다면 마이페이지에서 재발급하세요.`}
          </KeyNotice>
        </section>

        <SuccessActions>
          <PrimaryLink href="/api-test">API 테스트 하러가기</PrimaryLink>
          <HistoryButton
            type="button"
            disabled
            title="신청 내역 페이지 준비 중"
          >
            내 신청 내역
          </HistoryButton>
          <SecondaryLink href={isSupervisor ? "/supervisor" : "/schedule"}>
            문서로 돌아가기
          </SecondaryLink>
        </SuccessActions>
      </SuccessPage>
    );
  }

  return (
    <SuccessPage>
      <header>
        <SuccessTitle>활용신청이 접수되었습니다</SuccessTitle>
        <SuccessLead>학생 정보 조회 API · 개발계정 · 자동승인 완료</SuccessLead>
      </header>

      <ApplicationDetails aria-label="활용신청 결과">
        <DetailRow>
          <dt>신청 API</dt>
          <dd>학생 정보 조회 (GET /students)</dd>
        </DetailRow>
        <DetailRow>
          <dt>서비스명</dt>
          <dd>{serviceName}</dd>
        </DetailRow>
        <DetailRow>
          <dt>계정 유형</dt>
          <dd>개발계정 · 일 10,000회</dd>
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
      </ApplicationDetails>

      <section aria-label="발급된 API 키">
        <KeyPanel>
          <ApiKey>{apiKey ?? "기존 프로젝트의 API 키를 사용합니다."}</ApiKey>
          {apiKey && (
            <CopyButton type="button" onClick={copyKey}>
              {copyStatus === "copied" ? "복사 완료" : "키 복사"}
            </CopyButton>
          )}
        </KeyPanel>
        <KeyNotice>
          {apiKey
            ? "이 키는 지금만 전체가 표시됩니다. 복사 후 안전한 곳에 보관해 주세요. 분실 시 재발급이 필요합니다."
            : "새 키는 발급되지 않았습니다. 기존 프로젝트의 키를 사용합니다."}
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
        <PrimaryLink href="/api-test">API 테스트 하러가기</PrimaryLink>
        <HistoryButton type="button" disabled title="신청 내역 페이지 준비 중">
          내 신청 내역
        </HistoryButton>
        <SecondaryLink href="/student">문서로 돌아가기</SecondaryLink>
      </SuccessActions>
    </SuccessPage>
  );
}
