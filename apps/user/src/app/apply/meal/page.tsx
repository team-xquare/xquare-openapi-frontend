"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  ApplyBadge,
  ApplyContainer,
  ApplyDescription,
  ApplyForm,
  ApplyHeader,
  ApplyLead,
  ApplySection,
  ApplyTitle,
  CompleteButton,
  FieldInput,
  FieldLabel,
  FieldRow,
  StepTitle,
} from "../page-style";
import { ProjectSelector } from "../project-selector";
import { applyFormPath, CategorySwitcher } from "../category-switcher";
import { useApplyLoginGate } from "../login-gate";
import { applyProjectFields } from "../../mypage/project-api";
import { setApplySuccessResult } from "../success/result";

export default function MealApplyPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [project, setProject] = useState(
    () => searchParams.get("project")?.trim() ?? "",
  );
  const [projectId, setProjectId] = useState<number | undefined>(() => {
    const value = Number(searchParams.get("projectId"));
    // 값이 없으면 Number(null)이 0이 되므로 양의 정수만 받음
    return Number.isInteger(value) && value > 0 ? value : undefined;
  });
  const [purpose, setPurpose] = useState(
    () => (searchParams.get("purpose") ?? "").slice(0, 200),
  );
  const [serviceUrl, setServiceUrl] = useState(
    () => searchParams.get("serviceUrl") ?? "",
  );
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  // 로그인 뒤에는 입력값을 쿼리에 담아 이 신청서로 돌아옴
  const { openLoginModal, loginModal } = useApplyLoginGate(() =>
    applyFormPath(
      "meal",
      { project, projectId, purpose, serviceUrl },
      window.location.search,
    ),
  );

  const canSubmit =
    project.trim().length > 0 &&
    projectId !== undefined &&
    purpose.trim().length > 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSubmit && projectId !== undefined && !isSubmitting) {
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
        router.push(`/apply/meal/success?project=${encodeURIComponent(project.trim())}`);
      } catch {
        setSubmitError("급식 분야 신청에 실패했습니다. 잠시 후 다시 시도해주세요.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <ApplyContainer>
      <ApplyHeader>
        <ApplyTitle>급식 분야 활용신청</ApplyTitle>
        <ApplyBadge>공개 API · 바로 사용</ApplyBadge>
        <ApplyDescription>
          급식 분야는 누구나 쓸 수 있는 공개 API입니다. 프로젝트를 고르고
          신청하면 이메일 인증이나 관리자 승인 없이 바로, 급식 조회 API 2개(GET
          /meals, GET /meals/{"{mealId}"})를 이 프로젝트의 API 키로 호출할 수
          있습니다.
        </ApplyDescription>
      </ApplyHeader>

      <ApplyForm onSubmit={handleSubmit}>
        <CategorySwitcher
          category="meal"
          values={{ project, projectId, purpose, serviceUrl }}
        />
        <ApplySection aria-labelledby="project-step">
          <StepTitle id="project-step">1단계 · 프로젝트 고르기</StepTitle>
          <FieldRow>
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
                }
                setProject(value);
                setProjectId(selectedProjectId);
              }}
            />
          </FieldRow>
          <ApplyLead>
            목록에서 이 분야를 쓸 프로젝트를 고르거나, ‘새 프로젝트 만들기’로
            이름을 정하세요. API 키는 프로젝트마다 따로 발급됩니다.
          </ApplyLead>
          <FieldRow>
            <FieldLabel htmlFor="usage-purpose">사용 목적</FieldLabel>
            <FieldInput
              id="usage-purpose"
              maxLength={200}
              value={purpose}
              onChange={(event) => setPurpose(event.target.value)}
              placeholder="어디에 쓰는지 간단히 적어 주세요."
              required
            />
          </FieldRow>
        </ApplySection>

        <ApplySection aria-labelledby="service-url-step">
          <StepTitle id="service-url-step">2단계 · 서비스 URL 입력</StepTitle>
          <FieldRow>
            <FieldLabel htmlFor="service-url">서비스 URL</FieldLabel>
            <FieldInput
              autoComplete="url"
              id="service-url"
              value={serviceUrl}
              onChange={(event) => setServiceUrl(event.target.value)}
              placeholder="서비스 URL을 입력해주세요."
            />
          </FieldRow>
        </ApplySection>

        <CompleteButton type="submit" disabled={!canSubmit || isSubmitting}>
          {isSubmitting ? "신청 중..." : "완료"} <span aria-hidden="true">→</span>
        </CompleteButton>
      </ApplyForm>
      {submitError && <p role="alert">{submitError}</p>}
      {loginModal}
    </ApplyContainer>
  );
}
