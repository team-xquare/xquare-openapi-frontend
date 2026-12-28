import { ApiError } from "@xquare/api";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/api-error";

export interface UsageLog {
  id: string;
  // 한국 시각 "2026-11-20 13:05:12"
  calledAt: string;
  method: string;
  route: string;
  status: number;
  durationMs: number;
  // 아래 값은 없으면 null
  projectId: string | null;
  userId: string | null;
  // 프로젝트 · 신청자가 삭제됐거나 탈퇴했으면 번호만 있고 이름은 null
  projectName: string | null;
  applicantName: string | null;
  keyPrefix: string | null;
  errorCode: string | null;
  // PUBLIC · SCHOOL · RESTRICTED
  accessLevel: string | null;
}

// 상세 조회 결과. 목록에 없는 신청자 아이디 · 분야 · 활용신청 번호가 더해짐
export interface UsageLogDetail extends UsageLog {
  applicantUsername: string | null;
  // 분야 조회 경로가 아니면 null
  field: string | null;
  // 이 프로젝트가 이 분야에 낸 활용신청. 없으면 null
  applicationId: string | null;
}

export interface UsageLogPage {
  logs: UsageLog[];
  // 서버 페이지 번호 (0부터)
  page: number;
  totalCount: number;
  totalPage: number;
}

// 검색 버튼을 누를 때 정해지는 조건. 페이지를 넘기거나 다시 불러와도 from·to는 그대로 씀
export interface UsageLogQuery {
  // 기간 선택값 ("1d" 등 또는 직접 고른 "custom")
  period: string;
  // 조회 시작(포함) · 종료(제외), ISO 문자열
  from: string;
  to: string;
  method: string;
  // "all", 정확한 상태 코드, 또는 STATUS_GROUP_LABELS의 묶음 (ERROR 등)
  status: string;
  // API 경로 일부 (예: "/notices"). 빈 문자열이면 거르지 않음
  api: string;
  // "all" 또는 분야 (STUDENT 등)
  field: string;
  // "all" 또는 단계 (PUBLIC · SCHOOL · RESTRICTED)
  level: string;
  // 프로젝트 · 신청자 번호. 빈 문자열이면 거르지 않음
  projectId: string;
  userId: string;
  // 서버 페이지 번호 (0부터)
  page: number;
}

// 서버 API 응답 (GET /admin/api-usage-logs)
interface UsageLogResponse {
  id: number;
  // 서버가 주는 date-time 문자열 (오프셋이 있을 수도 없을 수도 있음)
  occurredAt: string;
  method: string;
  route: string;
  status: number;
  durationMs: number;
  projectId: number | null;
  userId: number | null;
  projectName: string | null;
  applicantName: string | null;
  keyPrefix: string | null;
  errorCode: string | null;
  accessLevel: string | null;
}

// 서버 상세 API 응답 (GET /admin/api-usage-logs/{logId})
interface UsageLogDetailResponse extends UsageLogResponse {
  applicantUsername: string | null;
  field: string | null;
  applicationId: number | null;
}

interface UsageLogListResponse {
  content: UsageLogResponse[];
  page: number;
  size: number;
  totalCount: number;
  totalPage: number;
}

export const PAGE_SIZE = 20;
// 서버가 받는 API 경로 검색어 최대 길이
export const API_SEARCH_MAX_LENGTH = 160;

// 서버 field 조건에 넣을 수 있는 분야. 급식(MEAL) · 시간표(TIMETABLE)는 공개 경로의 분야이고,
// 매핑되지 않은 경로(UNMAPPED)는 분야가 없어 분야를 고르면 빠짐
export const USAGE_FIELD_LABELS: Record<string, string> = {
  MEAL: "급식",
  TIMETABLE: "시간표",
  STUDENT: "학생",
  TEACHER: "교직원",
  CLUB: "동아리",
  SCHEDULE: "일정",
  STUDY_SUPERVISOR: "자습 감독",
};
// 접근 단계 표기
export const ACCESS_LEVEL_LABELS: Record<string, string> = {
  PUBLIC: "공개",
  SCHOOL: "교내",
  RESTRICTED: "제한",
};
// 응답 코드 묶음 (서버 statusGroup). 정확한 코드 대신 범위로 거름
export const STATUS_GROUP_LABELS: Record<string, string> = {
  ERROR: "오류 전체",
  CLIENT_ERROR: "4xx 전체",
  SERVER_ERROR: "5xx 전체",
};
// 서버가 받는 가장 큰 page 값
export const MAX_PAGE_INDEX = 1000;

const DAY = 24 * 60 * 60 * 1000;
// 서버 조회 기간은 최대 31일이라 30일까지만 고르게 함
export const PERIOD_DAYS: Record<string, number> = { "1d": 1, "7d": 7, "30d": 30 };
// 직접 고르는 기간도 서버 최대 31일에 맞춰 끝 날짜를 시작 날짜 + 30일까지만 허용
export const CUSTOM_PERIOD = "custom";
export const CUSTOM_MAX_DAYS = 31;
// 직접 지정에서 고를 수 있는 가장 이른 날짜
export const MIN_CUSTOM_DATE = "2020-01-01";

const SEOUL_DATE_FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// 한국 날짜 "YYYY-MM-DD"의 0시. 모양이 다르거나 없는 날짜면 NaN
const seoulMidnight = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? Date.parse(`${date}T00:00:00+09:00`)
    : Number.NaN;

