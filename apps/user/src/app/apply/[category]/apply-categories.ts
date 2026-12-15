import type { ApiField } from "@/lib/projects-api";

// /apply/{category} 신청서가 있는 분야 (급식은 /apply/meal 따로). 여기 없는 분야 주소는 404
export const CATEGORY_CONFIG = {
  club: {
    title: "동아리 분야 활용신청",
    description:
      "동아리 분야는 학교 구성원이 쓸 수 있는 교내 단계 API입니다. 사용 목적을 적고 이메일 인증을 하면 바로 승인되어, 동아리 조회 API 2개 (GET /clubs, GET /clubs/{clubId})를 이 프로젝트의 API 키로 호출할 수 있습니다.",
    example: "동아리 소개 앱",
    restricted: false,
  },
  schedule: {
    title: "일정 분야 활용신청",
    description:
      "일정 분야는 학교 구성원이 쓸 수 있는 교내 단계 API입니다. 사용 목적을 적고 이메일 인증을 하면 바로 승인되어, 일정 조회 API 2개 (GET /schedules, GET /schedules/{scheduleId})를 이 프로젝트의 API 키로 호출할 수 있습니다.",
    example: "학교 일정 안내 앱",
    restricted: false,
  },
  student: {
    title: "학생 분야 활용신청",
    description:
      "학생 분야는 개인정보가 들어간 제한 API입니다. 사용 목적을 자세히 적어 신청하면 관리자가 승인한 뒤, 학생 조회 API 2개 (GET /students, GET /students/{studentId})를 이 프로젝트의 API 키로 호출할 수 있습니다.",
    example: "학생 데이터 분석 서비스",
    restricted: true,
  },
  teacher: {
    title: "교직원 분야 활용신청",
    description:
      "교직원 분야는 개인정보가 들어간 제한 API입니다. 사용 목적을 자세히 적어 신청하면 관리자가 승인한 뒤, 교직원 조회 API를 이 프로젝트의 API 키로 호출할 수 있습니다.",
    example: "교직원 연락처 안내 서비스",
    restricted: true,
  },
  supervisor: {
    title: "자습감독 분야 활용신청",
    description:
      "자습감독 분야는 학교 구성원이 쓸 수 있는 교내 단계 API입니다. 사용 목적을 적고 이메일 인증을 하면 바로 승인되어, 자습감독 조회 API 2개 (GET /study-supervisors, GET /study-supervisors/day)를 이 프로젝트의 API 키로 호출할 수 있습니다.",
    example: "자습감독 일정 안내 서비스",
    restricted: false,
  },
} as const;

export type ApplyCategory = keyof typeof CATEGORY_CONFIG;

export const APPLY_CATEGORIES = Object.keys(CATEGORY_CONFIG) as ApplyCategory[];

export const isApplyCategory = (value: string): value is ApplyCategory =>
  Object.hasOwn(CATEGORY_CONFIG, value);

// 신청할 때 서버에 보내는 분야 값
export const CATEGORY_FIELDS: Record<ApplyCategory, ApiField> = {
  club: "CLUB",
  schedule: "SCHEDULE",
  student: "STUDENT",
  teacher: "TEACHER",
  supervisor: "STUDY_SUPERVISOR",
};
