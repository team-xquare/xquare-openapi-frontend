import type { InfoListItem } from "../components";
import { API_BASE_URL } from "../lib/api";
import {
  ENDPOINT_ACCESS_LABELS,
  ENDPOINT_GROUPS,
  type EndpointAccess,
} from "./all-content";

// 문서 Overview 페이지 내용 (명세 확정 시 이 파일만 수정)

export const OVERVIEW_TITLE = "XQUARE DSM Open API";

// 오른쪽 '이 페이지' 목차 (id는 각 섹션의 id)
export const OVERVIEW_TOC = [
  { id: "access", label: "API 등급" },
  { id: "quick-start", label: "빠른 시작" },
  { id: "auth", label: "인증" },
  { id: "endpoints", label: "엔드포인트" },
  { id: "response-format", label: "응답 형식" },
  { id: "error-codes", label: "오류 코드" },
  { id: "meta", label: "메타 정보" },
];

export const OVERVIEW_LEAD =
  "대덕소프트웨어마이스터고등학교의 학생 · 동아리 · 교직원 · 일정 · 자습감독 · 급식 · 시간표 정보를 조회하는 REST API입니다. 분야마다 등급이 있고, 신청하면 프로젝트의 API 키로 호출합니다.";

// 제목 아래 핵심 정보 카드
export const HERO_INFO: InfoListItem[] = [
  // 앱이 실제로 부르는 서버 (NEXT_PUBLIC_API_BASE_URL, 없으면 스테이징)
  { label: "Base URL", value: API_BASE_URL, isCode: true },
  { label: "요청 헤더", value: "X-API-Key: {apiKey}", isCode: true },
  { label: "키 유효기간", value: "발급일부터 60일" },
];

export const QUICK_START_STEPS = [
  {
    title: "프로젝트를 만들고 분야를 신청해요",
    description:
      "프로젝트는 API 키 하나를 같이 쓰는 단위예요. API 목록에서 쓸 분야의 [신청하기]를 눌러 프로젝트를 고르거나 새로 만드세요.",
  },
  {
    title: "API 키를 받아요",
    description:
      "프로젝트의 첫 신청 때 키가 바로 발급돼요. 키는 이때만 전체가 보이니 복사해 두세요.",
  },
  {
    title: "키를 헤더에 담아 호출해요",
    description:
      "공개 분야는 신청하면 바로, 교내 · 제한 분야는 승인된 뒤에 호출할 수 있어요. 브라우저(프론트엔드) 코드에 넣으면 누구나 볼 수 있으니, 서버나 서버리스 함수를 거쳐 호출하세요.",
  },
];

export const QUICK_START_CODES = [
  {
    label: "급식 조회 (공개 · 신청한 프로젝트의 키로 호출)",
    lines: [
      `curl "${API_BASE_URL.replace(/\/+$/, "")}/meals?startDate=2026-09-01&finishDate=2026-09-03" \\`,
      `  -H "X-API-Key: {apiKey}"`,
    ],
  },
];

// Overview에서는 '마이페이지'를 마이페이지로 가는 링크로 보여 줌
export const KEY_RENEW = {
  label: "키 갱신",
  linkLabel: "마이페이지",
  href: "/mypage",
  description:
    " → 프로젝트의 [키 갱신] (이메일 인증 후 그 프로젝트 키의 만료일을 오늘부터 60일로 · 키 값은 그대로)",
};

// Base URL · 요청 헤더 · 유효기간은 머리의 HERO_INFO에 있음
export const AUTH_INFO: InfoListItem[] = [
  {
    label: "인증 방식",
    value:
      "API 키 (X-API-Key 헤더) — 공개는 신청하면 바로, 교내 · 제한은 승인된 뒤에 호출할 수 있어요.",
  },
  {
    label: "키 발급",
    value:
      "프로젝트의 첫 활용신청 때 바로 발급돼요. 제한 분야도 키는 바로 나오지만 관리자 승인 뒤에 호출할 수 있어요.",
  },
  {
    label: KEY_RENEW.label,
    value: `${KEY_RENEW.linkLabel}${KEY_RENEW.description}`,
  },
  {
    label: "401 응답",
    value: "INVALID_API_KEY — API 키가 없거나 유효하지 않아요.",
  },
];

