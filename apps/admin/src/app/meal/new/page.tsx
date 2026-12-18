import type { Metadata } from "next";
import { Suspense } from "react";
import { isMealDate } from "../../meal-content";
import { MealNewForm } from "../meal-form";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export const metadata: Metadata = {
  title: "급식 등록",
};

// 목록·홈의 `입력`은 /meal/new?date=YYYY-MM-DD로 와서 날짜를 미리 채움.
// 수정 화면의 `복제해서 새로 등록`은 /meal/new?copy로 와서 복제한 메뉴를 채움
export default function MealNewPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense>
      <MealNewLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function MealNewLoader({ searchParams }: { searchParams: SearchParams }) {
  const { date, copy } = await searchParams;
  const initialDate = typeof date === "string" && isMealDate(date) ? date : "";

  return (
    <MealNewForm initialDate={initialDate} copied={copy !== undefined} />
  );
}
