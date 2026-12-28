import { api } from "@/lib/api";

export type Status = "approved" | "pending" | "rejected";

export type Level = "public" | "school" | "restricted";

export interface Area {
  field: string;
  name: string;
  // 서버가 모르는 단계를 주면 null (단계 태그 없이 보여 줌)
  level: Level | null;
  description: string;
  status: Status;
  api: string;
  appliedAt: string;
  purpose: string;
  rejectReason: string | null;
}

export interface Project {
  projectId?: number;
  name: string;
  serviceUrl?: string | null;
  keyIssued: boolean;
  // 키 앞부분 (예: xq_ab12cd34…). 키 원문은 발급할 때만 받으므로 앞부분만 보여 줌
  keyPrefix: string | null;
  issuedAt: string;
  expiresAt: string;
  areas: Area[];
}

interface ProjectFieldResponse {
  field: string;
  level: string;
  status: string;
  purpose?: string;
  rejectReason: string | null;
  appliedAt?: string;
}

interface ProjectSummaryResponse {
  projectId: number;
  name: string;
  keyIssued: boolean;
  // 키 앞 11글자. 키가 없으면 null
  keyPrefix: string | null;
  issuedAt: string | null;
  expiresAt: string | null;
  fields: ProjectFieldResponse[];
}

interface ProjectDetailResponse extends ProjectSummaryResponse {
  serviceUrl: string | null;
  createdAt: string;
}

export interface CreateProjectResponse extends ProjectSummaryResponse {
  serviceUrl?: string;
  createdAt: string;
}

const FIELD_LABELS: Record<string, string> = {
  CLUB: "동아리",
  SCHEDULE: "일정",
  STUDENT: "학생",
  TEACHER: "교직원",
  MEAL: "급식",
  TIMETABLE: "시간표",
  STUDY_SUPERVISOR: "자습감독",
};

const FIELD_API_LABELS: Record<string, string> = {
  CLUB: "GET /clubs · GET /clubs/{clubId}",
  SCHEDULE: "GET /schedules · GET /schedules/{scheduleId}",
  STUDENT: "GET /students · GET /students/{studentId}",
  TEACHER: "GET /teachers · GET /teachers/{teacherId}",
  MEAL: "GET /meals · GET /meals/{mealId}",
  TIMETABLE: "GET /timetables",
  STUDY_SUPERVISOR: "GET /study-supervisors · GET /study-supervisors/day",
};

const FIELD_API_COUNT: Record<string, number> = {
  CLUB: 2,
  SCHEDULE: 2,
  STUDENT: 2,
  TEACHER: 2,
  MEAL: 2,
  TIMETABLE: 1,
  STUDY_SUPERVISOR: 2,
};

const formatDateTime = (value: string | null) =>
  value ? value.slice(0, 16).replace("T", " ") : "-";

const formatExpiresAt = (value: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  const remainingDays = Math.max(
    0,
    Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
  );
  return `${formatDateTime(value)} (${remainingDays}일 남음)`;
};

const toStatus = (status: string): Status => {
  if (status === "APPROVED") return "approved";
  if (status === "REJECTED") return "rejected";
  return "pending";
};

const toLevel = (level: string): Level | null => {
  if (level === "PUBLIC") return "public";
  if (level === "SCHOOL") return "school";
  if (level === "RESTRICTED") return "restricted";
  return null;
};

const toProject = (response: ProjectDetailResponse): Project => ({
  projectId: response.projectId,
  name: response.name,
  serviceUrl: response.serviceUrl,
  keyIssued: response.keyIssued,
  keyPrefix:
    response.keyIssued && response.keyPrefix ? `${response.keyPrefix}…` : null,
  issuedAt: formatDateTime(response.issuedAt),
  expiresAt: formatExpiresAt(response.expiresAt),
  areas: response.fields.map((field) => ({
    field: field.field,
    name: FIELD_LABELS[field.field] ?? field.field,
    level: toLevel(field.level),
    description: `조회 API ${FIELD_API_COUNT[field.field] ?? 1}개`,
    status: toStatus(field.status),
    api: FIELD_API_LABELS[field.field] ?? "API 정보",
    appliedAt: formatDateTime(field.appliedAt ?? null),
    purpose: field.purpose ?? "",
    rejectReason: field.rejectReason,
  })),
});

export async function fetchProjects(signal?: AbortSignal): Promise<Project[]> {
  const summaries = await api.get<ProjectSummaryResponse[]>("/projects", {
    signal,
  });

  return Promise.all(
    summaries.map(async (summary) => {
      const detail = await api.get<ProjectDetailResponse>(
        `/projects/${summary.projectId}`,
        { signal },
      );
      return toProject({ ...summary, ...detail });
    }),
  );
}

export async function deleteProject(projectId: number): Promise<void> {
  await api.delete(`/projects/${projectId}`);
}

// 서버가 받는 길이 · 형식 (CreateProjectRequest)
export const PROJECT_NAME_MAX_LENGTH = 30;
export const SERVICE_URL_MAX_LENGTH = 255;
// 서버 형식 ^https?://[!-~]+$ (공백 · 한글 없이 출력 가능한 ASCII만)
export const SERVICE_URL_PATTERN = /^https?:\/\/[!-~]+$/;

export async function fetchProjectDetail(
  projectId: number,
  signal?: AbortSignal,
) {
  return api.get<ProjectDetailResponse>(`/projects/${projectId}`, { signal });
}

// 이름과 서비스 URL을 통째로 바꿈. serviceUrl을 null로 보내면 서버에서 지워짐
export async function updateProject(
  projectId: number,
  body: { name: string; serviceUrl: string | null },
) {
  return api.patch<ProjectDetailResponse>(`/projects/${projectId}`, body);
}

// 승인 대기(PENDING) 분야의 신청 취소. 이미 대기가 아니면 409
export async function cancelProjectField(projectId: number, field: string) {
  return api.delete<{ message: string }>(
    `/projects/${projectId}/fields/${field}`,
  );
}

// 사용자당 만들 수 있는 프로젝트 수 (넘으면 서버가 409 PROJECT_LIMIT_EXCEEDED)
export const MAX_PROJECTS = 5;

export async function createProject(body: { name: string }) {
  return api.post<CreateProjectResponse>("/projects", body);
}

export interface ApplyProjectFieldBody {
  fields: Array<{ field: string; purpose: string }>;
  serviceUrl?: string;
  emailVerifiedToken?: string;
}

export interface ApplyProjectFieldResponse {
  projectId: number;
  apiKey: string | null;
  fields: ProjectFieldResponse[];
}

export async function applyProjectFields(
  projectId: number,
  body: ApplyProjectFieldBody,
) {
  return api.post<ApplyProjectFieldResponse>(
    `/projects/${projectId}/fields`,
    body,
  );
}
