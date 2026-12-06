"use client";

import { useRouter } from "next/navigation";
import { ENDPOINT_GROUPS } from "../all-content";
import { FieldLabel, FieldRow, FieldSelect } from "./page-style";
import { isApplyCategory, type ApplyCategory } from "./[category]/apply-categories";

// 급식(/apply/meal)과 /apply/{category} 신청서가 있는 분야. 시간표는 아직 신청서가 없어 빠짐
export type ApplyFormCategory = "meal" | ApplyCategory;

const SWITCH_OPTIONS = ENDPOINT_GROUPS.filter(
  (group) => group.id === "meal" || isApplyCategory(group.id),
);

// 분야를 바꿔도 그대로 가져가는 입력값
export interface ApplyFormValues {
  project: string;
  projectId?: number;
  purpose: string;
  serviceUrl: string;
}

// 신청서 주소. base(지금 주소의 쿼리)가 있으면 그 쿼리에 입력값만 덮어씀
export function applyFormPath(
  category: ApplyFormCategory,
  values: ApplyFormValues,
  base = "",
) {
  const query = new URLSearchParams(base);
  const entries: [string, string][] = [
    ["project", values.project.trim()],
    ["projectId", values.projectId === undefined ? "" : String(values.projectId)],
    ["purpose", values.purpose],
    ["serviceUrl", values.serviceUrl],
  ];
  for (const [key, value] of entries) {
    if (value) query.set(key, value);
    else query.delete(key);
  }
  const search = query.toString();
  return `/apply/${category}${search ? `?${search}` : ""}`;
}

// 다른 분야 신청서로 옮기는 드롭다운. 입력한 프로젝트 · 사용 목적 · 서비스 URL은 쿼리로 넘겨 유지함
export function CategorySwitcher({
  category,
  values,
}: {
  category: ApplyFormCategory;
  values: ApplyFormValues;
}) {
  const router = useRouter();

  return (
    <FieldRow>
      <FieldLabel htmlFor="apply-category">신청 분야</FieldLabel>
      <FieldSelect
        id="apply-category"
        value={category}
        onChange={(event) =>
          router.push(
            applyFormPath(event.target.value as ApplyFormCategory, values),
          )
        }
      >
        {SWITCH_OPTIONS.map((group) => (
          <option key={group.id} value={group.id}>
            {group.title}
          </option>
        ))}
      </FieldSelect>
    </FieldRow>
  );
}
