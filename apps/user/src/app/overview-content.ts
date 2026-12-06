import type {
  DocTableColumn,
  InfoListItem,
  StepCard,
} from "../components";
import { API_BASE_URL } from "../lib/api";

// 문서 Overview 페이지 내용 (명세 확정 시 이 파일만 수정)

export const OVERVIEW_BADGES = ["REST", "JSON"];

export const OVERVIEW_TITLE = "XQUARE DSM Open API";

export const OVERVIEW_LEAD =
  "대덕소프트웨어마이스터고등학교의 학생, 동아리, 교직원, 학사 일정, 자습감독, 급식, 시간표 정보를 조회하는 REST API입니다. 공개 API(급식 · 시간표)는 API 키도 로그인도 없이 호출할 수 있고, 교내 · 제한 API는 활용신청으로 발급받은 프로젝트의 API 키로 호출합니다.";

export const QUICK_START_CODES = [
  {
    label: "급식 조회 (공개 · API 키 없이 호출)",
    lines: [
      `curl "${API_BASE_URL.replace(/\/+$/, "")}/meals?startDate=2026-09-01&finishDate=2026-09-03"`,
    ],
  },
];

export const AUTH_INFO: InfoListItem[] = [
  // 앱이 실제로 부르는 서버 (NEXT_PUBLIC_API_BASE_URL, 없으면 스테이징)
  { label: "Base URL", value: API_BASE_URL, isCode: true },
  {
    label: "인증 방식",
    value:
      "공개(급식 · 시간표): 없음 — API 키도 로그인도 없이 호출합니다. 교내 · 제한: API 키",
  },
  {
    label: "키 발급",
    value:
      "프로젝트의 첫 활용신청 때 바로 발급됩니다. 제한 분야도 키는 바로 발급되지만, 그 분야는 관리자 승인 후에 호출할 수 있습니다.",
  },
  {
    label: "요청 헤더",
    value: "X-API-KEY: {apiKey} (교내 · 제한 API만)",
    isCode: true,
  },
  { label: "유효기간", value: "발급일부터 60일" },
  {
    label: "키 갱신",
    value:
      "마이페이지 → 프로젝트의 [키 갱신] (이메일 인증 후 그 프로젝트 키의 만료일을 오늘부터 60일로 · 키 값은 그대로)",
  },
  {
    label: "키 보관",
    value:
      "서버에서만 쓰세요. 프론트엔드(브라우저) 코드에 넣으면 누구나 키를 볼 수 있습니다.",
  },
];

export const AUTH_ERROR_RESPONSE_LINES = [
  "{",
  '  "code": "INVALID_API_KEY",',
  '  "message": "API 키가 없거나 유효하지 않습니다."',
  "}",
];

export const ENDPOINT_COLUMNS: DocTableColumn[] = [
  { key: "category", label: "구분", width: 110, variant: "strong" },
  { key: "method", label: "Method", width: 90, variant: "accent" },
  { key: "path", label: "Endpoint", width: 240, variant: "code" },
  { key: "description", label: "기능", variant: "muted" },
];