// 한국 날짜 "YYYY-MM-DD"에 days일을 더한 날짜. 잘못된 날짜면 format이 RangeError를 내므로 빈 문자열
export const addDays = (date: string, days: number) => {
  const time = seoulMidnight(date);
  return Number.isNaN(time)
    ? ""
    : SEOUL_DATE_FORMAT.format(new Date(time + days * DAY));
};

// 오늘 한국 날짜 "YYYY-MM-DD"
export const seoulToday = () => SEOUL_DATE_FORMAT.format(new Date());

// ISO 시각의 한국 날짜 "YYYY-MM-DD"
export const toSeoulDate = (value: string) =>
  SEOUL_DATE_FORMAT.format(new Date(value));

// 고른 날짜(한국 시각) 시작일 0시부터 끝 날짜 다음 날 0시 전까지.
// 날짜가 잘못됐거나 순서가 뒤집혔거나 31일을 넘으면 null (서버가 400으로 막는 조건)
export function createDateRange(fromDate: string, toDate: string) {
  const from = seoulMidnight(fromDate);
  const to = seoulMidnight(toDate) + DAY;
  if (
    Number.isNaN(from) ||
    Number.isNaN(to) ||
    from >= to ||
    to - from > CUSTOM_MAX_DAYS * DAY
  ) {
    return null;
  }
  return { from: new Date(from).toISOString(), to: new Date(to).toISOString() };
}

const SEOUL_FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

// "2026-11-20T04:05:12Z" 처럼 끝에 Z나 +09:00 같은 오프셋이 붙어 있는지
const HAS_OFFSET = /(Z|[+-]\d{2}(:?\d{2})?)$/i;

// 오프셋이 있으면 브라우저 시간대와 상관없이 한국 시각으로 바꿔 "YYYY-MM-DD HH:mm:ss"로,
// 오프셋이 없으면 이미 한국 시각으로 보고 그대로 모양만 바꿈
export function formatCalledAt(value: string) {
  if (HAS_OFFSET.test(value)) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      const parts = Object.fromEntries(
        SEOUL_FORMAT.formatToParts(date).map((part) => [part.type, part.value]),
      );
      return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second}`;
    }
  }
  return value.slice(0, 19).replace("T", " ");
}

const toIdText = (id: number | null) => (id === null ? null : String(id));

function toUsageLog(response: UsageLogResponse): UsageLog {
  return {
    id: String(response.id),
    calledAt: formatCalledAt(response.occurredAt),
    method: response.method,
    route: response.route,
    status: response.status,
    durationMs: response.durationMs,
    projectId: toIdText(response.projectId),
    userId: toIdText(response.userId),
    projectName: response.projectName,
    applicantName: response.applicantName,
    keyPrefix: response.keyPrefix,
    errorCode: response.errorCode,
    accessLevel: response.accessLevel,
  };
}

export async function fetchUsageLog(
  id: string,
  signal?: AbortSignal,
): Promise<UsageLogDetail> {
  const response = await api.get<UsageLogDetailResponse>(
    `/admin/api-usage-logs/${encodeURIComponent(id)}`,
    { signal },
  );
  return {
    ...toUsageLog(response),
    applicantUsername: response.applicantUsername,
    field: response.field,
    applicationId: toIdText(response.applicationId),
  };
}

// 최근 N일을 지금 기준 from ~ to로 만듦. 검색할 때마다 새로 만들어 새 기록도 포함되게 함
export function createUsageLogRange(period: string) {
  const to = new Date();
  const from = new Date(to.getTime() - PERIOD_DAYS[period] * DAY);
  return { from: from.toISOString(), to: to.toISOString() };
}

export async function fetchUsageLogs(
  query: UsageLogQuery,
  signal?: AbortSignal,
): Promise<UsageLogPage> {
  const params = new URLSearchParams({
    from: query.from,
    to: query.to,
    page: String(query.page),
    size: String(PAGE_SIZE),
  });
  if (query.method !== "all") params.set("method", query.method);
  if (Object.hasOwn(STATUS_GROUP_LABELS, query.status)) {
    params.set("statusGroup", query.status);
  } else if (query.status !== "all") {
    params.set("status", query.status);
  }
  // 서버는 빈 문자열 · 공백만 있는 검색어를 400으로 막으므로 그런 값은 보내지 않음
  const apiSearch = query.api.trim();
  if (apiSearch) params.set("api", apiSearch);
  if (query.field !== "all") params.set("field", query.field);
  if (query.level !== "all") params.set("level", query.level);
  if (query.projectId) params.set("projectId", query.projectId);
  if (query.userId) params.set("userId", query.userId);
  const response = await api.get<UsageLogListResponse>(
    `/admin/api-usage-logs?${params}`,
    { signal },
  );
  return {
    logs: response.content.map(toUsageLog),
    page: response.page,
    totalCount: response.totalCount,
    totalPage: response.totalPage,
  };
}

// 권한이 없으면 서버 문구 대신 알기 쉬운 문구, 그 밖에는 공지 화면과 같은 처리
export const usageLogErrorMessage = (error: unknown, fallback: string) =>
  error instanceof ApiError && error.status === 403
    ? "사용 기록을 볼 권한이 없습니다."
    : errorMessage(error, fallback);
