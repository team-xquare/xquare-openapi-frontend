import type { Metadata } from "next";
import { Suspense } from "react";
import { isValidDate } from "../../supervisor-content";
import { SupervisionForm } from "../supervision-form";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export const metadata: Metadata = {
  title: "자습감독 등록",
};

// 홈의 `배정`은 /supervisor/new?date=YYYY-MM-DD로 와서 날짜를 미리 채움
export default function SupervisorNewPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense>
      <SupervisorNewForm searchParams={searchParams} />
    </Suspense>
  );
}

async function SupervisorNewForm({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { date } = await searchParams;
  const initialDate = typeof date === "string" && isValidDate(date) ? date : "";

  return <SupervisionForm initialDate={initialDate} />;
}
