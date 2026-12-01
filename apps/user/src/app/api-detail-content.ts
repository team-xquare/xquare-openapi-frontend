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

export const API_DETAILS: ApiDetail[] = [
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
      { label: "제약조건", value: "소속 동아리 없으면 club은 null", isHalf: true },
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
          '  "club": { "id": 1, "name": "DMS", "logo": "image.png" }',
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
