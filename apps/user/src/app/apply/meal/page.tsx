"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import { failureMessage } from "../../error-content";
import {
  ApplyContainer,
  ApplyForm,
  Field,
  FieldGrid,
  FieldHint,
  FieldLabel,
  FormCard,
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
import { applyProjectFields } from "../../mypage/project-api";
import { setApplySuccessResult } from "../success/result";
import { setApplyDraftSource } from "@/lib/apply-draft";
import { useInitialPurpose } from "../use-initial-purpose";

export default function MealApplyPage() {
  const searchParams = useSearchParams();
  const initialPurpose = useInitialPurpose();
  const [project, setProject] = useState(
    () => searchParams.get("project")?.trim() ?? "",
  );
  const [projectId, setProjectId] = useState<number | undefined>(() => {
    const value = Number(searchParams.get("projectId"));
    // 값이 없으면 Number(null)이 0이 되므로 양의 정수만 받음
    return Number.isInteger(value) && value > 0 ? value : undefined;
  });
  const [purpose, setPurpose] = useState(initialPurpose);
  const [serviceUrl, setServiceUrl] = useState(
    () => searchParams.get("serviceUrl") ?? "",
  );
  const [urlError, setUrlError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  // 로그인 뒤에는 입력값을 쿼리에 담아 이 신청서로 돌아옴
  const values = { project, projectId, purpose, serviceUrl };
  const { openLoginModal, loginModal } = useApplyLoginGate(() =>
    applyFormPath("meal", values, window.location.search),
    purpose,
  );
  // 세션이 끝나 로그인 화면으로 가기 전에 쓰던 사용 목적을 임시 저장하는 데 씀
  useEffect(() => {
    setApplyDraftSource(() => purpose);
    return () => setApplyDraftSource(null);
  }, [purpose]);

  // 사용 목적을 처음 채운 값(임시 저장 · 옛 주소의 값)과 다르게 적었을 때만 떠날 때 물음
  const { leaveModal, leave } = useLeaveGuard(
    purpose.trim() !== initialPurpose.trim(),
    "/",
  );

  const blockedReason = applyBlockedReason(
    project.trim().length > 0 && projectId !== undefined,
    purpose.trim().length > 0,
  );
  const canSubmit = !blockedReason;
  // 입력을 시작하기 전에는 기본 색으로, 시작한 뒤에도 못 누르면 경고 색으로
  const hasStarted = project.trim().length > 0 || purpose.length > 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || isSubmitting) return;
    const nextUrlError = serviceUrlError(serviceUrl);
    setUrlError(nextUrlError);
    if (nextUrlError) return;
    if (projectId !== undefined) {
      try {
        setSubmitError("");
        setIsSubmitting(true);
        const result = await applyProjectFields(projectId, {
          fields: [{ field: "MEAL", purpose: purpose.trim() }],
          ...(serviceUrl.trim() ? { serviceUrl: serviceUrl.trim() } : {}),
        });
        setApplySuccessResult({
          apiKey: result.apiKey,
          appliedAt: result.fields[0]?.appliedAt,
        });
        // 신청을 마쳤으니 묻지 않고 넘어감
        leave(`/apply/meal/success?project=${encodeURIComponent(project.trim())}`);
      } catch (error) {
        setSubmitError(
          failureMessage(
            error,
            "급식 분야 신청에 실패했습니다. 잠시 후 다시 시도해 주세요.",
          ),
        );
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <ApplyContainer>
      <ApplyIntro category="meal" values={values} />

      <ApplyForm onSubmit={handleSubmit}>
        <FormCard>
          <FieldGrid>
            <Field>
              <FieldLabel htmlFor="project">프로젝트</FieldLabel>
              <ProjectSelector
                value={project}
                onLoginRequired={openLoginModal}
                onChange={(value, _hasApiKey, selectedProjectId, selectedServiceUrl) => {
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
              <FieldHint>새 프로젝트는 목록 맨 아래에서 만들 수 있습니다.</FieldHint>
            </Field>
            <ServiceUrlField
              value={serviceUrl}
              onChange={(value) => {
                setServiceUrl(value);
                setUrlError("");
              }}
              error={urlError}
            />
          </FieldGrid>
          <PurposeField
            multiline={false}
            value={purpose}
            onChange={setPurpose}
            placeholder="어디에 쓰는지 간단히 적어 주세요."
          />
        </FormCard>
        {/* 급식은 이메일 인증 없이 바로 신청되므로 인증 코드 안내 대신 바로 사용 안내 */}
        <ApplyFormFooter
          canSubmit={canSubmit && !isSubmitting}
          warn={!canSubmit && hasStarted}
          hint={
            blockedReason ||
            "신청하면 바로 이 프로젝트의 API 키로 호출할 수 있습니다."
          }
        >
          {isSubmitting ? "신청 중..." : "신청하기"}
        </ApplyFormFooter>
      </ApplyForm>
      {submitError && <p role="alert">{submitError}</p>}
      {loginModal}
      {leaveModal}
    </ApplyContainer>
  );
}
