import { ENDPOINT_GROUPS } from "../../all-content";
import { ApplyFieldLink } from "./page-style";

// 활용신청 단위는 분야. 같은 분야의 API 상세는 모두 같은 분야 신청서로 보냄
// (시간표는 아직 신청서가 없어 버튼을 두지 않음)
const APPLY_PATHS: Record<string, string> = {
  meal: "/apply/meal",
  schedule: "/apply/schedule",
  supervisor: "/apply/supervisor",
  club: "/apply/club",
  teacher: "/apply/teacher",
  student: "/apply/student",
};

export function ApplyFieldButton({ category }: { category: string }) {
  const path = APPLY_PATHS[category];
  const group = ENDPOINT_GROUPS.find((item) => item.id === category);
  if (!path || !group) return null;

  return (
    <ApplyFieldLink href={path}>{group.title} 분야 활용신청</ApplyFieldLink>
  );
}
