import type { Metadata } from "next";
import { Suspense } from "react";
import { SupervisionDetailContent } from "./supervision-detail-content";

// 날짜는 실행 중에 정해져 빌드에서는 견본 하나로만 미리 그림 (나머지는 요청 때 그림)
export function generateStaticParams() {
  return [{ date: "0000-00-00" }];
}

export const metadata: Metadata = {
  title: "자습감독 상세",
};

export default function SupervisionDetailPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  return (
    <Suspense>
      <SupervisionDetailLoader params={params} />
    </Suspense>
  );
}

// 자습감독은 브라우저에서 불러오므로 서버에서는 날짜만 넘김
async function SupervisionDetailLoader({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  return <SupervisionDetailContent date={date} />;
}
