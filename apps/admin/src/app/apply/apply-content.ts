import { ApiError } from "@xquare/api";
import { api } from "@/lib/api";
import { withQuery } from "@/lib/query";
import type { TagTone } from "@/components/tag";

export type AccessTier = "공개" | "교내" | "제한";

// 서버 시각 문자열을 서울 시각 "2026-11-24 19:39"로 바꿈.
// 오프셋(Z, +09:00 등)이 있으면 서울 시각으로 환산하고, 없으면 이미 서울 시각으로 봄
function formatDateTime(value: string) {
  if (/(Z|[+-]\d{2}:?\d{2})$/i.test(value)) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      const parts = Object.fromEntries(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Seoul",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        })
          .formatToParts(date)
          .map((part) => [part.type, part.value]),
      );
      return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
    }
  }
  return value.slice(0, 16).replace("T", " ");
}

// 관리자 분야 신청 API 응답 (GET /admin/api-applications)
export type ApplicationField =
  "STUDENT" | "TEACHER" | "CLUB" | "SCHEDULE" | "STUDY_SUPERVISOR" | "MEAL" | "TIMETABLE";
// SCHOOL은 서버와 같이 "교내"로 부름
export type ApplicationLevel = "PUBLIC" | "SCHOOL" | "RESTRICTED";
export type ApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ApplicationType = "FIRST" | "ADDITIONAL";

interface ApplicationSummaryResponse {
  applicationId: number;
  projectId: number;
  projectName: string;
  userId: number;
  // 신청자 계정이 지워졌으면 null
  applicantName: string | null;
  field: ApplicationField;
  level: ApplicationLevel;
  status: ApplicationStatus;
  applicationType: ApplicationType;
  purpose: string;
  // 반려된 신청만 있음
  rejectReason: string | null;
  // UTC(Z) 등 오프셋이 붙은 시각이거나 오프셋 없는 서울 시각
  appliedAt: string;
  decidedAt: string | null;
}

interface ApplicationListResponse {
  content: ApplicationSummaryResponse[];
  // 0부터 시작
  page: number;
  size: number;
  totalCount: number;
  totalPage: number;
}

export interface ApplicationSummary {
  id: string;
  projectName: string;
  field: ApplicationField;
  tier: AccessTier;
  status: ApplicationStatus;
  appliedAt: string;
  // 목록 응답에만 있음 (상세 응답에는 applicant가 따로 있음)
  applicantName?: string | null;
  applicationType?: ApplicationType;
  // 승인 · 반려된 시각. 대기 중이면 null
  decidedAt?: string | null;
  purpose?: string;
  rejectReason?: string | null;
}

export interface ApplicationPage {
  applications: ApplicationSummary[];
  totalCount: number;
  totalPage: number;
}

export const FIELD_LABELS: Record<ApplicationField, string> = {
  STUDENT: "학생",
  TEACHER: "교직원",
  CLUB: "동아리",
  SCHEDULE: "일정",
  STUDY_SUPERVISOR: "자습 감독",
  MEAL: "급식",
  TIMETABLE: "시간표",
};

// 서버가 아직 모르는 분야를 내려주면 값을 그대로 보여 줌
export const fieldLabel = (field: ApplicationField) =>
  (FIELD_LABELS as Partial<Record<string, string>>)[field] ?? field;

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  PENDING: "승인 대기",
  APPROVED: "승인 완료",
  REJECTED: "반려",
};

// 단계 · 상태 태그 색
export const TIER_TONES: Record<AccessTier, TagTone> = {
  공개: "public",
  교내: "school",
  제한: "restricted",
};
export const STATUS_TONES: Record<ApplicationStatus, TagTone> = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
};

export const TYPE_LABELS: Record<ApplicationType, string> = {
  FIRST: "첫 신청",
  ADDITIONAL: "분야 추가",
};