// 백엔드 Swagger 기준 데이터 조회 API. groupId는 ENDPOINT_GROUPS의 id
export const ENDPOINT_ROWS = [
  {
    groupId: "meal",
    method: "GET",
    path: "/meals",
    description:
      "기간(startDate~finishDate, 최대 92일)의 급식을 조회합니다. 생략하면 이번 달입니다.",
  },
  {
    groupId: "meal",
    method: "GET",
    path: "/meals/{mealId}",
    description: "급식 1건을 id로 조회합니다.",
  },
  {
    groupId: "timetable",
    method: "GET",
    path: "/timetables",
    description:
      "학급(grade, classNum)의 한 주 시간표를 조회합니다. date를 생략하면 이번 주입니다.",
  },
  {
    groupId: "schedule",
    method: "GET",
    path: "/schedules",
    description:
      "기간(startDate~finishDate, 최대 92일)의 학사 일정을 조회합니다.",
  },
  {
    groupId: "schedule",
    method: "GET",
    path: "/schedules/{scheduleId}",
    description: "일정 1건을 id로 조회합니다.",
  },
  {
    groupId: "club",
    method: "GET",
    path: "/clubs",
    description: "동아리명, 구성원, 교실, 담당 선생님으로 동아리를 검색합니다.",
  },
  {
    groupId: "club",
    method: "GET",
    path: "/clubs/{clubId}",
    description: "동아리 1건을 id로 조회합니다.",
  },
  {
    groupId: "teacher",
    method: "GET",
    path: "/teachers",
    description: "이름, 담당 학급, 과목, 교무실로 교직원 목록을 조회합니다.",
  },
  {
    groupId: "teacher",
    method: "GET",
    path: "/teachers/{teacherId}",
    description: "교직원 1명을 id로 조회합니다.",
  },
  {
    groupId: "supervisor",
    method: "GET",
    path: "/study-supervisors",
    description:
      "기간(startDate~finishDate, 최대 92일)의 날짜별 자습 감독 배정을 조회합니다.",
  },
  {
    groupId: "supervisor",
    method: "GET",
    path: "/study-supervisors/day",
    description: "하루(date)의 층별 자습 감독 배정을 조회합니다.",
  },
  {
    groupId: "student",
    method: "GET",
    path: "/students",
    description: "이름, 학년, 반으로 학생 목록을 조회합니다.",
  },
  {
    groupId: "student",
    method: "GET",
    path: "/students/{studentId}",
    description: "학생 1명을 id로 조회합니다.",
  },
];

// 엔드포인트 섹션은 분야별 한 행 (분야 순서 · 등급은 ENDPOINT_GROUPS)
export const ENDPOINT_SECTIONS = ENDPOINT_GROUPS.map((group) => ({
  ...group,
  rows: ENDPOINT_ROWS.filter((row) => row.groupId === group.id),
}));

export const RESPONSE_FORMAT_CODES = [
  {
    label: "목록 — GET /students (학생 · 교직원 · 동아리)",
    lines: [
      "{",
      '  "content": [',
      "    {",
      '      "id": 1,',
      '      "studentNumber": 2315,',
      '      "grade": 2,',
      '      "classNum": 3,',
      '      "number": 15,',
      '      "name": "홍길동",',
      '      "birthDate": "2009-07-28",',
      '      "email": "hong@dsm.hs.kr",',
      '      "club": { "id": 1, "name": "DMS", "logo": "image.png", "logoUrl": "/clubs/1/logo" }',
      "    }",
      "  ],",
      '  "page": 0,',
      '  "size": 20,',
      '  "totalCount": 1,',
      '  "totalPage": 1',
      "}",
    ],
  },
  {
    label: "급식 — GET /meals",
    lines: [
      "{",
      '  "startDate": "2026-09-01",',
      '  "finishDate": "2026-09-03",',
      '  "meals": [',
      "    {",
      '      "id": 1,',
      '      "date": "2026-09-01",',
      '      "breakfast": ["볶음밥", "미역국"],',
      '      "lunch": ["백미밥", "된장찌개"],',
      '      "dinner": ["카레라이스"],',
      '      "noMeal": false',
      "    }",
      "  ],",
      '  "totalCount": 1',
      "}",
    ],
  },
  {
    label: "오류 — 모든 API 공통",
    lines: [
      "{",
      '  "code": "INVALID_INPUT",',
      '  "message": "요청 값이 올바르지 않습니다."',
      "}",
    ],
  },
];

