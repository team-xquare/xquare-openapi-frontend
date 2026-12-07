import { ENDPOINT_GROUPS } from "../../all-content";
import { ApplyFieldLink } from "./page-style";
import type { ApiField } from "@/lib/projects-api";

// 활용신청 단위는 분야. 같은 분야의 API 상세는 모두 같은 분야 신청서로 보냄
// (시간표는 아직 신청서가 없어 상세에는 버튼을 두지 않고, 목록 카드에서는 비활성으로 보여 줌)
export const APPLY_PATHS: Record<string, string> = {
  meal: "/apply/meal",
  schedule: "/apply/schedule",
  supervisor: "/apply/supervisor",
  club: "/apply/club",
  teacher: "/apply/teacher",
  student: "/apply/student",
};

// 내 신청 상태처럼 분야 값(STUDENT 등)만 아는 곳에서 쓰는 신청서 주소 (신청서가 없는 분야는 없음)
const APPLY_PATHS_BY_FIELD: Partial<Record<ApiField, string>> = {
  MEAL: APPLY_PATHS.meal,
  STUDENT: APPLY_PATHS.student,
  TEACHER: APPLY_PATHS.teacher,
  CLUB: APPLY_PATHS.club,
  SCHEDULE: APPLY_PATHS.schedule,
  STUDY_SUPERVISOR: APPLY_PATHS.supervisor,
};

export const applyPathForField = (field: ApiField) =>
  APPLY_PATHS_BY_FIELD[field];

export function ApplyFieldButton({ category }: { category: string }) {
  const path = APPLY_PATHS[category];
  const group = ENDPOINT_GROUPS.find((item) => item.id === category);
  if (!path || !group) return null;

  return (
    <ApplyFieldLink href={path}>{group.title} 분야 활용신청</ApplyFieldLink>
  );
}
