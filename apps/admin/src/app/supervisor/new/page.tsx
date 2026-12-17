import type { Metadata } from "next";
import { Suspense } from "react";
import { isValidDate } from "../../supervisor-content";
import { SupervisionNewForm } from "../supervision-form";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export const metadata: Metadata = {
  title: "자습감독 등록",
};

// 홈의 `배정`은 /supervisor/new?date=YYYY-MM-DD로 와서 날짜를 미리 채움.
// 수정 화면의 `복제해서 새로 등록`은 /supervisor/new?copy로 와서 복제한 층별 교직원을 채움
export default function SupervisorNewPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense>
      <SupervisorNewLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function SupervisorNewLoader({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { date, copy } = await searchParams;
  const initialDate = typeof date === "string" && isValidDate(date) ? date : "";

  return (
    <SupervisionNewForm initialDate={initialDate} copied={copy !== undefined} />
  );
}
