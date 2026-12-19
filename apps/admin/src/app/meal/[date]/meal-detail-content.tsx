"use client";

import { useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DetailView, useDetail } from "@/components/detail-view";
import { fetchMeals } from "@/lib/meals-api";
import { MEAL_TIMES, getWeekday, isMealDate } from "../../meal-content";
import { DetailRow, EmptyValue } from "../../usage-log/[id]/page-style";
import { DeleteMealModal } from "../delete-meal-modal";
import { DayBadge } from "../page-style";

// 하루에 한 건이라 그 날짜 하루만 조회함. 등록된 급식이 없으면 null
async function fetchMealOn(date: string, signal: AbortSignal) {
  const response = await fetchMeals({ startDate: date, finishDate: date }, signal);
  return response.meals.find((meal) => meal.date === date) ?? null;
}

export function MealDetailContent({ date }: { date: string }) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const valid = isMealDate(date);
  const { data: meal, status, retry } = useDetail({
    id: date,
    valid,
    load: fetchMealOn,
    fallbackMessage: "급식을 불러오지 못했습니다.",
  });

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 열려 있던 삭제 모달이 돌아왔을 때 다시 뜨지 않도록 숨겨질 때 닫음
  useLayoutEffect(() => {
    return () => setDeleteOpen(false);
  }, []);

  return (
    <>
      <DetailView
        title="급식 상세"
        description={meal && `${date} · ${getWeekday(date)}요일`}
        status={status}
        loadingText="급식을 불러오는 중입니다."
        notFoundText={
          valid
            ? `${date}에 등록된 급식이 없습니다.`
            : "주소의 날짜가 올바르지 않습니다."
        }
        listHref="/meal"
        editHref={`/meal/${date}/edit`}
        onRetry={retry}
        onDelete={() => setDeleteOpen(true)}
      >
        {meal && (
          <>
            <DetailRow>
              <dt>날짜</dt>
              <dd>
                {date} ({getWeekday(date)})
              </dd>
            </DetailRow>
            {meal.noMeal ? (
              <DetailRow>
                <dt>급식</dt>
                <dd>
                  <DayBadge>급식 없음</DayBadge>
                </dd>
              </DetailRow>
            ) : (
              MEAL_TIMES.map(({ key, label }) => (
                <DetailRow key={key}>
                  <dt>{label}</dt>
                  <dd>
                    {meal[key].length > 0 ? (
                      meal[key].join(" · ")
                    ) : (
                      <EmptyValue>없음</EmptyValue>
                    )}
                  </dd>
                </DetailRow>
              ))
            )}
          </>
        )}
      </DetailView>
      {meal && deleteOpen && (
        <DeleteMealModal
          meal={meal}
          onClose={() => setDeleteOpen(false)}
          // 뒤로 가기로 지운 대상의 화면에 돌아오지 않도록 기록을 바꿔 끼움
          onDeleted={() => router.replace("/meal")}
        />
      )}
    </>
  );
}
