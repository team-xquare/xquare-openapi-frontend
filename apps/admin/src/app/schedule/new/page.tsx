import type { Metadata } from "next";
import { Suspense } from "react";
import { isValidDate } from "../../supervisor-content";
import { ScheduleForm } from "../schedule-form";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export const metadata: Metadata = {
  title: "일정 등록",
};

// 캘린더의 빈 날은 /schedule/new?date=YYYY-MM-DD로 와서 시작일을 미리 채움
export default function ScheduleNewPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense>
      <ScheduleNewLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ScheduleNewLoader({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { date } = await searchParams;
  const initialDate = typeof date === "string" && isValidDate(date) ? date : "";

  // 다른 날짜로 다시 들어오면 그 날짜로 새 폼을 엶
  return <ScheduleForm key={initialDate} initialDate={initialDate} />;
}