export const LEVEL_LABELS: Record<ApplicationLevel, string> = {
  PUBLIC: "공개",
  SCHOOL: "교내",
  RESTRICTED: "제한",
};

// 단계는 서버가 분야로 정해 내려줌: 급식 · 시간표는 공개, 일정 · 자습 감독 · 동아리는 교내, 나머지는 제한
const tierOf = (level: ApplicationLevel): AccessTier =>
  level === "RESTRICTED" ? "제한" : level === "PUBLIC" ? "공개" : "교내";

export const APPLICATION_PAGE_SIZE = 10;

// 반려 사유 최대 길이 (서버 ApiApplicationRejectRequest.reason maxLength)
export const REJECT_REASON_MAX_LENGTH = 200;

export interface ApplicationFilters {
  status: string;
  field: string;
  level: string;
  type: string;
  keyword: string;
}

// 빈 문자열인 조건은 보내지 않음. 검색어는 공백만 있으면 서버가 무시하지만 trim해서 보냄. page는 0부터
export async function fetchApplications(
  params: ApplicationFilters & { page: number },
  signal?: AbortSignal,
): Promise<ApplicationPage> {
  const response = await api.get<ApplicationListResponse>(
    withQuery("/admin/api-applications", {
      status: params.status,
      field: params.field,
      level: params.level,
      type: params.type,
      keyword: params.keyword.trim(),
      page: params.page,
      size: APPLICATION_PAGE_SIZE,
    }),
    { signal },
  );
  return {
    applications: response.content.map((item) => ({
      id: String(item.applicationId),
      projectName: item.projectName,
      field: item.field,
      tier: tierOf(item.level),
      status: item.status,
      appliedAt: formatDateTime(item.appliedAt),
      applicantName: item.applicantName,
      applicationType: item.applicationType,
      decidedAt: item.decidedAt ? formatDateTime(item.decidedAt) : null,
      purpose: item.purpose,
      rejectReason: item.rejectReason,
    })),
    totalCount: response.totalCount,
    totalPage: response.totalPage,
  };
}

const PENDING_FILTERS: ApplicationFilters = {
  status: "PENDING",
  field: "",
  level: "",
  type: "",
  keyword: "",
};

// 승인 대기 건수. 사이드바에 보여 줌
export async function fetchPendingCount(signal?: AbortSignal) {
  const page = await fetchApplications({ ...PENDING_FILTERS, page: 0 }, signal);
  return page.totalCount;
}

// 가장 오래 기다린 승인 대기 신청과 전체 건수.
// 서버가 신청 시각 역순으로 주므로 마지막 페이지의 마지막 신청이 가장 오래됨
export async function fetchPendingApplications(signal?: AbortSignal) {
  const first = await fetchApplications({ ...PENDING_FILTERS, page: 0 }, signal);
  const last =
    first.totalPage > 1
      ? await fetchApplications(
          { ...PENDING_FILTERS, page: first.totalPage - 1 },
          signal,
        )
      : first;
  return { total: first.totalCount, oldest: last.applications.at(-1) ?? null };
}

// 승인 · 반려로 대기 건수가 바뀌었을 때 window에 보내는 이벤트. 사이드바가 받아 다시 셈
export const PENDING_CHANGED_EVENT = "admin:pending-applications-changed";

// 관리자 분야 신청 상세 API 응답 (GET /admin/api-applications/{applicationId}).
// 승인 · 반려 API도 처리한 뒤의 상세를 같은 모양으로 돌려줌
interface ApplicationDetailResponse {
  applicationId: number;
  field: ApplicationField;
  level: ApplicationLevel;
  status: ApplicationStatus;
  // 이 분야를 쓰려는 목적. 프로젝트가 아니라 응답 최상위에 있음
  purpose: string;
  rejectReason: string | null;
  appliedAt: string;
  decidedAt: string | null;
  // 승인 · 반려한 관리자. 대기 중이거나 자동 승인이면 null
  decidedBy: number | null;
  project: {
    projectId: number;
    name: string;
    // 프로젝트 서비스 주소. 없으면 null
    serviceUrl: string | null;
    keyIssued: boolean;
    createdAt: string;
    // 이 프로젝트가 신청한 분야 전체
    fields: {
      field: ApplicationField;
      level: ApplicationLevel;
      status: ApplicationStatus;
      rejectReason: string | null;
    }[];
  };
  userId: number;
  // 신청자 계정이 지워졌으면 null
  applicant: {
    username: string;
    name: string;
    email: string;
    studentNumber: number | null;
  } | null;
}

