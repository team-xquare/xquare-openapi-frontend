import { api } from "./api";

// 내 프로젝트 API (GET /projects). 로그인한 사용자의 프로젝트와 분야별 신청 상태

export type ApiField =
  | "STUDENT"
  | "TEACHER"
  | "CLUB"
  | "SCHEDULE"
  | "STUDY_SUPERVISOR"
  | "MEAL"
  | "TIMETABLE";

// 승인 대기 · 승인 · 반려
export type ApiFieldStatus = "PENDING" | "APPROVED" | "REJECTED";

export const API_FIELD_LABELS: Record<ApiField, string> = {
  STUDENT: "학생",
  TEACHER: "교직원",
  CLUB: "동아리",
  SCHEDULE: "일정",
  STUDY_SUPERVISOR: "자습감독",
  MEAL: "급식",
  TIMETABLE: "시간표",
};

export interface ProjectFieldResponse {
  field: ApiField;
  // 공개: 신청하면 바로 사용, 교내: 이메일 인증 후 자동 승인, 제한: 관리자 승인 필요
  level: "PUBLIC" | "SCHOOL" | "RESTRICTED";
  status: ApiFieldStatus;
  // 반려됐을 때만 있음
  rejectReason: string | null;
}

export interface ProjectSummaryResponse {
  projectId: number;
  name: string;
  keyIssued: boolean;
  issuedAt: string | null;
  expiresAt: string | null;
  fields: ProjectFieldResponse[];
}

export const fetchMyProjects = (signal?: AbortSignal) =>
  api.get<ProjectSummaryResponse[]>("/projects", { signal });
