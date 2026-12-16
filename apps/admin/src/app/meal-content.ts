export const MEAL_TIMES = [
  { key: "breakfast", label: "조식" },
  { key: "lunch", label: "중식" },
  { key: "dinner", label: "석식" },
] as const;

export type MealTime = (typeof MEAL_TIMES)[number]["key"];

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const toDate = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const getWeekday = (date: string) => WEEKDAYS[toDate(date).getDay()];

// 다음 평일. `저장하고 계속 등록`에서 이어서 쓸 날짜라 주말은 건너뜀
export const getNextDate = (date: string) => {
  const next = toDate(date);
  do {
    next.setDate(next.getDate() + 1);
  } while (next.getDay() === 0 || next.getDay() === 6);
  return formatDate(next.getFullYear(), next.getMonth() + 1, next.getDate());
};

export const isWeekend = (date: string) => {
  const day = toDate(date).getDay();
  return day === 0 || day === 6;
};

// 목록 연도 선택지. 지난 자료도 찾아볼 수 있게 2020년부터 내년까지
const FIRST_LIST_YEAR = 2020;
export const getListYears = (currentYear: number) =>
  Array.from(
    { length: Math.max(currentYear + 2 - FIRST_LIST_YEAR, 1) },
    (_, index) => FIRST_LIST_YEAR + index,
  );

export const formatDate = (year: number, month: number, day: number) =>
  `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

// 2026-02-31처럼 형식만 맞는 날짜는 걸러 냄
export const isMealDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = toDate(value);
  return (
    formatDate(date.getFullYear(), date.getMonth() + 1, date.getDate()) ===
    value
  );
};

export const getMonthDates = (year: number, month: number) => {
  const lastDay = new Date(year, month, 0).getDate();
  return Array.from({ length: lastDay }, (_, index) =>
    formatDate(year, month, index + 1),
  );
};