// 백엔드 Swagger 기준 데이터 조회 API. 활용신청한 프로젝트의 키(X-API-KEY)로 호출
export const ENDPOINT_ROWS = [
  {
    category: "급식",
    method: "GET",
    path: "/meals",
    description:
      "기간(startDate~finishDate, 최대 92일)의 급식을 조회합니다. 생략하면 이번 달입니다.",
  },
  {
    category: "급식",
    method: "GET",
    path: "/meals/{mealId}",
    description: "급식 1건을 id로 조회합니다.",
  },
  {
    category: "시간표",
    method: "GET",
    path: "/timetables",
    description:
      "학급(grade, classNum)의 한 주 시간표를 조회합니다. date를 생략하면 이번 주입니다.",
  },
  {
    category: "일정",
    method: "GET",
    path: "/schedules",
    description:
      "기간(startDate~finishDate, 최대 92일)의 학사 일정을 조회합니다.",
  },
  {
    category: "일정",
    method: "GET",
    path: "/schedules/{scheduleId}",
    description: "일정 1건을 id로 조회합니다.",
  },
  {
    category: "동아리",
    method: "GET",
    path: "/clubs",
    description: "동아리명, 구성원, 교실, 담당 선생님으로 동아리를 검색합니다.",
  },
  {
    category: "동아리",
    method: "GET",
    path: "/clubs/{clubId}",
    description: "동아리 1건을 id로 조회합니다.",
  },
  {
    category: "교직원",
    method: "GET",
    path: "/teachers",
    description: "이름, 담당 학급, 과목, 교무실로 교직원 목록을 조회합니다.",
  },
  {
    category: "교직원",
    method: "GET",
    path: "/teachers/{teacherId}",
    description: "교직원 1명을 id로 조회합니다.",
  },
  {
    category: "자습 감독",
    method: "GET",
    path: "/study-supervisors",
    description:
      "기간(startDate~finishDate, 최대 92일)의 날짜별 자습 감독 배정을 조회합니다.",
  },
  {
    category: "자습 감독",
    method: "GET",
    path: "/study-supervisors/day",
    description: "하루(date)의 층별 자습 감독 배정을 조회합니다.",
  },
  {
    category: "학생",
    method: "GET",
    path: "/students",
    description: "이름, 학년, 반으로 학생 목록을 조회합니다.",
  },
  {
    category: "학생",
    method: "GET",
    path: "/students/{studentId}",
    description: "학생 1명을 id로 조회합니다.",
  },
];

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

export const ERROR_CODE_COLUMNS: DocTableColumn[] = [
  { key: "code", label: "코드", width: 260, variant: "accent" },
  { key: "status", label: "HTTP Status", width: 130 },
  { key: "description", label: "설명", variant: "muted" },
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
    code: "TIMETABLE_UNAVAILABLE",
    status: "503",
    description:
      "나이스에서 시간표를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.",
  },
];

export const ACCESS_LEVELS: InfoListItem[] = [
  {
    label: "USER",
    value:
      "활용신청해 승인된 분야의 조회 API를 프로젝트의 API 키로 호출합니다. 공개 분야(급식 · 시간표)는 신청하지 않아도 키 없이 호출할 수 있고, 교내 분야(일정 · 자습 감독 · 동아리)는 이메일 인증 후 자동 승인, 제한 분야(학생 · 교직원 — 개인정보가 들어가거나 민감한 데이터)는 관리자 승인 후 쓸 수 있습니다.",
  },
  {
    label: "ADMIN",
    value:
      "데이터 관리자 화면에서만 씁니다. 등록, 수정, 삭제 계열이 여기에 속하며 API 키로는 호출할 수 없습니다.",
  },
  {
    label: "ALL",
    value:
      "이메일 인증이나 승인은 물론 API 키도 로그인도 없이 호출할 수 있는 공개 API입니다. 급식 · 시간표 조회가 여기에 속합니다.",
  },
];

export const GETTING_STARTED_STEPS: StepCard[] = [
  {
    title: "회원가입 후 로그인",
    description:
      "학교 이메일(@dsm.hs.kr)로 가입하고 로그인합니다. 활용신청은 로그인 후 이용할 수 있습니다.",
    links: [
      { label: "회원가입", href: "/signup" },
      { label: "로그인", href: "/login" },
    ],
  },
  {
    title: "활용신청",
    description:
      "사용할 분야를 활용신청합니다. 공개 분야(급식 · 시간표)는 신청하지 않아도 키 없이 호출할 수 있고, 교내 분야는 이메일 인증 후 자동 승인되며, 제한 분야는 사용 용도를 자세히 적으면 관리자가 보고 승인합니다. 프로젝트의 첫 신청 때 API 키가 바로 발급되며(제한 분야도 같습니다), 키는 이때만 전체가 표시되니 복사해 보관합니다.",
    links: [{ label: "활용신청 하러 가기", href: "/apply/meal" }],
  },
  {
    title: "헤더에 API 키 실어 호출",
    description:
      "X-API-KEY: {apiKey} 헤더를 붙여 서버에서 호출합니다. 키는 60일마다 마이페이지에서 갱신하고(키 값은 그대로), 잃어버리면 이메일 인증 후 재발급합니다. 재발급해도 신청한 분야는 그대로입니다.",
  },
];

export const META_INFO: InfoListItem[] = [
  { label: "서비스명", value: "XQUARE DSM Open API" },
  { label: "담당자", value: "XQUARE" },
  { label: "기준일", value: "2026-08-26" },
];
