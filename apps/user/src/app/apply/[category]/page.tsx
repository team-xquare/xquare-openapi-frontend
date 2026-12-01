"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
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
import { applyProjectFields } from "../../mypage/project-api";
import { setApplySuccessResult } from "../success/result";
import { useMyInfo } from "../../mypage/my-info";

const CATEGORY_CONFIG = {
  club: {
    title: "동아리 분야 활용신청",
    description:
      "동아리 분야는 학교 구성원이 쓸 수 있는 교내 단계 API입니다. 사용 목적을 적고 이메일 인증을 하면 바로 승인되어, 동아리 조회 API 2개 (GET /clubs, GET /clubs/{clubId})를 이 프로젝트의 API 키로 호출할 수 있습니다.",
    example: "동아리 소개 앱",
    restricted: false,
  },
  schedule: {
    title: "일정 분야 활용신청",
    description:
      "일정 분야는 학교 구성원이 쓸 수 있는 교내 단계 API입니다. 사용 목적을 적고 이메일 인증을 하면 바로 승인되어, 일정 조회 API 2개 (GET /schedules, GET /schedules/{scheduleId})를 이 프로젝트의 API 키로 호출할 수 있습니다.",
    example: "학교 일정 안내 앱",
    restricted: false,
  },
  student: {
    title: "학생 분야 활용신청",
    description:
      "학생 분야는 개인정보가 들어간 제한 API입니다. 사용 목적을 자세히 적어 신청하면 관리자가 승인한 뒤, 학생 조회 API 2개 (GET /students, GET /students/{studentId})를 이 프로젝트의 API 키로 호출할 수 있습니다.",
    example: "학생 데이터 분석 서비스",
    restricted: true,
  },
  teacher: {
    title: "교직원 분야 활용신청",
    description:
      "교직원 분야는 개인정보가 들어간 제한 API입니다. 사용 목적을 자세히 적어 신청하면 관리자가 승인한 뒤, 교직원 조회 API를 이 프로젝트의 API 키로 호출할 수 있습니다.",
    example: "교직원 연락처 안내 서비스",
    restricted: true,
  },
  supervisor: {
    title: "자습감독 분야 활용신청",
    description:
      "자습감독 분야는 학교 구성원이 쓸 수 있는 교내 단계 API입니다. 사용 목적을 적고 이메일 인증을 하면 바로 승인되어, 자습감독 조회 API 2개 (GET /study-supervisors, GET /study-supervisors/day)를 이 프로젝트의 API 키로 호출할 수 있습니다.",
    example: "자습감독 일정 안내 서비스",
    restricted: false,
  },
} as const;

const CATEGORY_FIELDS = {
  club: "CLUB",
  schedule: "SCHEDULE",
  student: "STUDENT",
  teacher: "TEACHER",
  supervisor: "STUDY_SUPERVISOR",
} as const;

export default function IntermediateApplyPage() {
  return (
    <Suspense fallback={null}>
      <IntermediateApplyContent />
    </Suspense>
  );
}

/*
 * 제한 분야 "다시 신청" 진입 계약 (마이페이지 [다시 신청] 링크가 이 형식으로 연결)
 *   /apply/{category}?reapply=true&project={프로젝트}&projectId={id}&serviceUrl={URL}
 *                    &purpose={이전 사용 목적}&rejectReason={반려 사유}&rejectedAt={반려 일시}
 * reapply=true 이고 project가 있을 때만 다시 신청 모드 (제한 분야 한정).
 * 프로젝트 · 서비스 URL은 고정되고, purpose는 입력칸에 채워지며,
 * rejectReason · rejectedAt은 안내 박스에 보인다.
 */
function IntermediateApplyContent() {
  const params = useParams<{ category: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const myInfo = useMyInfo();
  const category = params.category as keyof typeof CATEGORY_CONFIG;
  const config = CATEGORY_CONFIG[category] ?? CATEGORY_CONFIG.student;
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
  const [project, setProject] = useState(queryProject || "team-xquare");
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
                onChange={(
                  value,
                  projectHasApiKey,
                  selectedProjectId,
                  selectedServiceUrl,
                ) => {
                  setProject(value);
                  setHasApiKey(projectHasApiKey);
                  setProjectId(selectedProjectId);
                  if (selectedServiceUrl) setServiceUrl(selectedServiceUrl);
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
                    field: CATEGORY_FIELDS[category] ?? "STUDENT",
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
    </ApplyContainer>
  );
}
