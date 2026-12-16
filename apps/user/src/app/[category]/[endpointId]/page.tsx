import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { API_DETAILS } from "../../api-detail-content";
import { ApiDetailView } from "./api-detail";

// 없는 API 주소는 첫 요청부터 다 그린 뒤 보내야 notFound()가 404 상태 코드로 나감
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return API_DETAILS.map((detail) => ({
    category: detail.category,
    endpointId: detail.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; endpointId: string }>;
}): Promise<Metadata> {
  const { category, endpointId } = await params;
  const detail = API_DETAILS.find(
    (item) => item.category === category && item.id === endpointId,
  );
  return { title: detail?.title ?? "API 상세" };
}

export default function ApiDetailPage({
  params,
}: {
  params: Promise<{ category: string; endpointId: string }>;
}) {
  return (
    <Suspense>
      <ApiDetailContent params={params} />
    </Suspense>
  );
}

async function ApiDetailContent({
  params,
}: {
  params: Promise<{ category: string; endpointId: string }>;
}) {
  const { category, endpointId } = await params;
  const detail = API_DETAILS.find(
    (item) => item.category === category && item.id === endpointId,
  );

  if (!detail) notFound();

  return <ApiDetailView detail={detail} />;
}
