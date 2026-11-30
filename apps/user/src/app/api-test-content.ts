import { API_BASE_URL } from "../lib/api";

export type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

export const HTTP_METHODS: HttpMethod[] = ["GET", "POST", "PATCH", "DELETE"];

// 신청이나 키 없이 호출할 수 있는 공개 API(급식)를 기본 요청으로 둠
export const DEFAULT_REQUEST: { method: HttpMethod; url: string } = {
  method: "GET",
  url: `${API_BASE_URL.replace(/\/+$/, "")}/meals`,
};

// 기본 예시(GET /meals)에서 입력받는 쿼리 파라미터 (Swagger MealSearchRequest 기준, 둘 다 비우면 이번 달)
export const QUERY_FIELDS = [
  { key: "startDate", placeholder: "시작일 (예: 2026-11-01)" },
  { key: "finishDate", placeholder: "종료일 (예: 2026-11-30)" },
];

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
