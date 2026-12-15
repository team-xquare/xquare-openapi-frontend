export interface EndpointItem {
  method: "GET";
  description: string;
  // 상세 페이지가 있으면 /{그룹 id}/{detailId}로 이동
  detailId?: string;
}

// 분야의 접근 단계: 공개(신청하면 바로 사용) · 교내(이메일 인증 후 자동 승인) · 제한(관리자 승인)
export type EndpointAccess = "public" | "school" | "restricted";

// 목록 배지에는 단계 이름만 (승인 방식 설명은 Overview 'API 등급')
export const ENDPOINT_ACCESS_LABELS: Record<EndpointAccess, string> = {
  public: "공개",
  school: "교내",
  restricted: "제한",
};

// 분야 상세의 '이용 조건' (단계별 승인 방식)
export const ENDPOINT_ACCESS_CONDITIONS: Record<EndpointAccess, string> = {
  public: "신청하면 바로 사용",
  school: "이메일 인증 후 자동 승인",
  restricted: "관리자 승인 후 사용",
};

// 목록 카드 제목 아래 보조줄에 쓰는 승인 방식 한 줄
export const ENDPOINT_ACCESS_DESCRIPTIONS: Record<EndpointAccess, string> = {
  public: "신청하면 바로 사용",
  school: "이메일 인증 후 자동 승인",
  restricted: "관리자 승인 필요",
};

export interface EndpointGroup {
  id: string;
  title: string;
  // 정해지지 않은 분야는 배지를 보여 주지 않음
  access?: EndpointAccess;
  // 분야 상세 제목 아래의 한 줄 소개
  lead?: string;
  endpoints: EndpointItem[];
}

// 백엔드 Swagger의 조회 API 이름 그대로. 목록 → 단건 순
// 분야 순서는 /all 목록에 보이는 순서
export const ENDPOINT_GROUPS: EndpointGroup[] = [
  {
    id: "meal",
    title: "급식",
    access: "public",
    lead: "학교 급식의 아침 · 점심 · 저녁 메뉴를 기간 또는 급식 id로 조회합니다.",
    endpoints: [
      { method: "GET", description: "월간 급식 조회", detailId: "get-meals" },
      { method: "GET", description: "급식 조회", detailId: "get-meal" },
    ],
  },
  {
    id: "timetable",
    title: "시간표",
    access: "public",
    lead: "나이스 고등학교시간표에서 학급 하나의 한 주 시간표를 가져와 조회합니다.",
    endpoints: [
      {
        method: "GET",
        description: "학급 주간 시간표 조회",
        detailId: "get-timetable",
      },
    ],
  },
  {
    id: "schedule",
    title: "일정",
    access: "school",
    lead: "학사 일정을 기간 또는 일정 id로 조회합니다.",
    endpoints: [
      {
        method: "GET",
        description: "학사 일정 목록 조회",
        detailId: "get-schedules",
      },
      { method: "GET", description: "일정 조회", detailId: "get-schedule" },
    ],
  },
  {
    id: "supervisor",
    title: "자습감독",
    access: "school",
    lead: "날짜별로 층마다 배정된 자습 감독을 기간 또는 하루 단위로 조회합니다.",
    endpoints: [
      {
        method: "GET",
        description: "자습 감독 정보 전체 조회",
        detailId: "get-supervisors",
      },
      {
        method: "GET",
        description: "자습 감독 정보 일별로 조회",
        detailId: "get-supervisor-day",
      },
    ],
  },
  {
    id: "club",
    title: "동아리",
    access: "school",
    lead: "동아리명, 구성원, 교실, 담당 선생님으로 동아리를 검색하거나 id로 조회합니다.",
    endpoints: [
      { method: "GET", description: "동아리 검색", detailId: "get-clubs" },
      { method: "GET", description: "동아리 조회", detailId: "get-club" },
    ],
  },
  {
    id: "teacher",
    title: "교직원",
    access: "restricted",
    lead: "이름, 담당 학급, 과목, 교무실로 교직원을 찾거나 id로 조회합니다.",
    endpoints: [
      {
        method: "GET",
        description: "교직원 전체 조회",
        detailId: "get-teachers",
      },
      { method: "GET", description: "교직원 조회", detailId: "get-teacher" },
    ],
  },
  {
    id: "student",
    title: "학생",
    access: "restricted",
    lead: "이름, 학년, 반으로 학생을 찾거나 id로 조회합니다.",
    endpoints: [
      {
        method: "GET",
        description: "학생 전체 조회",
        detailId: "get-students",
      },
      { method: "GET", description: "학생 조회", detailId: "get-student" },
    ],
  },
];
