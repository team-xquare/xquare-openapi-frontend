"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { errorMessage, isAbortError, isNotFoundError } from "@/lib/api-error";
import { Tag } from "@/components/tag";
import {
  fieldLabel,
  REJECT_REASON_MAX_LENGTH,
  STATUS_LABELS,
  STATUS_TONES,
  TIER_TONES,
  approveApplication,
  fetchApplication,
  fetchPendingApplications,
  isAlreadyDecidedError,
  isAutoApprovedError,
  isNotRevertibleError,
  PENDING_CHANGED_EVENT,
  rejectApplication,
  revertApplication,
  type ApplicationDetail,
} from "../apply-content";
import { DecideApplicationModal } from "./decide-application-modal";
import {
  ActionBar,
  ActionGroup,
  ActionMessage,
  ApproveButton,
  BackLink,
  DetailCard,
  DetailPage,
  DetailRow,
  LoadButton,
  LoadStatus,
  NextLink,
  NextNote,
  PageDescription,
  PageHead,
  PageTitle,
  ReasonHelp,
  ReasonTextarea,
  RejectButton,
  RevertButton,
} from "./page-style";

// 단계 태그 뒤에 붙이는 설명
const ACCESS_TEXT = {
  공개: "이메일 인증 · 승인 없이 신청하면 바로 사용",
  교내: "이메일 인증 후 자동 승인",
  제한: "개인정보가 들어 있어 관리자가 승인해야 사용",
} as const;

type Action = "approve" | "reject" | "revert";

const FAILED_TEXT: Record<Action, string> = {
  approve: "승인하지 못했습니다. 잠시 후 다시 시도해주세요.",
  reject: "반려하지 못했습니다. 잠시 후 다시 시도해주세요.",
  revert: "되돌리지 못했습니다. 잠시 후 다시 시도해주세요.",
};

// 공개 · 교내는 신청하면 바로 승인되므로 처리 시각 대신 이 문구를 보여 줌
const AUTO_APPROVED_TEXT = {
  공개: " (공개 · 바로 승인)",
  교내: " (교내 · 자동 승인)",
} as const;

// 공개 · 교내인데 대기로 남은 신청에는 ACCESS_TEXT 대신 보여 줌
const STUCK_PENDING_TEXT =
  "자동 승인되지 않아 대기 중입니다. 직접 승인하거나 반려할 수 있습니다.";

