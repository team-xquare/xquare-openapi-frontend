import { ENDPOINT_GROUPS } from "../../all-content";
import { ApplyFieldLink } from "./page-style";
import { APPLY_PATHS } from "@/lib/apply-paths";

export function ApplyFieldButton({ category }: { category: string }) {
  const path = APPLY_PATHS[category];
  const group = ENDPOINT_GROUPS.find((item) => item.id === category);
  if (!path || !group) return null;

  return (
    <ApplyFieldLink href={path}>{group.title} 분야 활용신청</ApplyFieldLink>
  );
}
