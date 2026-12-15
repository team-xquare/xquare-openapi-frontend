import type { InfoListItem } from "../components";
import type { ApiField } from "@/lib/projects-api";
import type { HttpMethod } from "./api-test-content";

export interface ApiResponseExample {
  code: string;
  description: string;
  example: string[];
}

export interface ApiDetail {
  // ENDPOINT_GROUPS의 id (상세 경로 /{category}/{id})
  category: string;
  id: string;
  title: string;
  badges: string[];
  basicInfo: InfoListItem[];
  detailInfo: InfoListItem[];
  // 분야마다 다른 이용 조건 (접근 단계 · 승인 방식 · 활용신청 단위)
  accessInfo: InfoListItem[];
  // 활용신청 분야. 내 신청 상태를 찾는 데 씀 (아직 신청 분야가 없는 API면 없음)
  field?: ApiField;
  parameters: InfoListItem[];
  responses: ApiResponseExample[];
  // [API 테스트에서 열기]로 API 테스트 화면에 채워 둘 요청
  test: {
    method: HttpMethod;
    path: string;
  };
}

// 모든 API에 같은 이용 조건 (분야별 조건은 ApiDetail.accessInfo)
export const API_LICENSE_INFO: InfoListItem[] = [
  { label: "이용허락범위", value: "이용허락범위 제한 없음" },
];

// ── 학생 조회 외 상세의 공통 조각 (백엔드 develop 기준) ──

const DETAIL_BASE_DATE = "2026-12-04";

const FIELD_NAMES: Record<ApiField, string> = {
  STUDENT: "학생",
  TEACHER: "교직원",
  CLUB: "동아리",
  SCHEDULE: "일정",
  STUDY_SUPERVISOR: "자습감독",
  MEAL: "급식",
  TIMETABLE: "시간표",
};

type Level = "public" | "school" | "restricted";

const accessInfoFor = (
  level: Level,
  name: string,
  hasApplyPage: boolean,
): InfoListItem[] => {
  const [stage, approval, unit] = {
    public: [
      "공개 API — 활용신청하면 승인 없이 바로 호출할 수 있습니다.",
      "승인 없음",
      `${name} 분야 (공개) — 프로젝트에서 ${name} 분야를 신청하면 이 API를 그 프로젝트의 API 키로 바로 호출할 수 있습니다.`,
    ],
    school: [
      "교내 API — 이메일 인증 후 자동 승인되면 호출할 수 있습니다.",
      "자동 승인 (교내 API · 이메일 인증)",
      `${name} 분야 (교내) — 프로젝트에서 ${name} 분야를 신청하면 이 API를 그 프로젝트의 API 키로 호출할 수 있습니다.`,
    ],
    restricted: [
      "제한 API — 개인정보가 들어갔거나 민감한 데이터라 관리자 승인이 있어야 호출할 수 있습니다.",
      "관리자 승인 (제한 API · 이메일 인증 후 관리자가 사용 목적을 보고 승인)",
      `${name} 분야 (제한) — 프로젝트에서 ${name} 분야를 신청해 승인되면 이 API를 그 프로젝트의 API 키로 호출할 수 있습니다.`,
    ],
  }[level];

  return [
    { label: "접근 단계", value: stage },
    { label: "승인 방식", value: approval },
    {
      label: "활용신청 단위",
      value: hasApplyPage
        ? unit
        : `${name} 분야 — 활용신청 화면은 준비 중입니다.`,
    },
  ];
};

const jsonLines = (value: unknown) =>
  JSON.stringify(value, null, 2).split("\n");

const errorResponse = (
  code: string,
  errorCode: string,
  message: string,
  description = message,
): ApiResponseExample => ({
  code,
  description: `${errorCode} — ${description}`,
  example: jsonLines({ code: errorCode, message }),
});

const INVALID_INPUT = errorResponse(
  "400",
  "INVALID_INPUT",
  "요청 값이 올바르지 않습니다.",
  "필수 값이 없거나 형식 · 범위가 올바르지 않습니다.",
);

const INVALID_DATE_RANGE = errorResponse(
  "400",
  "INVALID_DATE_RANGE",
  "조회 기간이 올바르지 않습니다.",
  "종료일이 시작일보다 이르거나 조회 기간이 92일을 넘습니다. 날짜가 없거나 형식이 틀리면 INVALID_INPUT입니다.",
);