export function ApplicationDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const [application, setApplication] = useState<ApplicationDetail | null>(
    null,
  );
  const [loadError, setLoadError] = useState<{
    id: string;
    message: string;
    notFound: boolean;
  } | null>(null);
  // 바뀌면 다시 불러옴 (다시 시도)
  const [reloadKey, setReloadKey] = useState(0);
  const [reason, setReason] = useState("");
  // 승인 · 반려 · 되돌리기 요청 중이면 어느 쪽인지
  const [deciding, setDeciding] = useState<Action | null>(null);
  // 승인 · 반려 결과 안내. 실패면 isError
  const [actionMessage, setActionMessage] = useState<{
    id: string;
    text: string;
    isError: boolean;
  } | null>(null);
  // 반려를 눌렀는데 사유가 비어 있으면 입력칸에 오류 표시
  const [reasonMissing, setReasonMissing] = useState(false);
  // 승인 · 반려 · 되돌리기 전 확인 모달
  const [confirming, setConfirming] = useState<Action | null>(null);
  // 처리한 뒤 이어서 볼 승인 대기 신청. fromId에서 처리했을 때의 결과이고, 없으면 nextId가 null
  const [next, setNext] = useState<{
    fromId: string;
    nextId: string | null;
  } | null>(null);
  // 진행 중인 상세 조회. 승인 · 반려를 시작하면 취소해 늦게 온 조회 응답이 결과를 덮어쓰지 않게 함
  const loadRequest = useRef<AbortController | null>(null);

  // 다른 화면에서 돌아와 다시 보일 때도 effect가 다시 돌아 최신 내용을 받음
  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    const request = new AbortController();
    loadRequest.current = request;
    fetchApplication(id, request.signal)
      .then((loaded) => {
        setApplication(loaded);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setLoadError({
          id,
          message: errorMessage(error, "활용신청을 불러오지 못했습니다."),
          notFound: isNotFoundError(error),
        });
      });
    return () => request.abort();
  }, [id, router, reloadKey]);

  // 다른 id의 내용이 잠깐 보이지 않도록 id가 같을 때만 보여 줌
  const shown = application?.id === id ? application : null;
  const errorHere = loadError?.id === id ? loadError : null;

  if (!shown || errorHere) {
    return (
      <DetailPage>
        <PageHead>
          <PageTitle>활용신청 상세</PageTitle>
        </PageHead>
        {errorHere ? (
          <LoadStatus role="alert">
            <p>{errorHere.message}</p>
            <ActionGroup>
              <BackLink href="/apply">목록으로</BackLink>
              {/* 없는 신청(404)은 다시 불러와도 같으므로 목록으로만 보냄 */}
              {!errorHere.notFound && (
                <LoadButton
                  type="button"
                  onClick={() => {
                    setLoadError(null);
                    setReloadKey((key) => key + 1);
                  }}
                >
                  다시 시도
                </LoadButton>
              )}
            </ActionGroup>
          </LoadStatus>
        ) : (
          <LoadStatus role="status">
            <p>활용신청을 불러오는 중입니다.</p>
          </LoadStatus>
        )}
      </DetailPage>
    );
  }

  const { applicant, tier } = shown;
  // 공개 · 교내는 자동 승인되지만, 대기로 남으면 단계와 상관없이 여기서 처리
  const isPending = shown.status === "PENDING";
  // 관리자가 승인 · 반려한 제한 신청은 승인 대기로 되돌릴 수 있음
  const isDecided = tier === "제한" && shown.status !== "PENDING";
  // 공개 · 교내라도 관리자가 직접 처리했으면 자동 승인 문구를 쓰지 않음
  const isManual = tier !== "제한" && shown.decidedBy != null;
  const messageHere = actionMessage?.id === id ? actionMessage : null;
  const nextHere = next?.fromId === id ? next : null;

  const decide = async (action: Action) => {
    const trimmed = reason.trim();
    if (action === "reject" && !trimmed) {
      setReasonMissing(true);
      document.getElementById("reject-reason")?.focus();
      return;
    }
    loadRequest.current?.abort();
    setDeciding(action);
    setActionMessage(null);
    // 이전 처리에서 찾은 다음 신청은 이번 처리 결과와 맞지 않을 수 있어 지움
    setNext(null);
    try {
      const updated =
        action === "approve"
          ? await approveApplication(id)
          : action === "reject"
            ? await rejectApplication(id, trimmed)
            : await revertApplication(id);
      setApplication(updated);
      setReason("");
      window.dispatchEvent(new Event(PENDING_CHANGED_EVENT));
      if (action === "revert") {
        // 되돌린 신청은 다시 이 화면에서 처리하므로 다음 신청은 찾지 않음
        setActionMessage({
          id,
          text: "승인 대기로 되돌렸습니다. 다시 승인하거나 반려할 수 있습니다.",
          isError: false,
        });
        // 누른 되돌리기 버튼이 사라지므로, 다시 나타난 반려 사유 입력칸으로 포커스를 옮김
        requestAnimationFrame(() =>
          document.getElementById("reject-reason")?.focus(),
        );
        return;
      }
      // 목록으로 돌아가지 않고 이어서 처리하도록 가장 오래 기다린 대기 신청을 찾음.
      // 찾지 못하면 목록으로 돌아가면 되므로 따로 알리지 않음
      fetchPendingApplications()
        .then(({ oldest }) =>
          setNext({
            fromId: id,
            nextId: oldest && oldest.id !== id ? oldest.id : null,
          }),
        )
        .catch(() => {});
      setActionMessage({
        id,
        text: action === "approve" ? "승인했습니다." : "반려했습니다.",
        isError: false,
      });
    } catch (error: unknown) {
      if (action === "revert" && isNotRevertibleError(error)) {
        // 다른 관리자가 먼저 되돌렸거나 자동 승인된 신청이면 바뀐 상태를 다시 불러와 보여 줌
        setActionMessage({
          id,
          text: isAutoApprovedError(error)
            ? "자동 승인된 신청은 되돌릴 수 없습니다."
            : "이미 승인 대기로 돌아간 신청입니다. 바뀐 상태를 다시 불러왔습니다.",
          isError: true,
        });
        setReloadKey((key) => key + 1);
        window.dispatchEvent(new Event(PENDING_CHANGED_EVENT));
      } else if (isAlreadyDecidedError(error)) {
        // 다른 관리자가 먼저 처리했으면 바뀐 상태를 다시 불러와 보여 줌
        setActionMessage({
          id,
          text: "이미 승인 또는 반려된 신청입니다. 바뀐 상태를 다시 불러왔습니다.",
          isError: true,
        });
        setReloadKey((key) => key + 1);
        window.dispatchEvent(new Event(PENDING_CHANGED_EVENT));
      } else {
        setActionMessage({
          id,
          text: errorMessage(error, FAILED_TEXT[action]),
          isError: true,
        });
      }
    } finally {
      setDeciding(null);
    }
  };

  return (
    <DetailPage>
      <PageHead>
        <PageTitle>활용신청 상세</PageTitle>
        <PageDescription>
          {shown.projectName} · {fieldLabel(shown.field)} 분야 · {tier} API
        </PageDescription>
      </PageHead>

      <DetailCard aria-label="활용신청 상세 정보">
        <DetailRow>
          <dt>신청자</dt>
          <dd>
            {applicant ? `${applicant.name} · ${applicant.username}` : "알 수 없음"}
          </dd>
        </DetailRow>
        <DetailRow>
          <dt>학번</dt>
          <dd>{applicant?.studentNumber ?? "—"}</dd>
        </DetailRow>
        <DetailRow>
          <dt>이메일</dt>
          <dd>{applicant?.email ?? "—"}</dd>
        </DetailRow>
        <DetailRow>
          <dt>프로젝트</dt>
          <dd>{shown.projectName}</dd>
        </DetailRow>
        <DetailRow>
          <dt>분야</dt>
          <dd>{fieldLabel(shown.field)}</dd>
        </DetailRow>
        <DetailRow>
          <dt>단계</dt>
          <dd>
            <Tag $tone={TIER_TONES[tier]}>{tier}</Tag>{" "}
            {isPending && tier !== "제한"
              ? STUCK_PENDING_TEXT
              : isManual
                ? "관리자가 직접 처리했습니다."
                : ACCESS_TEXT[tier]}
          </dd>
        </DetailRow>
        <DetailRow>
          <dt>상태</dt>
          <dd>
            <Tag $tone={STATUS_TONES[shown.status]}>
              {STATUS_LABELS[shown.status]}
            </Tag>
            {shown.status === "APPROVED" && tier !== "제한" && !isManual
              ? AUTO_APPROVED_TEXT[tier]
              : shown.decidedAt && ` (${shown.decidedAt} 처리)`}
          </dd>
        </DetailRow>
        {shown.status === "REJECTED" && (
          <DetailRow>
            <dt>반려 사유</dt>
            <dd>{shown.rejectReason || "—"}</dd>
          </DetailRow>
        )}
        <DetailRow>
          <dt>{tier === "제한" ? "사용 목적" : "사용 내용"}</dt>
          <dd>{shown.purpose}</dd>
        </DetailRow>
        {shown.serviceUrl && (
          <DetailRow>
            <dt>서비스 URL</dt>
            <dd>{shown.serviceUrl}</dd>
          </DetailRow>
        )}
        <DetailRow>
          <dt>신청일시</dt>
          <dd>{shown.appliedAt}</dd>
        </DetailRow>
        <DetailRow>
          <dt>프로젝트 분야</dt>
          <dd>
            {shown.projectFields.length > 0
              ? shown.projectFields
                  .map(
                    (item) =>
                      `${fieldLabel(item.field)} (${STATUS_LABELS[item.status]})`,
                  )
                  .join(" · ")
              : "—"}
          </dd>
        </DetailRow>
        <DetailRow>
          <dt>API 키</dt>
          <dd>
            {shown.keyIssued
              ? "발급됨"
              : "아직 발급 전 (프로젝트에서 처음 분야를 신청할 때 발급)"}
          </dd>
        </DetailRow>
        {isPending && (
          <DetailRow>
            <dt>
              <label htmlFor="reject-reason">반려 사유</label>
            </dt>
            <dd>
              <ReasonTextarea
                id="reject-reason"
                aria-describedby="reject-reason-help"
                aria-invalid={reasonMissing || undefined}
                maxLength={REJECT_REASON_MAX_LENGTH}
                value={reason}
                disabled={deciding !== null}
                placeholder="반려할 때 신청자에게 보여 줄 사유를 적어 주세요. (예: 사용 목적을 더 자세히 적어 주세요)"
                onChange={(event) => {
                  setReason(event.target.value);
                  if (event.target.value.trim()) setReasonMissing(false);
                }}
              />
              <ReasonHelp id="reject-reason-help" $isError={reasonMissing}>
                {reasonMissing
                  ? "반려 사유를 입력해주세요."
                  : "반려 사유를 입력해야 반려할 수 있습니다"}{" "}
                ({reason.length}/{REJECT_REASON_MAX_LENGTH})
              </ReasonHelp>
            </dd>
          </DetailRow>
        )}
      </DetailCard>

      <ActionBar>
        <BackLink href="/apply">목록으로</BackLink>
        {/* 되돌리기는 제한 단계만. 다음 대기 신청은 직접 처리한 공개 · 교내 신청에서도 보여 줌 */}
        {!isPending && (isDecided || nextHere) && (
          <ActionGroup>
            {isDecided && (
              <RevertButton
                type="button"
                disabled={deciding !== null}
                onClick={() => setConfirming("revert")}
              >
                {deciding === "revert" ? "되돌리는 중…" : "결정 되돌리기"}
              </RevertButton>
            )}
            {nextHere &&
              (nextHere.nextId ? (
                <NextLink href={`/apply/${nextHere.nextId}`}>
                  다음 대기 신청
                </NextLink>
              ) : (
                <NextNote>남은 승인 대기 신청이 없습니다.</NextNote>
              ))}
          </ActionGroup>
        )}
        {isPending && (
          <ActionGroup>
            <RejectButton
              type="button"
              disabled={deciding !== null}
              onClick={() => {
                // 사유가 비었으면 확인 창 없이 입력칸에서 바로 알림
                if (!reason.trim()) {
                  setReasonMissing(true);
                  document.getElementById("reject-reason")?.focus();
                  return;
                }
                setConfirming("reject");
              }}
            >
              {deciding === "reject" ? "반려 중…" : "반려"}
            </RejectButton>
            <ApproveButton
              type="button"
              disabled={deciding !== null}
              onClick={() => setConfirming("approve")}
            >
              {deciding === "approve" ? "승인 중…" : "승인"}
            </ApproveButton>
          </ActionGroup>
        )}
      </ActionBar>
      {confirming && (
        <DecideApplicationModal
          action={confirming}
          status={shown.status}
          projectName={shown.projectName}
          fieldName={fieldLabel(shown.field)}
          tier={tier}
          purpose={shown.purpose}
          reason={reason.trim()}
          onClose={() => setConfirming(null)}
          onConfirm={() => decide(confirming)}
        />
      )}
      {/* 승인 · 반려 결과는 화면 아래에 글로도 보여 주고 스크린 리더에도 읽힘 */}
      <ActionMessage
        role={messageHere?.isError ? "alert" : "status"}
        $isError={messageHere?.isError ?? false}
      >
        {messageHere?.text ?? ""}
      </ActionMessage>
    </DetailPage>
  );
}
