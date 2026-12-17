"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { ApiError } from "@xquare/api";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import { Modal } from "../../../components/modal";
import { failureMessage } from "../../error-content";
import { EmailVerificationModal } from "../email-verification-modal";
import { ResendButton } from "../email-verification-modal-style";
import {
  ApplyContainer,
  ApplyForm,
  Field,
  FieldGrid,
  FieldHint,
  FieldLabel,
  FixedFieldValue,
  FormCard,
  RejectNotice,
  RejectNoticeReason,
  RejectNoticeTitle,
} from "../page-style";
import {
  ApplyFormFooter,
  ApplyIntro,
  PurposeField,
  ServiceUrlField,
  applyBlockedReason,
  serviceUrlError,
} from "../apply-form-parts";
import { ProjectSelector } from "../project-selector";
import { applyFormPath } from "../category-switcher";
import { useApplyLoginGate } from "../login-gate";
import {
  applyProjectFields,
  fetchProjectDetail,
} from "../../mypage/project-api";
import { setApplyDraftSource } from "@/lib/apply-draft";
import { useInitialPurpose } from "../use-initial-purpose";
import { saveAppliedPurpose, setApplySuccessResult } from "../success/result";
import { useMyInfo } from "../../mypage/my-info";
import {
  CATEGORY_CONFIG,
  CATEGORY_FIELDS,
  type ApplyCategory,
} from "./apply-categories";

/*
 * 제한 분야 "다시 신청" 진입 계약 (마이페이지 [다시 신청] 링크가 이 형식으로 연결)
 *   /apply/{category}?reapply=true&project={프로젝트}&projectId={id}&serviceUrl={URL}&rejectedAt={반려 일시}
 * reapply=true 이고 project가 있을 때만 다시 신청 모드 (제한 분야 한정).
 * 프로젝트 · 서비스 URL은 고정된다. 이전 사용 목적과 반려 사유는 주소에 싣지 않고
 * GET /projects/{projectId}에서 다시 받아 목적은 입력칸에 채우고 반려 사유는 안내 박스에 보인다.
 * useSearchParams를 쓰므로 page.tsx의 Suspense 안에서 그림.
 */
