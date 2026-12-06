"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Modal } from "../../../components/modal";
import { EmailVerificationModal } from "../email-verification-modal";
import {
  ApplyBadge,
  ApplyContainer,
  ApplyDescription,
  ApplyForm,
  ApplyHeader,
  ApplyLead,
  ApplyRestrictedBadge,
  ApplySection,
  ApplyTitle,
  CompleteButton,
  FieldInput,
  FieldLabel,
  FieldRow,
  FieldTextarea,
  FixedFieldValue,
  RejectNotice,
  RejectNoticeReason,
  RejectNoticeTitle,
  StepTitle,
  TextareaFieldRow,
} from "../page-style";
import { ProjectSelector } from "../project-selector";
import { applyFormPath, CategorySwitcher } from "../category-switcher";
import { useApplyLoginGate } from "../login-gate";
import { applyProjectFields } from "../../mypage/project-api";
import { setApplySuccessResult } from "../success/result";
import { useMyInfo } from "../../mypage/my-info";
import {
  CATEGORY_CONFIG,
  CATEGORY_FIELDS,
  type ApplyCategory,
} from "./apply-categories";

/*
 * 제한 분야 "다시 신청" 진입 계약 (마이페이지 [다시 신청] 링크가 이 형식으로 연결)
 *   /apply/{category}?reapply=true&project={프로젝트}&projectId={id}&serviceUrl={URL}
 *                    &purpose={이전 사용 목적}&rejectReason={반려 사유}&rejectedAt={반려 일시}
 * reapply=true 이고 project가 있을 때만 다시 신청 모드 (제한 분야 한정).
 * 프로젝트 · 서비스 URL은 고정되고, purpose는 입력칸에 채워지며,
 * rejectReason · rejectedAt은 안내 박스에 보인다.
 * useSearchParams를 쓰므로 page.tsx의 Suspense 안에서 그림.
 */
