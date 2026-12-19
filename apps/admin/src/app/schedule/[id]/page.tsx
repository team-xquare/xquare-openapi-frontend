import type { Metadata } from "next";
import { Suspense } from "react";
import { ScheduleDetailContent } from "./schedule-detail-content";

// 일정 id는 실행 중에 정해져 빌드에서는 견본 하나로만 미리 그림 (나머지는 요청 때 그림)
export function generateStaticParams() {
  return [{ id: "0" }];
}

export const metadata: Metadata = {
  title: "일정 상세",
};

export default function ScheduleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense>
      <ScheduleDetailData params={params} />
    </Suspense>
  );
}

async function ScheduleDetailData({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ScheduleDetailContent id={id} />;
}