export interface ApplicationDetail extends ApplicationSummary {
  rejectReason: string | null;
  decidedAt: string | null;
  decidedBy: number | null;
  purpose: string;
  serviceUrl: string | null;
  keyIssued: boolean;
  applicant: ApplicationDetailResponse["applicant"];
  projectFields: { field: ApplicationField; status: ApplicationStatus }[];
}

const toDetail = (response: ApplicationDetailResponse): ApplicationDetail => ({
  id: String(response.applicationId),
  projectName: response.project.name,
  field: response.field,
  tier: tierOf(response.level),
  status: response.status,
  appliedAt: formatDateTime(response.appliedAt),
  rejectReason: response.rejectReason,
  decidedAt: response.decidedAt ? formatDateTime(response.decidedAt) : null,
  decidedBy: response.decidedBy,
  purpose: response.purpose,
  serviceUrl: response.project.serviceUrl,
  keyIssued: response.project.keyIssued,
  applicant: response.applicant,
  projectFields: response.project.fields.map((item) => ({
    field: item.field,
    status: item.status,
  })),
});

const detailPath = (id: string) =>
  `/admin/api-applications/${encodeURIComponent(id)}`;

export async function fetchApplication(
  id: string,
  signal?: AbortSignal,
): Promise<ApplicationDetail> {
  return toDetail(
    await api.get<ApplicationDetailResponse>(detailPath(id), { signal }),
  );
}

// 대기 중인 신청을 승인. API 키는 프로젝트의 첫 신청 때 이미 발급되어, 승인은 분야 상태만 바꿈
export async function approveApplication(id: string) {
  return toDetail(
    await api.post<ApplicationDetailResponse>(`${detailPath(id)}/approve`),
  );
}

export async function rejectApplication(id: string, reason: string) {
  return toDetail(
    await api.post<ApplicationDetailResponse>(`${detailPath(id)}/reject`, {
      reason,
    }),
  );
}

// 승인 · 반려한 신청을 승인 대기로 되돌림. 처리 시각과 반려 사유가 지워짐.
// 승인을 되돌리면 그 프로젝트는 다음 요청부터 이 분야를 못 쓰고, API 키는 그대로 남음
export async function revertApplication(id: string) {
  return toDetail(
    await api.post<ApplicationDetailResponse>(`${detailPath(id)}/revert`),
  );
}

// 이미 승인 대기이거나(APPLICATION_NOT_DECIDED) 자동 승인이라(APPLICATION_NOT_REVERTIBLE) 되돌릴 수 없는 신청 (409)
export const isNotRevertibleError = (error: unknown) =>
  error instanceof ApiError &&
  (error.code === "APPLICATION_NOT_DECIDED" ||
    error.code === "APPLICATION_NOT_REVERTIBLE");

// 자동 승인(공개 · 교내)이라 되돌릴 수 없는 신청 (409 APPLICATION_NOT_REVERTIBLE)
export const isAutoApprovedError = (error: unknown) =>
  error instanceof ApiError && error.code === "APPLICATION_NOT_REVERTIBLE";

// 다른 관리자가 먼저 승인 · 반려한 신청 (409 APPLICATION_ALREADY_DECIDED)
export const isAlreadyDecidedError = (error: unknown) =>
  error instanceof ApiError && error.code === "APPLICATION_ALREADY_DECIDED";
