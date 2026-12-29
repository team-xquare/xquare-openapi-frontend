import { API_BASE_URL } from "../lib/api";

// 제공하는 API는 모두 조회(GET)뿐
export type HttpMethod = "GET";

export const HTTP_METHODS: HttpMethod[] = ["GET"];

// 신청하면 바로 쓸 수 있는 공개 API(급식)를 기본 요청으로 둠
export const DEFAULT_REQUEST: { method: HttpMethod; url: string } = {
  method: "GET",
  url: `${API_BASE_URL.replace(/\/+$/, "")}/meals`,
};

// 401 · 403 응답이 왔을 때 원본 JSON 위에 붙이는 짧은 풀이.
// 우리 API 서버로 보낸 요청일 때만 (다른 서버의 401 · 403에는 맞지 않는 말)
export const responseHintFor = (status: number, requestUrl = "") => {
  if (!requestUrl.startsWith(API_BASE_URL.replace(/\/+$/, ""))) return "";
  if (status === 401) {
    return "API 키가 없거나 올바르지 않거나 만료되었습니다. 키를 확인하거나 마이페이지에서 갱신해주세요.";
  }
  if (status === 403) {
    return "이 키의 프로젝트가 이 API의 분야를 신청하지 않았거나 아직 승인되지 않았습니다. 활용신청 후 다시 호출해주세요.";
  }
  return "";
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
    { key: "room", placeholder: "교실 이름 (예: 2-3, 세미나 2-3)" },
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
  // 요청을 보낸 주소 (응답 풀이가 우리 API 서버일 때만 나오게 함)
  requestUrl?: string;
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

// 필수 쿼리가 있는 목록 API는 바로 보낼 수 있게 기본값을 붙임.
// 날짜는 이번 달(서울 기준) 1일~말일, 시간표는 1학년 1반
export const withRequiredQuery = (path: string) => {
  const [year, month] = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
  })
    .format(new Date())
    .split("-");
  const lastDay = new Date(
    Date.UTC(Number(year), Number(month), 0),
  ).getUTCDate();
  const thisMonth = new URLSearchParams({
    startDate: `${year}-${month}-01`,
    finishDate: `${year}-${month}-${String(lastDay).padStart(2, "0")}`,
  });
  const query: Record<string, URLSearchParams> = {
    "/schedules": thisMonth,
    "/study-supervisors": thisMonth,
    "/timetables": new URLSearchParams({ grade: "1", classNum: "1" }),
  };
  return query[path] ? `${path}?${query[path].toString()}` : path;
};

// 신청 완료 화면의 [API 테스트 하러가기]가 발급된 키를 키 칸에 넘김.
// 주소에 키를 남기지 않도록 이 탭의 메모리로만 넘기고, 한 번 읽으면 지움.
// 넘길 때의 주소(href)로 들어왔을 때만 키를 돌려줌 (다른 경로로 연 API 테스트에는 채우지 않음)
let handedOff: { apiKey: string; href: string } | null = null;

export const handOffApiTestKey = (apiKey: string, href: string) => {
  handedOff = { apiKey, href };
};

export const consumeApiTestKey = (pathAndSearch: string) => {
  const current = handedOff;
  handedOff = null;
  return current?.href === pathAndSearch ? current.apiKey : null;
};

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
