"use client";

import { saveApplyDraft } from "@/lib/apply-draft";
import { ENDPOINT_GROUPS } from "../all-content";
import { CategoryChips, CategoryChip } from "./page-style";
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
    ["serviceUrl", values.serviceUrl],
  ];
  for (const [key, value] of entries) {
    if (value) query.set(key, value);
    else query.delete(key);
  }
  // 사용 목적은 주소에 싣지 않음 (옛 링크의 값도 지움). 임시 저장은 apply-draft
  query.delete("purpose");
  const search = query.toString();
  return `/apply/${category}${search ? `?${search}` : ""}`;
}

// 다른 분야 신청서로 옮기는 칩. 프로젝트 · 서비스 URL은 쿼리로, 사용 목적은 sessionStorage 임시 저장으로 넘겨 유지함
export function CategorySwitcher({
  category,
  values,
}: {
  category: ApplyFormCategory;
  values: ApplyFormValues;
}) {
  return (
    <CategoryChips aria-label="신청 분야">
      {SWITCH_OPTIONS.map((group) => (
        <CategoryChip
          key={group.id}
          href={applyFormPath(group.id as ApplyFormCategory, values)}
          aria-current={group.id === category ? "page" : undefined}
          prefetch={false}
          onClick={() => saveApplyDraft(values.purpose)}
          // 입력값을 들고 가므로(사용 목적은 임시 저장) 작성 중 이탈 확인을 띄우지 않음
          data-keeps-input=""
        >
          {group.title}
        </CategoryChip>
      ))}
    </CategoryChips>
  );
}
