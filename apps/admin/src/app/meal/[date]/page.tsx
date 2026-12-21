import type { Metadata } from "next";
import { Suspense } from "react";
import { MealDetailContent } from "./meal-detail-content";

// 날짜는 실행 중에 정해져 빌드에서는 견본 하나로만 미리 그림 (나머지는 요청 때 그림)
export function generateStaticParams() {
  return [{ date: "2000-01-01" }];
}

export const metadata: Metadata = {
  title: "급식 상세",
};

export default function MealDetailPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  return (
    <Suspense>
      <MealDetailLoader params={params} />
    </Suspense>
  );
}

// 급식은 브라우저에서 불러오므로 서버에서는 날짜만 넘김
async function MealDetailLoader({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  return <MealDetailContent date={date} />;
}
