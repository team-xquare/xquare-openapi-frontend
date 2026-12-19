import type { Metadata } from "next";
import { Suspense } from "react";
import { TeacherDetailContent } from "./teacher-detail-content";

// id는 실행 중에 정해져 빌드에서는 견본 하나로만 미리 그림 (나머지는 요청 때 그림)
export function generateStaticParams() {
  return [{ id: "0" }];
}

export const metadata: Metadata = {
  title: "교직원 상세",
};

export default function TeacherDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense>
      <TeacherDetailLoader params={params} />
    </Suspense>
  );
}

// 교직원은 브라우저에서 불러오므로 서버에서는 id만 넘김
async function TeacherDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TeacherDetailContent id={id} />;
}