export function CategoryApplyForm({ category }: { category: ApplyCategory }) {
  const searchParams = useSearchParams();
  const initialPurpose = useInitialPurpose();
  // 로그아웃 상태면 로그인 화면으로 바로 보내지 않고 로그인 안내 모달을 띄움
  const myInfo = useMyInfo({ redirectToLogin: false });
  const config = CATEGORY_CONFIG[category];
  const queryProject = searchParams.get("project")?.trim() ?? "";
  const queryProjectId = Number(searchParams.get("projectId") || Number.NaN);
  const isReapply =
    config.restricted &&
    searchParams.get("reapply") === "true" &&
    !!queryProject;
  // API가 반려 일시를 주지 않아 "-" 같은 값이 올 수 있으니 날짜로 읽히는 값만 쓴다
  const rawRejectedAt = isReapply
    ? (searchParams.get("rejectedAt")?.trim() ?? "")
    : "";
  const rejectedAt = Number.isNaN(Date.parse(rawRejectedAt))
    ? ""
    : rawRejectedAt;
  // 반려 사유는 주소가 아니라 프로젝트 상세에서 받아 옴
  const [rejectReason, setRejectReason] = useState("");
  const [project, setProject] = useState(queryProject);
  const [projectId, setProjectId] = useState<number | undefined>(
    Number.isInteger(queryProjectId) && queryProjectId > 0
      ? queryProjectId
      : undefined,
  );
  const [purpose, setPurpose] = useState(initialPurpose);
  // 떠날 때 물을지 견줄 처음 사용 목적. 다시 신청에서 서버의 이전 목적으로 채우면 그 값
  const [startPurpose, setStartPurpose] = useState(initialPurpose);
  const [isReapplyLoadFailed, setIsReapplyLoadFailed] = useState(false);
  const [serviceUrl, setServiceUrl] = useState(
    searchParams.get("serviceUrl") ?? "",
  );
  const [urlError, setUrlError] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isVerificationOpen, setIsVerificationOpen] = useState(false);
  const [submitError, setSubmitError] = useState("");
  // 로그인 뒤에는 지금 주소(다시 신청 쿼리 포함)에 입력값을 담아 이 신청서로 돌아옴
  const values = { project, projectId, purpose, serviceUrl };
  const { openLoginModal, loginModal } = useApplyLoginGate(() =>
    applyFormPath(category, values, window.location.search),
    purpose,
  );
  // 세션이 끝나 로그인 화면으로 가기 전에 쓰던 사용 목적을 임시 저장하는 데 씀
  useEffect(() => {
    setApplyDraftSource(() => purpose);
    return () => setApplyDraftSource(null);
  }, [purpose]);

  // 다시 신청이면 서버의 프로젝트 정보에서 이전 사용 목적과 반려 사유를 받아 옴 (새로고침해도 같음)
  const reapplyProjectId = isReapply ? projectId : undefined;
  useEffect(() => {
    if (reapplyProjectId === undefined) return;
    const request = new AbortController();
    fetchProjectDetail(reapplyProjectId, request.signal)
      .then((detail) => {
        const field = detail.fields.find(
          (item) => item.field === CATEGORY_FIELDS[category],
        );
        setRejectReason(field?.rejectReason?.trim().slice(0, 300) ?? "");
        // 사용자가 이미 적기 시작했으면 덮어쓰지 않음
        const previousPurpose = field?.purpose?.slice(0, 200) ?? "";
        if (previousPurpose) {
          setPurpose((current) => current || previousPurpose);
          setStartPurpose((current) => current || previousPurpose);
        }
      })
      .catch((error: unknown) => {
        // 로그아웃 상태(401)면 로그인 안내 모달이 따로 뜨므로 사유 문구는 숨김
        if (request.signal.aborted) return;
        if (error instanceof ApiError && error.status === 401) return;
        setIsReapplyLoadFailed(true);
      });
    return () => request.abort();
  }, [reapplyProjectId, category]);

  // 사용 목적을 처음 채운 값과 다르게 적었을 때만 떠날 때 물음
  const { leaveModal, leave } = useLeaveGuard(
    purpose.trim() !== startPurpose.trim(),
    "/",
  );

  // 다시 신청은 프로젝트가 고정이라 프로젝트 선택 안내는 하지 않음
  const blockedReason = applyBlockedReason(
    isReapply || (project.trim().length > 0 && projectId !== undefined),
    purpose.trim().length > 0,
  );
  const canSubmit =
    project.trim().length > 0 &&
    projectId !== undefined &&
    purpose.trim().length > 0;
  // 입력을 시작하기 전에는 기본 색으로, 시작한 뒤에도 못 누르면 경고 색으로
  const hasStarted =
    (!isReapply && project.trim().length > 0) || purpose.length > 0;
  // 인증 코드를 보낼 학교 이메일을 불러온 뒤에만 인증 창을 엶
  const canOpenVerification = canSubmit && myInfo.kind === "loaded";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canOpenVerification) return;
    // 다시 신청은 서비스 URL을 보내지 않으므로 확인하지 않음
    const nextUrlError = isReapply ? "" : serviceUrlError(serviceUrl);
    setUrlError(nextUrlError);
    if (nextUrlError) return;

    if (config.restricted) {
      setIsConfirmOpen(true);
    } else {
      setIsVerificationOpen(true);
    }
  };

  return (
    <ApplyContainer>
      <ApplyIntro category={category} values={values} isReapply={isReapply} />
      {isReapply && (
        <RejectNotice role="status">
          <RejectNoticeTitle>
            반려됨{rejectedAt ? ` · ${rejectedAt}` : ""}
          </RejectNoticeTitle>
          {rejectReason && (
            <RejectNoticeReason>반려 사유: {rejectReason}</RejectNoticeReason>
          )}
          {isReapplyLoadFailed && (
            <RejectNoticeReason>
              반려 사유를 불러오지 못했습니다. 새로고침하면 다시 불러옵니다.
            </RejectNoticeReason>
          )}
        </RejectNotice>
      )}

      <ApplyForm onSubmit={handleSubmit}>
        <FormCard>
          <FieldGrid>
            <Field>
              <FieldLabel htmlFor="project">프로젝트</FieldLabel>
              {isReapply ? (
                <FixedFieldValue id="project" readOnly value={project} />
              ) : (
                <ProjectSelector
                  value={project}
                  onLoginRequired={openLoginModal}
                  onChange={(
                    value,
                    _hasApiKey,
                    selectedProjectId,
                    selectedServiceUrl,
                  ) => {
                    // 다른 프로젝트를 골랐을 때만 그 프로젝트의 서비스 URL로 채움
                    // (분야를 옮겨 와 같은 프로젝트가 다시 선택될 때는 입력한 URL 유지)
                    if (
                      selectedServiceUrl &&
                      (value !== project || !serviceUrl.trim())
                    ) {
                      setServiceUrl(selectedServiceUrl);
                      setUrlError("");
                    }
                    setProject(value);
                    setProjectId(selectedProjectId);
                  }}
                />
              )}
              <FieldHint>
                {isReapply
                  ? "반려된 분야는 같은 프로젝트에서만 다시 신청할 수 있습니다."
                  : "새 프로젝트는 목록 맨 아래에서 만들 수 있습니다."}
              </FieldHint>
            </Field>
            <ServiceUrlField
              value={serviceUrl}
              onChange={(value) => {
                setServiceUrl(value);
                setUrlError("");
              }}
              fixed={isReapply}
              error={urlError}
            />
          </FieldGrid>
          <PurposeField
            multiline={config.restricted}
            value={purpose}
            onChange={setPurpose}
            placeholder={
              config.restricted
                ? `누가, 무슨 목적으로 ${category === "student" ? "학생" : "교직원"} 데이터를 쓰는지 자세히 적어 주세요.`
                : `어디에 쓰는지 간단히 적어 주세요. (예: ${config.example})`
            }
          />
        </FormCard>
        <ApplyFormFooter
          canSubmit={canOpenVerification}
          warn={(!canSubmit && hasStarted) || myInfo.kind === "error"}
          hint={
            !canSubmit && blockedReason ? (
              blockedReason
            ) : myInfo.kind === "error" ? (
              <>
                학교 이메일 정보를 불러오지 못했습니다.{" "}
                <ResendButton type="button" onClick={myInfo.retry}>
                  다시 시도
                </ResendButton>
              </>
            ) : canSubmit && myInfo.kind === "loading" ? (
              "학교 이메일 정보를 불러오는 중입니다."
            ) : null
          }
        />
      </ApplyForm>
      {isConfirmOpen && (
        <Modal
          title="이 내용으로 신청하시겠습니까?"
          description={
            <>
              {config.title.replace(" 활용신청", "")} · 제한 API · 프로젝트{" "}
              {project}
              <br />
              신청하기를 누르면 학교 이메일로 인증 코드를 보냅니다.
              <br />
              인증하면 신청이 접수되고, 관리자가 승인하면 이 프로젝트 키로 쓸 수
              있습니다.
            </>
          }
          confirmLabel="신청하기"
          cancelLabel="다시 확인"
          onClose={() => setIsConfirmOpen(false)}
          onConfirm={() => {
            setIsConfirmOpen(false);
            setIsVerificationOpen(true);
          }}
        />
      )}
      {isVerificationOpen && (
        <EmailVerificationModal
          category={
            config.restricted
              ? "restricted"
              : category === "schedule" || category === "club"
                ? category
                : "supervisor"
          }
          onClose={() => setIsVerificationOpen(false)}
          email={myInfo.kind === "loaded" ? myInfo.info.email : ""}
          onVerify={async (emailVerifiedToken) => {
            setSubmitError("");
            if (projectId === undefined) {
              const message = "프로젝트를 다시 선택해 주세요.";
              setSubmitError(message);
              throw new Error(message);
            }
            try {
              const result = await applyProjectFields(projectId, {
                fields: [
                  {
                    field: CATEGORY_FIELDS[category],
                    purpose: purpose.trim(),
                  },
                ],
                ...(!isReapply && serviceUrl.trim()
                  ? { serviceUrl: serviceUrl.trim() }
                  : {}),
                emailVerifiedToken,
              });
              setApplySuccessResult({
                apiKey: result.apiKey,
                appliedAt: result.fields[0]?.appliedAt,
              });
              saveAppliedPurpose(project.trim(), category, purpose.trim());
              // 신청을 마쳤으니 묻지 않고 넘어감
              leave(
                `/apply/success?serviceName=${encodeURIComponent(project.trim())}&category=${category}`,
              );
            } catch (error) {
              // 이미 신청했거나 대기 중인 경우 등은 서버가 준 사유를 그대로 보여 줌.
              // 429 · 서버 오류는 오류 화면의 상태별 문구를 보여 줌
              const message = failureMessage(
                error,
                "분야 신청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.",
              );
              setSubmitError(message);
              throw error instanceof ApiError ? error : new Error(message);
            }
          }}
        />
      )}
      {/* 인증 창이 열려 있으면 창 안에 같은 오류가 보이므로 창을 닫은 뒤에만 보여 줌 */}
      {submitError && !isVerificationOpen && (
        <p role="alert">{submitError}</p>
      )}
      {loginModal}
      {leaveModal}
    </ApplyContainer>
  );
}
