import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ENDPOINT_GROUPS } from "../all-content";
import { EndpointListing } from "../endpoint-listing";
import { CategoryDetail } from "./category-detail";

// /notice에는 별도의 공지사항 페이지가 있으므로, 카테고리 경로로 사용하지 않음
const CATEGORY_IDS = ENDPOINT_GROUPS.filter(
  (group) => group.id !== "notice",
).map((group) => group.id);

// 목록에 없는 분야 주소는 첫 요청부터 다 그린 뒤 보내야 notFound()가 404 상태 코드로 나감
// (그렇지 않으면 빈 화면 틀을 먼저 200으로 보내고 404 화면만 뒤늦게 그림)
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return CATEGORY_IDS.map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const group = ENDPOINT_GROUPS.find((item) => item.id === category);
  // 없는 분야 주소는 본문이 404 화면이므로 제목도 맞춤
  return { title: group ? `${group.title} API` : "페이지를 찾을 수 없음" };
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  return (
    <Suspense fallback={<EndpointListing groups={[]} />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const group = ENDPOINT_GROUPS.find((item) => item.id === category);

  if (!group) notFound();

  return <CategoryDetail group={group} />;
}
