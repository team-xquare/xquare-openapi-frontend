import { API_BASE_URL } from "../lib/api";

export type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

export const HTTP_METHODS: HttpMethod[] = ["GET", "POST", "PATCH", "DELETE"];

// 신청이나 키 없이 호출할 수 있는 공개 API(급식)를 기본 요청으로 둠
export const DEFAULT_REQUEST: { method: HttpMethod; url: string } = {
  method: "GET",
  url: `${API_BASE_URL.replace(/\/+$/, "")}/meals`,
};

export interface QueryField {
  key: string;
  placeholder: string;
}

// API마다 받는 쿼리 파라미터 (Swagger 기준). 경로가 같아야 입력칸을 보여 줌
const QUERY_FIELDS_BY_PATH: Record<string, QueryField[]> = {
  "/meals": [
    {
      key: "startDate",
      placeholder: "시작일 (예: 2026-11-01, 비우면 이번 달)",
    },
    { key: "finishDate", placeholder: "종료일 (예: 2026-11-30, 최대 92일)" },
  ],
  "/timetables": [
    { key: "grade", placeholder: "학년 (필수, 예: 2)" },
    { key: "classNum", placeholder: "반 (필수, 예: 3)" },
    { key: "date", placeholder: "날짜 (예: 2026-11-30, 비우면 이번 주)" },
  ],
  "/schedules": [
    { key: "startDate", placeholder: "시작일 (필수, 예: 2026-11-01)" },
    { key: "finishDate", placeholder: "종료일 (필수, 최대 92일)" },
  ],
  "/clubs": [
    { key: "name", placeholder: "동아리명 (부분 일치)" },
    { key: "member", placeholder: "구성원 이름" },
    { key: "room", placeholder: "교실 (예: ROOM_2_1)" },
    { key: "teacher", placeholder: "담당 선생님 이름" },
    { key: "page", placeholder: "페이지 (0부터)" },
    { key: "size", placeholder: "페이지 크기" },
  ],
  "/teachers": [
    { key: "name", placeholder: "이름" },
    { key: "grade", placeholder: "담당 학년" },
    { key: "classNum", placeholder: "담당 반" },
    { key: "subject", placeholder: "과목 (예: MATH)" },
    { key: "office", placeholder: "교무실 (부분 일치)" },
    { key: "page", placeholder: "페이지 (0부터)" },
    { key: "size", placeholder: "페이지 크기" },
  ],
  "/study-supervisors": [
    { key: "startDate", placeholder: "시작일 (필수, 예: 2026-11-01)" },
    { key: "finishDate", placeholder: "종료일 (필수, 최대 92일)" },
  ],
  "/study-supervisors/day": [
    { key: "date", placeholder: "날짜 (필수, 예: 2026-11-30)" },
  ],
  "/students": [
    { key: "name", placeholder: "이름 (부분 일치)" },
    { key: "grade", placeholder: "학년" },
    { key: "classNum", placeholder: "반" },
    { key: "page", placeholder: "페이지 (0부터)" },
    { key: "size", placeholder: "페이지 크기" },
  ],
};

// 모르는 경로면 주소에 이미 있는 쿼리만 입력칸으로 보여 줌
export const queryFieldsFor = (url: URL): QueryField[] => {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const known = QUERY_FIELDS_BY_PATH[path];
  if (known) return known;
  return [...new Set(url.searchParams.keys())].map((key) => ({
    key,
    placeholder: "",
  }));
};

// {studentId} 같은 경로 자리표시자는 인코딩하지 않고 보여 줌
export const displayPath = (url: URL) => {
  try {
    return decodeURI(url.pathname);
  } catch {
    return url.pathname;
  }
};

// 주소에 아직 채우지 않은 경로 자리표시자 (예: {studentId})
export const pathPlaceholders = (url: URL) =>
  displayPath(url).match(/\{[^}]+\}/g) ?? [];

export interface CallHistoryItem {
  id: string;
  method: HttpMethod;
  path: string;
  status: number;
  calledAt: string;
}

export interface ApiResponse {
  // 0이면 서버에 닿지 못한 것(네트워크·CORS 오류)
  status: number;
  statusText: string;
  duration: number;
  size: number;
  body: string;
  headers: string[];
  errorMessage?: string;
  // 응답 칩에 보여줄 오류 이름 (없으면 "연결 실패")
  errorLabel?: string;
}

// 상세 화면의 [API 테스트에서 열기]가 이 API로 요청 칸을 채워 둠
export const apiTestHref = (method: HttpMethod, path: string) =>
  `/api-test?${new URLSearchParams({
    method,
    url: `${API_BASE_URL.replace(/\/+$/, "")}${path}`,
  }).toString()}`;

// 링크로 받은 요청은 우리 API 서버 주소일 때만 채움
// (다른 주소를 채우면 입력한 API 키가 그쪽으로 전송될 수 있음)
export const readPrefilledRequest = (
  search: string,
): { method: HttpMethod; url: string } | null => {
  const params = new URLSearchParams(search);
  const method = params.get("method") as HttpMethod | null;
  const url = params.get("url");
  if (!method || !url || !HTTP_METHODS.includes(method)) return null;
  try {
    const allowed = new URL(API_BASE_URL).origin;
    return new URL(url).origin === allowed ? { method, url } : null;
  } catch {
    return null;
  }
};