export const ERROR_CODE_ROWS = [
  {
    code: "INVALID_INPUT",
    status: "400",
    description:
      "요청 값이 올바르지 않습니다. 날짜 형식이 틀렸거나 학년 · 반 같은 값이 범위를 벗어난 경우입니다. message에 어떤 값이 문제인지 함께 담깁니다.",
  },
  {
    code: "INVALID_DATE_RANGE",
    status: "400",
    description:
      "조회 기간이 올바르지 않습니다. finishDate가 startDate보다 이르거나 기간이 92일을 넘는 경우입니다.",
  },
  {
    code: "SCHEDULE_LIST_LIMIT_EXCEEDED",
    status: "400",
    description:
      "조회 기간의 일정이 500건을 넘습니다. 하루에 500건을 넘는 날짜는 목록으로 조회할 수 없습니다. 기간을 나눠 조회해 주세요.",
  },
  {
    code: "INVALID_API_KEY",
    status: "401",
    description:
      "API 키가 없거나 유효하지 않습니다. 재발급한 경우 새 키로 바꿔 주세요.",
  },
  {
    code: "API_KEY_EXPIRED",
    status: "401",
    description:
      "API 키의 유효기간이 지났습니다. 마이페이지에서 키를 갱신해 주세요.",
  },
  {
    code: "API_KEY_FIELD_FORBIDDEN",
    status: "403",
    description:
      "승인되지 않은 분야의 API를 호출했습니다. 신청하지 않았거나, 관리자 승인 대기 중이거나, 반려된 분야입니다. 제한 분야는 키가 먼저 발급돼도 관리자 승인 전에는 호출할 수 없습니다. 마이페이지에서 신청 상태를 확인하세요.",
  },
  {
    code: "*_NOT_FOUND",
    status: "404",
    description: "요청한 데이터가 없습니다. 예: STUDENT_NOT_FOUND",
  },
  {
    code: "INTERNAL_SERVER_ERROR",
    status: "500",
    description:
      "서버 내부 오류입니다. 잠시 후 다시 시도해 주세요. 계속되면 문의해 주세요.",
  },
  {
    code: "TIMETABLE_UNAVAILABLE",
    status: "503",
    description:
      "나이스에서 시간표를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.",
  },
];

const API_TIER_GUIDES: Record<
  EndpointAccess,
  { description: string; steps: string[] }
> = {
  public: {
    description: "이메일 인증 · 승인 없이 신청하면 바로 키로 호출해요.",
    steps: ["활용신청", "바로 사용"],
  },
  school: {
    description: "이메일 인증 후 자동 승인돼요. 사용 목적은 꼭 적어야 해요.",
    steps: ["활용신청 · 사용 목적", "이메일 인증", "자동 승인 → 사용"],
  },
  restricted: {
    description:
      "개인정보가 들어간 데이터예요. 사용 목적을 자세히 적고 관리자가 승인해요.",
    steps: ["활용신청 · 사용 목적 상세", "이메일 인증", "관리자 승인 → 사용"],
  },
};

// 등급별 분야는 ENDPOINT_GROUPS의 access를 그대로 따름
export const API_TIERS = (
  Object.keys(API_TIER_GUIDES) as EndpointAccess[]
).map((access) => ({
  access,
  label: ENDPOINT_ACCESS_LABELS[access],
  fields: ENDPOINT_GROUPS.filter((group) => group.access === access).map(
    (group) => group.title,
  ),
  ...API_TIER_GUIDES[access],
}));

export const META_INFO: InfoListItem[] = [
  { label: "서비스명", value: "XQUARE DSM Open API" },
  { label: "담당자", value: "XQUARE" },
  { label: "기준일", value: "2026-12-06" },
];