export function CategoryApplyForm({ category }: { category: ApplyCategory }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  // 로그아웃 상태면 로그인 화면으로 바로 보내지 않고 로그인 안내 모달을 띄움
  const myInfo = useMyInfo({ redirectToLogin: false });
  const config = CATEGORY_CONFIG[category];
  const queryProject = searchParams.get("project")?.trim() ?? "";
  const queryProjectId = Number(searchParams.get("projectId") || Number.NaN);
  const queryHasApiKey = searchParams.get("hasApiKey");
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
  // 서버 API가 신청 id로 반려 사유를 내려줄 때까지 임시로 URL에서 받는다.
  const rejectReason = isReapply
    ? (searchParams.get("rejectReason")?.trim().slice(0, 300) ?? "")
    : "";
  const [project, setProject] = useState(queryProject);
  const [projectId, setProjectId] = useState<number | undefined>(
    Number.isInteger(queryProjectId) && queryProjectId > 0
      ? queryProjectId
      : undefined,
  );
  const [purpose, setPurpose] = useState(
    (searchParams.get("purpose") ?? "").slice(0, 200),
  );
  const [serviceUrl, setServiceUrl] = useState(
    searchParams.get("serviceUrl") ?? "",
  );
  const [hasApiKey, setHasApiKey] = useState(
    queryHasApiKey === null ? true : queryHasApiKey === "true",
  );
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isVerificationOpen, setIsVerificationOpen] = useState(false);
  const [submitError, setSubmitError] = useState("");
  // 로그인 뒤에는 지금 주소(다시 신청 쿼리 포함)에 입력값을 담아 이 신청서로 돌아옴
  const { openLoginModal, loginModal } = useApplyLoginGate(() =>
    applyFormPath(
      category,
      { project, projectId, purpose, serviceUrl },
      window.location.search,
    ),
  );

  const canSubmit =
    project.trim().length > 0 &&
    projectId !== undefined &&
    purpose.trim().length > 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;

    if (config.restricted) {
      setIsConfirmOpen(true);
    } else {
      setIsVerificationOpen(true);
    }
  };

  return (
    <ApplyContainer>
      <ApplyHeader>
        <ApplyTitle>
          {isReapply
            ? config.title.replace("활용신청", "다시 신청")
            : config.title}
        </ApplyTitle>
        {config.restricted ? (
          <ApplyRestrictedBadge>
            {isReapply
              ? "제한 API · 반려 후 다시 신청"
              : "제한 API · 관리자 승인 필요"}
          </ApplyRestrictedBadge>
        ) : (
          <ApplyBadge>교내 API · 자동 승인</ApplyBadge>
        )}
        <ApplyDescription>
          {isReapply
            ? "반려 사유를 확인하고 사용 목적을 고쳐 다시 신청하세요. 이메일 인증 후 관리자가 다시 검토합니다."
            : config.description}
        </ApplyDescription>
        {isReapply && (
          <RejectNotice role="status">
            <RejectNoticeTitle>
              반려됨{rejectedAt ? ` · ${rejectedAt}` : ""}
            </RejectNoticeTitle>
            {rejectReason && (
              <RejectNoticeReason>반려 사유: {rejectReason}</RejectNoticeReason>
            )}
          </RejectNotice>
        )}
      </ApplyHeader>

      <ApplyForm onSubmit={handleSubmit}>
        {/* 다시 신청은 반려된 분야에만 하므로 분야를 바꾸지 않음 */}
        {!isReapply && (
          <CategorySwitcher
            category={category}
            values={{ project, projectId, purpose, serviceUrl }}
          />
        )}
        <ApplySection aria-labelledby="project-purpose-step">
          <StepTitle id="project-purpose-step">
            1단계 · 프로젝트와 사용 목적
          </StepTitle>
          <FieldRow>
            <FieldLabel htmlFor="project">프로젝트</FieldLabel>
            {isReapply ? (
              <FixedFieldValue
                id="project"
                readOnly
                value={`${project} (다시 신청하는 프로젝트라 바꿀 수 없음)`}
              />
            ) : (
              <ProjectSelector
                value={project}
                onLoginRequired={openLoginModal}
                onChange={(
                  value,
                  projectHasApiKey,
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
                  }
                  setProject(value);
                  setHasApiKey(projectHasApiKey);
                  setProjectId(selectedProjectId);
                }}
              />
            )}
          </FieldRow>
          <ApplyLead>
            {isReapply
              ? "반려된 분야는 같은 프로젝트에서만 다시 신청할 수 있습니다. 이 프로젝트의 키를 그대로 쓰며, 승인되면 바로 호출할 수 있습니다."
              : "목록에서 이 분야를 쓸 프로젝트를 고르거나, ‘새 프로젝트 만들기’로 이름을 정하세요. API 키는 프로젝트마다 따로 발급됩니다."}
          </ApplyLead>
          {config.restricted ? (
            <TextareaFieldRow>
              <FieldLabel htmlFor="usage-purpose">사용 목적 (필수)</FieldLabel>
              <FieldTextarea
                id="usage-purpose"
                rows={2}
                value={purpose}
                maxLength={200}
                onChange={(event) => setPurpose(event.target.value)}
                placeholder={`누가, 무슨 목적으로 ${category === "student" ? "학생" : "교직원"} 데이터를 쓰는지 적어 주세요.`}
                required
              />
            </TextareaFieldRow>
          ) : (
            <FieldRow>
              <FieldLabel htmlFor="usage-purpose">사용 목적 (필수)</FieldLabel>
              <FieldInput
                id="usage-purpose"
                maxLength={200}
                value={purpose}
                onChange={(event) => setPurpose(event.target.value)}
                placeholder={`어디에 쓰는지 간단히 적어 주세요. (예: ${config.example})`}
                required
              />
            </FieldRow>
          )}
        </ApplySection>

        <ApplySection aria-labelledby="service-url-step">
          <StepTitle id="service-url-step">2단계 · 서비스 URL 입력</StepTitle>
          <FieldRow>
            <FieldLabel htmlFor="service-url">서비스 URL</FieldLabel>
            {isReapply ? (
              <FixedFieldValue
                id="service-url"
                readOnly
                value={serviceUrl || "등록된 서비스 URL 없음"}
              />
            ) : (
              <FieldInput
                autoComplete="url"
                id="service-url"
                value={serviceUrl}
                onChange={(event) => setServiceUrl(event.target.value)}
                placeholder="서비스 URL을 입력해주세요."
              />
            )}
          </FieldRow>
        </ApplySection>

        <CompleteButton type="submit" disabled={!canSubmit}>
          완료 <span aria-hidden="true">→</span>
        </CompleteButton>
      </ApplyForm>
      {isConfirmOpen && (
        <Modal
          title="이 내용으로 신청할까요?"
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
            try {
              setSubmitError("");
              if (projectId === undefined) {
                throw new Error("프로젝트 ID가 없습니다.");
              }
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
              router.push(
                `/apply/success?serviceName=${encodeURIComponent(project.trim())}&category=${category}&purpose=${encodeURIComponent(purpose.trim())}&hasApiKey=${String(hasApiKey)}`,
              );
            } catch (error) {
              setSubmitError(
                "프로젝트와 분야 신청을 처리하지 못했습니다. 잠시 후 다시 시도해주세요.",
              );
              throw error;
            }
          }}
        />
      )}
      {submitError && <p role="alert">{submitError}</p>}
      {loginModal}
    </ApplyContainer>
  );
}
