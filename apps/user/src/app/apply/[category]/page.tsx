import { Suspense } from "react";
import { notFound } from "next/navigation";
import { APPLY_CATEGORIES, isApplyCategory } from "./apply-categories";
import { CategoryApplyForm } from "./category-apply-form";

// 목록에 없는 분야 주소는 첫 요청부터 다 그린 뒤 보내야 notFound()가 404 상태 코드로 나감
// (그렇지 않으면 빈 화면 틀을 먼저 200으로 보내고 404 화면만 뒤늦게 그림)
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return APPLY_CATEGORIES.map((category) => ({ category }));
}

export default async function CategoryApplyPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;

  // 신청서가 없는 분야 주소(/apply/foo 등)는 다른 분야 신청서를 보여 주지 않고 404
  if (!isApplyCategory(category)) notFound();

  return (
    <Suspense fallback={null}>
      <CategoryApplyForm category={category} />
    </Suspense>
  );
}
