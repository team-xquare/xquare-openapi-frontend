import type { Metadata } from "next";
import { Suspense } from "react";
import { ClubDetailContent } from "./club-detail-content";

// id는 실행 중에 정해져 빌드에서는 견본 하나로만 미리 그림 (나머지는 요청 때 그림)
export function generateStaticParams() {
  return [{ id: "0" }];
}

export const metadata: Metadata = {
  title: "동아리 상세",
};

export default function ClubDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense>
      <ClubDetailLoader params={params} />
    </Suspense>
  );
}

// 동아리는 브라우저에서 불러오므로 서버에서는 id만 넘김
async function ClubDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ClubDetailContent id={id} />;
}