const INVALID_DATE_INPUT = errorResponse(
  "400",
  "INVALID_INPUT",
  "요청 값이 올바르지 않습니다.",
  "날짜가 없거나 형식이 올바르지 않거나 1000-01-01~9999-12-31 범위 밖입니다.",
);

const keyErrors = (name: string, level: Level): ApiResponseExample[] => [
  {
    code: "401",
    description:
      "INVALID_API_KEY — API 키가 없거나 유효하지 않습니다. API_KEY_EXPIRED — API 키의 유효기간이 지났습니다. 마이페이지에서 키를 갱신해 주세요.",
    example: jsonLines({
      code: "INVALID_API_KEY",
      message: "API 키가 없거나 유효하지 않습니다.",
    }),
  },
  errorResponse(
    "403",
    "API_KEY_FIELD_FORBIDDEN",
    "API 키에 승인되지 않은 분야입니다. 해당 분야를 신청해 승인을 받아 주세요.",
    level === "restricted"
      ? `${name} 분야가 아직 승인되지 않았습니다. 신청하지 않았거나, 관리자 승인 대기 중이거나, 반려된 경우입니다.`
      : `이 API 키의 프로젝트가 ${name} 분야를 신청하지 않았습니다.`,
  ),
];

interface DetailSpec {
  category: string;
  field: ApiField;
  level: Level;
  id: string;
  title: string;
  subCategory: string;
  description: string;
  constraint: string;
  parameters: InfoListItem[];
  fields: string;
  example: unknown;
  errors?: ApiResponseExample[];
  path: string;
}

const createDetail = (spec: DetailSpec): ApiDetail => {
  const name = FIELD_NAMES[spec.field];

  return {
    category: spec.category,
    field: spec.field,
    id: spec.id,
    title: spec.title,
    badges: ["JSON"],
    basicInfo: [
      { label: "OpenAPI 명", value: spec.title },
      { label: "분류", value: `${name} > ${spec.subCategory}` },
      { label: "담당자", value: "XQUARE" },
    ],
    detailInfo: [
      { label: "설명", value: spec.description },
      { label: "API 유형", value: "REST", isHalf: true },
      { label: "데이터 포맷", value: "JSON", isHalf: true },
      { label: "제약조건", value: spec.constraint, isHalf: true },
      { label: "기준일", value: DETAIL_BASE_DATE, isHalf: true },
    ],
    // 시간표는 아직 신청서가 없음
    accessInfo: accessInfoFor(spec.level, name, spec.field !== "TIMETABLE"),
    parameters: spec.parameters,
    responses: [
      {
        code: "200",
        description: `OK — ${spec.fields}`,
        example: jsonLines(spec.example),
      },
      ...(spec.errors ?? []),
      ...(spec.level === "public" ? [] : keyErrors(name, spec.level)),
    ],
    test: { method: "GET", path: spec.path },
  };
};

const query = (label: string, type: string, text: string): InfoListItem => ({
  label,
  value: `${type} (Query) · ${text}`,
});

const pathId = (label: string, text: string): InfoListItem => ({
  label,
  value: `LONG (Path) · ${text} 예: 1`,
});

const PAGE_PARAMETERS = [
  query("page", "INTEGER", "선택. 페이지 번호(0부터)입니다."),
  query("size", "INTEGER", "선택. 한 페이지에 담을 개수(1~100)입니다."),
];

const RANGE_PARAMETERS = [
  query("startDate", "DATE", "필수. 조회 시작일입니다. 예: 2026-11-01"),
  query(
    "finishDate",
    "DATE",
    "필수. 조회 종료일입니다(시작일 포함 최대 92일).",
  ),
];

const pageOf = (item: unknown) => ({
  content: [item],
  page: 0,
  size: 20,
  totalCount: 1,
  totalPage: 1,
});

const MEAL_EXAMPLE = {
  id: 1,
  date: "2026-12-04",
  breakfast: ["쌀밥", "미역국"],
  lunch: ["카레라이스", "배추김치"],
  dinner: ["비빔밥"],
  noMeal: false,
};

