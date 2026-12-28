import { api } from "./api";
import { withQuery } from "./query";

// 급식 API (GET · POST /meals, GET · PATCH · DELETE /meals/{mealId})

export interface MealResponse {
  id: number;
  // YYYY-MM-DD
  date: string;
  breakfast: string[];
  lunch: string[];
  dinner: string[];
  // 관리자가 급식 없음으로 표시한 날. 세 끼는 모두 빈 배열
  noMeal: boolean;
}

export interface MealListResponse {
  startDate: string;
  finishDate: string;
  meals: MealResponse[];
  totalCount: number;
}

// 등록 · 수정 본문. 끼니마다 메뉴를 하나씩 배열로 보냄.
// 세 끼를 모두 빈 배열로 보내면 그 날은 급식 없음으로 저장됨
export interface MealRequest {
  date: string;
  breakfast: string[];
  lunch: string[];
  dinner: string[];
}

// 서버 MealRequest 검증과 같음 (메뉴 하나의 최대 글자 수, 끼니마다 최대 메뉴 수)
export const MEAL_MENU_MAX_LENGTH = 50;
export const MEAL_MENU_MAX_COUNT = 20;

// 시작일 ~ 종료일(포함) 급식
export const fetchMeals = (
  range: { startDate: string; finishDate: string },
  signal?: AbortSignal,
) => api.get<MealListResponse>(withQuery("/meals", range), { signal });

export const createMeal = (body: MealRequest, signal?: AbortSignal) =>
  api.post("/meals", body, { signal });

// 일괄 등록 (1 ~ 500건). 하나라도 틀리면 아무것도 넣지 않고 그 순서를 items[3]으로 알려 줌.
// 이미 급식이 있거나 요청 안에서 날짜가 겹치면 409 (급식 없음인 날은 새 급식으로 바뀜)
export const createMealsBulk = (items: MealRequest[], signal?: AbortSignal) =>
  api.post("/meals/bulk", { items }, { signal });

export const updateMeal = (
  id: number | string,
  body: MealRequest,
  signal?: AbortSignal,
) =>
  api.patch(`/meals/${encodeURIComponent(String(id))}`, body, { signal });

// 성공하면 본문 없는 204. 나이스에서 온 급식은 다음 동기화(매일 04:00)에 다시 생김
export const deleteMeal = (id: number | string, signal?: AbortSignal) =>
  api.delete(`/meals/${encodeURIComponent(String(id))}`, { signal });
