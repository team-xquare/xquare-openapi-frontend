"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { isAbortError, isNotFoundError } from "@/lib/api-error";
import {
  ACCESS_LEVEL_LABELS,
  USAGE_FIELD_LABELS,
  fetchUsageLog,
  usageLogErrorMessage,
  type UsageLogDetail,
} from "../usage-log-content";
import { RoutePath, SearchButton, Status } from "../page-style";
import {
  ActionBar,
  BackLink,
  DetailCard,
  DetailPage,
  DetailRow,
  EmptyValue,
  InlineLink,
  PageDescription,
  PageHead,
  PageTitle,
} from "./page-style";

// 서버가 주지 않거나 값이 없는 항목
const EMPTY_VALUE = <EmptyValue>—</EmptyValue>;

// 값이 있으면 그대로, null이면 "—"
const orEmpty = (value: string | null) => value ?? EMPTY_VALUE;

type State =
  | { id: string; kind: "loaded"; log: UsageLogDetail }
  | { id: string; kind: "notFound" }
  | { id: string; kind: "error"; message: string };

export function UsageLogDetailContent({ id }: { id: string }) {
  // 숫자가 아닌 id는 서버에 묻지 않고 없는 기록으로 봄
  const validId = /^\d+$/.test(id);
  const router = useRouter();
  // 어느 id의 결과인지 함께 둠. id가 바뀌면 새로 받을 때까지 불러오는 중
  const [state, setState] = useState<State | null>(null);
  // 바뀌면 다시 불러옴 (다시 시도)
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    if (!validId) return;
    const request = new AbortController();
    fetchUsageLog(id, request.signal)
      .then((log) => setState({ id, kind: "loaded", log }))
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setState(
          isNotFoundError(error)
            ? { id, kind: "notFound" }
            : {
                id,
                kind: "error",
                message: usageLogErrorMessage(
                  error,
                  "사용 기록을 불러오지 못했습니다.",
                ),
              },
        );
      });
    return () => request.abort();
  }, [router, id, validId, reloadKey]);

  const current: State | null = !validId
    ? { id, kind: "notFound" }
    : state?.id === id
      ? state
      : null;

  if (!current || current.kind !== "loaded") {
    return (
      <DetailPage>
        <PageHead>
          <PageTitle>사용 기록 상세</PageTitle>
          <PageDescription role={current ? "alert" : "status"}>
            {!current
              ? "사용 기록을 불러오는 중입니다."
              : current.kind === "notFound"
                ? "사용 기록을 찾을 수 없습니다."
                : current.message}
          </PageDescription>
        </PageHead>
        <ActionBar>
          <BackLink href="/usage-log">목록으로</BackLink>
          {current?.kind === "error" && (
            <SearchButton
              type="button"
              onClick={() => {
                setState(null);
                setReloadKey((key) => key + 1);
              }}
            >
              다시 시도
            </SearchButton>
          )}
        </ActionBar>
      </DetailPage>
    );
  }

  const { log } = current;
  const applicant = log.applicantName
    ? log.applicantUsername
      ? `${log.applicantName} (${log.applicantUsername})`
      : log.applicantName
    : (log.applicantUsername ?? (log.userId ? `#${log.userId}` : null));

  return (
    <DetailPage>
      <PageHead>
        <PageTitle>사용 기록 상세</PageTitle>
        <PageDescription>
          {log.method} {log.route} · {log.calledAt}
        </PageDescription>
      </PageHead>

      <DetailCard aria-label="사용 기록 상세 정보">
        <DetailRow>
          <dt>시각</dt>
          <dd>{log.calledAt}</dd>
        </DetailRow>
        <DetailRow>
          <dt>API</dt>
          <dd>
            {log.method} <RoutePath>{log.route}</RoutePath>
          </dd>
        </DetailRow>
        <DetailRow>
          <dt>분야 · 단계</dt>
          <dd>
            {log.field || log.accessLevel
              ? [
                  log.field && (USAGE_FIELD_LABELS[log.field] ?? log.field),
                  log.accessLevel &&
                    (ACCESS_LEVEL_LABELS[log.accessLevel] ?? log.accessLevel),
                ]
                  .filter(Boolean)
                  .join(" · ")
              : EMPTY_VALUE}
          </dd>
        </DetailRow>
        <DetailRow>
          <dt>응답 코드</dt>
          <dd>
            <Status ok={log.status < 400}>{log.status}</Status>
          </dd>
        </DetailRow>
        <DetailRow>
          <dt>오류 코드</dt>
          <dd>{orEmpty(log.errorCode)}</dd>
        </DetailRow>
        <DetailRow>
          <dt>응답 시간</dt>
          <dd>{log.durationMs}ms</dd>
        </DetailRow>
        <DetailRow>
          <dt>프로젝트</dt>
          <dd>
            {orEmpty(
              log.projectName ?? (log.projectId ? `#${log.projectId}` : null),
            )}
          </dd>
        </DetailRow>
        <DetailRow>
          <dt>API 키</dt>
          <dd>{log.keyPrefix ? `${log.keyPrefix}•••` : EMPTY_VALUE}</dd>
        </DetailRow>
        <DetailRow>
          <dt>신청자</dt>
          <dd>{orEmpty(applicant)}</dd>
        </DetailRow>
        <DetailRow>
          {/* 이 프로젝트가 이 분야에 낸 활용신청. 분야가 없는 호출이나 신청이 없으면 비어 있음 */}
          <dt>활용신청</dt>
          <dd>
            {log.applicationId ? (
              <InlineLink href={`/apply/${log.applicationId}`}>
                활용신청 #{log.applicationId} 보기
              </InlineLink>
            ) : (
              EMPTY_VALUE
            )}
          </dd>
        </DetailRow>
      </DetailCard>

      <ActionBar>
        <BackLink href="/usage-log">목록으로</BackLink>
      </ActionBar>
    </DetailPage>
  );
}