const SCHEDULE_EXAMPLE = {
  id: 1,
  date: "2026-09-07",
  endDate: "2026-09-07",
  title: "개교기념일",
  content: null,
  source: "SCHOOL",
};

const CLUB_EXAMPLE = {
  id: 1,
  name: "DMS",
  logo: "image.png",
  logoUrl: "/clubs/1/logo",
  room: "ROOM_2_1",
  manager: { id: 1, studentNumber: 2315, name: "홍길동" },
  member: [{ id: 1, studentNumber: 2315, name: "홍길동" }],
  teacher: { id: 1, name: "김선생" },
};

const CLUB_SUMMARY_EXAMPLE = {
  id: 1,
  name: "DMS",
  logo: "image.png",
  logoUrl: "/clubs/1/logo",
};

const TEACHER_EXAMPLE = {
  id: 1,
  name: "김선생",
  grade: 2,
  classNum: 3,
  subject: "JAVA",
  office: "본관 교무실",
  isManager: false,
  position: "ACADEMIC_AFFAIRS",
  club: CLUB_SUMMARY_EXAMPLE,
};

const SUPERVISION_EXAMPLE = {
  id: 1,
  date: "2026-11-30",
  supervisors: [
    { floor: 2, teacher: { teacherId: 1, name: "김선생" } },
    { floor: 3, teacher: null },
  ],
};

const STUDENT_EXAMPLE = {
  id: 1,
  studentNumber: 2315,
  grade: 2,
  classNum: 3,
  number: 15,
  name: "홍길동",
  birthDate: "2009-07-28",
  email: "hong@dsm.hs.kr",
  club: CLUB_SUMMARY_EXAMPLE,
};

const SUBJECTS = "MATH, ALGEBRA, ENGLISH, JAVA, MUSIC";

export const API_DETAILS: ApiDetail[] = [
  createDetail({
    category: "meal",
    field: "MEAL",
    level: "public",
    id: "get-meals",
    title: "월간 급식 조회",
    subCategory: "급식 정보",
    description:
      "기간의 급식 목록을 날짜 순으로 조회합니다. 두 날짜를 모두 생략하면 이번 달 1일부터 말일까지입니다.",
    constraint: "조회 기간 최대 92일",
    parameters: [
      query(
        "startDate",
        "DATE",
        "선택. 생략하면 finishDate가 속한 달(없으면 이번 달)의 1일입니다.",
      ),
      query(
        "finishDate",
        "DATE",
        "선택. 생략하면 startDate가 속한 달(없으면 이번 달)의 말일입니다.",
      ),
    ],
    fields:
      "startDate, finishDate, meals, totalCount를 반환합니다. 급식이 없는 날로 표시된 날짜는 noMeal이 true이고 세 끼가 빈 배열입니다.",
    example: {
      startDate: "2026-12-01",
      finishDate: "2026-12-31",
      meals: [MEAL_EXAMPLE],
      totalCount: 1,
    },
    errors: [
      INVALID_DATE_RANGE,
      errorResponse(
        "400",
        "INVALID_INPUT",
        "요청 값이 올바르지 않습니다.",
        "날짜 형식이 올바르지 않거나 1000-01-01~9999-12-31 범위 밖입니다.",
      ),
    ],
    path: "/meals",
  }),
  createDetail({
    category: "meal",
    field: "MEAL",
    level: "public",
    id: "get-meal",
    title: "급식 조회",
    subCategory: "급식 정보",
    description: "급식 id로 단건 조회합니다.",
    constraint: "급식이 없는 날은 noMeal이 true",
    parameters: [pathId("mealId", "조회할 급식 정보의 id입니다.")],
    fields: "id, date, breakfast, lunch, dinner, noMeal을 반환합니다.",
    example: MEAL_EXAMPLE,
    errors: [
      INVALID_INPUT,
      errorResponse("404", "MEAL_NOT_FOUND", "존재하지 않는 급식 정보입니다."),
    ],
    path: "/meals/{mealId}",
  }),
  createDetail({
    category: "timetable",
    field: "TIMETABLE",
    level: "public",
    id: "get-timetable",
    title: "학급 주간 시간표 조회",
    subCategory: "시간표 정보",
    description:
      "학급 하나의 한 주(월~일) 시간표를 나이스 고등학교시간표에서 가져와 조회합니다.",
    constraint: "date는 오늘 앞뒤 1년 이내",
    parameters: [
      query("grade", "INTEGER", "필수. 학년(1~3)입니다."),
      query("classNum", "INTEGER", "필수. 반(1~9)입니다."),
      query(
        "date",
        "DATE",
        "선택. 조회할 주에 속한 날짜입니다. 생략하면 오늘입니다.",
      ),
    ],
    fields: "grade, classNum, startDate, finishDate, days를 반환합니다.",
    example: {
      grade: 2,
      classNum: 3,
      startDate: "2026-11-30",
      finishDate: "2026-12-06",
      days: [{ date: "2026-11-30", periods: [{ period: 1, subject: "수학" }] }],
    },
    errors: [
      INVALID_INPUT,
      errorResponse(
        "503",
        "TIMETABLE_UNAVAILABLE",
        "나이스에서 시간표를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.",
      ),
    ],
    path: "/timetables",
  }),
  createDetail({
    category: "schedule",
    field: "SCHEDULE",
    level: "school",
    id: "get-schedules",
    title: "학사 일정 목록 조회",
    subCategory: "일정 정보",
    description:
      "조회 기간과 하루라도 겹치는 학사 일정을 시작일 순으로 조회합니다. 결과가 없으면 빈 배열입니다.",
    constraint: "최대 92일, 500건",
    parameters: RANGE_PARAMETERS,
    fields:
      "id, date, endDate, title, content, source(NEIS 또는 SCHOOL)의 배열을 반환합니다.",
    example: [SCHEDULE_EXAMPLE],
    errors: [
      INVALID_DATE_RANGE,
      INVALID_DATE_INPUT,
      errorResponse(
        "400",
        "SCHEDULE_LIST_LIMIT_EXCEEDED",
        "조회 기간의 일정이 500건을 넘습니다. 하루에 500건을 넘는 날짜는 목록으로 조회할 수 없습니다.",
      ),
    ],
    path: "/schedules",
  }),
  createDetail({
    category: "schedule",
    field: "SCHEDULE",
    level: "school",
    id: "get-schedule",
    title: "일정 조회",
    subCategory: "일정 정보",
    description: "일정 id로 단건 조회합니다.",
    constraint: "내용이 없으면 content는 null",
    parameters: [pathId("scheduleId", "조회할 일정의 id입니다.")],
    fields: "id, date, endDate, title, content, source를 반환합니다.",
    example: SCHEDULE_EXAMPLE,
    errors: [
      INVALID_INPUT,
      errorResponse("404", "SCHEDULE_NOT_FOUND", "존재하지 않는 일정입니다."),
    ],
    path: "/schedules/{scheduleId}",
  }),
  createDetail({
    category: "club",
    field: "CLUB",
    level: "school",
    id: "get-clubs",
    title: "동아리 검색",
    subCategory: "동아리 정보",
    description:
      "동아리명, 구성원 이름, 교실, 담당 선생님 이름으로 동아리를 페이지 조회합니다.",
    constraint: "member는 최대 10개",
    parameters: [
      query("name", "STRING", "선택. 동아리명(부분 일치)입니다."),
      query(
        "member",
        "STRING[]",
        "선택. 구성원 이름(부분 일치)입니다. 여러 개면 모두 속한 동아리만 찾습니다.",
      ),
      query("room", "STRING", "선택. 동아리가 쓰는 교실입니다. 예: ROOM_2_1"),
      query("teacher", "STRING", "선택. 담당 선생님 이름(정확 일치)입니다."),
      ...PAGE_PARAMETERS,
    ],
    fields:
      "content(id, name, logo, logoUrl, room, manager, member, teacher), page, size, totalCount, totalPage를 반환합니다.",
    example: pageOf(CLUB_EXAMPLE),
    errors: [INVALID_INPUT],
    path: "/clubs",
  }),
  createDetail({
    category: "club",
    field: "CLUB",
    level: "school",
    id: "get-club",
    title: "동아리 조회",
    subCategory: "동아리 정보",
    description: "동아리 id로 단건 조회합니다.",
    constraint: "logoUrl · manager · teacher는 없으면 null",
    parameters: [pathId("clubId", "조회할 동아리의 id입니다.")],
    fields:
      "id, name, logo, logoUrl, room, manager, member, teacher를 반환합니다.",
    example: CLUB_EXAMPLE,
    errors: [
      INVALID_INPUT,
      errorResponse("404", "CLUB_NOT_FOUND", "존재하지 않는 동아리입니다."),
    ],
    path: "/clubs/{clubId}",
  }),
  createDetail({
    category: "teacher",
    field: "TEACHER",
    level: "restricted",
    id: "get-teachers",
    title: "교직원 전체 조회",
    subCategory: "교직원 정보",
    description:
      "이름, 담당 학급, 과목, 교무실 조건으로 교직원 목록을 등록 순으로 페이지 조회합니다.",
    constraint: "담당 학급이 없으면 grade · classNum은 null",
    parameters: [
      query("name", "STRING", "선택. 교직원 이름(부분 일치)입니다."),
      query("grade", "INTEGER", "선택. 담당 학급의 학년입니다."),
      query("classNum", "INTEGER", "선택. 담당 학급의 반입니다."),
      query("subject", "STRING", `선택. 담당 과목입니다. ${SUBJECTS}`),
      query("office", "STRING", "선택. 근무 교무실(부분 일치)입니다."),
      ...PAGE_PARAMETERS,
    ],
    fields:
      "content(id, name, grade, classNum, subject, office, isManager, position, club), page, size, totalCount, totalPage를 반환합니다.",
    example: pageOf(TEACHER_EXAMPLE),
    errors: [INVALID_INPUT],
    path: "/teachers",
  }),
  createDetail({
    category: "teacher",
    field: "TEACHER",
    level: "restricted",
    id: "get-teacher",
    title: "교직원 조회",
    subCategory: "교직원 정보",
    description: "교직원 id로 단건 조회합니다.",
    constraint: "담당 동아리가 없으면 club은 null",
    parameters: [pathId("teacherId", "조회할 교직원의 id입니다.")],
    fields:
      "id, name, grade, classNum, subject, office, isManager, position, club을 반환합니다.",
    example: TEACHER_EXAMPLE,
    errors: [
      INVALID_INPUT,
      errorResponse("404", "TEACHER_NOT_FOUND", "존재하지 않는 교직원입니다."),
    ],
    path: "/teachers/{teacherId}",
  }),
  createDetail({
    category: "supervisor",
    field: "STUDY_SUPERVISOR",
    level: "school",
    id: "get-supervisors",
    title: "자습 감독 정보 전체 조회",
    subCategory: "자습감독 정보",
    description: "기간의 날짜별 자습 감독 배정을 조회합니다.",
    constraint: "조회 기간 최대 92일",
    parameters: RANGE_PARAMETERS,
    fields:
      "startDate, finishDate, supervisions(id, date, supervisors)를 반환합니다. 배정이 없는 층의 teacher는 null입니다.",
    example: {
      startDate: "2026-11-30",
      finishDate: "2026-11-30",
      supervisions: [SUPERVISION_EXAMPLE],
    },
    errors: [INVALID_DATE_RANGE, INVALID_DATE_INPUT],
    path: "/study-supervisors",
  }),
  createDetail({
    category: "supervisor",
    field: "STUDY_SUPERVISOR",
    level: "school",
    id: "get-supervisor-day",
    title: "자습 감독 정보 일별로 조회",
    subCategory: "자습감독 정보",
    description: "하루의 층별 자습 감독 배정을 조회합니다.",
    constraint: "배정이 없는 층의 teacher는 null",
    parameters: [
      query("date", "DATE", "필수. 조회할 날짜입니다. 예: 2026-11-30"),
    ],
    fields: "id, date, supervisors(floor, teacher)를 반환합니다.",
    example: SUPERVISION_EXAMPLE,
    errors: [INVALID_INPUT],
    path: "/study-supervisors/day",
  }),
  createDetail({
    category: "student",
    field: "STUDENT",
    level: "restricted",
    id: "get-students",
    title: "학생 전체 조회",
    subCategory: "학생 정보",
    description:
      "이름, 학년, 반 조건으로 학생 목록을 학번 순으로 페이지 조회합니다.",
    constraint: "소속 동아리 없으면 club은 null",
    parameters: [
      query("name", "STRING", "선택. 학생 이름(부분 일치)입니다."),
      query("grade", "INTEGER", "선택. 학년(1~3)입니다."),
      query("classNum", "INTEGER", "선택. 반(0~9)입니다."),
      ...PAGE_PARAMETERS,
    ],
    fields:
      "content(id, studentNumber, grade, classNum, number, name, birthDate, email, club), page, size, totalCount, totalPage를 반환합니다.",
    example: pageOf(STUDENT_EXAMPLE),
    errors: [INVALID_INPUT],
    path: "/students",
  }),
  {
    category: "student",
    field: "STUDENT",
    id: "get-student",
    title: "학생 조회",
    badges: ["JSON"],
    basicInfo: [
      { label: "OpenAPI 명", value: "학생조회" },
      { label: "분류", value: "학생 > 학생 정보" },
      { label: "담당자", value: "XQUARE" },
    ],
    detailInfo: [
      {
        label: "설명",
        value:
          "학생 id로 단건 조회합니다. 학번, 학년, 반, 번호, 이름, 생일, 이메일, 소속 동아리 정보를 반환합니다. 소속 동아리가 없으면 club은 null입니다.",
      },
      { label: "API 유형", value: "REST", isHalf: true },
      { label: "데이터 포맷", value: "JSON", isHalf: true },
      {
        label: "제약조건",
        value: "소속 동아리 없으면 club은 null",
        isHalf: true,
      },
      { label: "기준일", value: "2026-09-12", isHalf: true },
    ],
    accessInfo: [
      {
        label: "접근 단계",
        value:
          "제한 API — 개인정보가 들어간 데이터라 관리자 승인이 있어야 호출할 수 있습니다.",
      },
      {
        label: "승인 방식",
        value:
          "관리자 승인 (제한 API · 이메일 인증 후 관리자가 사용 목적을 보고 승인)",
      },
      {
        label: "활용신청 단위",
        value:
          "학생 분야 (제한) — 프로젝트에서 학생 분야를 신청해 승인되면 이 API를 그 프로젝트의 API 키로 호출할 수 있습니다.",
      },
    ],
    parameters: [
      {
        label: "studentId",
        value: "LONG (Path) · 조회할 학생의 id입니다. 예: 1",
      },
    ],
    responses: [
      {
        code: "200",
        description:
          "OK — id, studentNumber, grade, classNum, number, name, birthDate, email, club을 반환합니다.",
        example: [
          "{",
          '  "id": 1,',
          '  "studentNumber": 2315,',
          '  "grade": 2,',
          '  "classNum": 3,',
          '  "number": 15,',
          '  "name": "홍길동",',
          '  "birthDate": "2009-07-28",',
          '  "email": "hong@dsm.hs.kr",',
          '  "club": { "id": 1, "name": "DMS", "logo": "image.png", "logoUrl": "/clubs/1/logo" }',
          "}",
        ],
      },
      {
        code: "401",
        description:
          "INVALID_API_KEY — API 키가 없거나 유효하지 않습니다. API_KEY_EXPIRED — API 키의 유효기간이 지났습니다. 마이페이지에서 키를 갱신해 주세요.",
        example: [
          "{",
          '  "code": "INVALID_API_KEY",',
          '  "message": "API 키가 없거나 유효하지 않습니다."',
          "}",
        ],
      },
      {
        code: "403",
        description:
          "API_KEY_FIELD_FORBIDDEN — 학생 분야가 아직 승인되지 않았습니다. 신청하지 않았거나, 관리자 승인 대기 중이거나, 반려된 경우입니다.",
        example: [
          "{",
          '  "code": "API_KEY_FIELD_FORBIDDEN",',
          '  "message": "API 키에 승인되지 않은 분야입니다. 해당 분야를 신청해 승인을 받아 주세요."',
          "}",
        ],
      },
      {
        code: "404",
        description: "STUDENT_NOT_FOUND — 존재하지 않는 학생 id입니다.",
        example: [
          "{",
          '  "code": "STUDENT_NOT_FOUND",',
          '  "message": "존재하지 않는 학생입니다."',
          "}",
        ],
      },
    ],
    test: {
      method: "GET",
      path: "/students/{studentId}",
    },
  },
];
