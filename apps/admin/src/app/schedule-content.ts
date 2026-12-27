import { ApiError } from "@xquare/api";
import { errorMessage } from "@/lib/api-error";
import type { ScheduleResponse } from "@/lib/schedules-api";
import { getMonthDates, getWeekday } from "./meal-content";

export {
  SCHEDULE_CONTENT_MAX_LENGTH,
  SCHEDULE_MAX_SPAN_DAYS,
  SCHEDULE_TITLE_MAX_LENGTH,
} from "@/lib/schedules-api";

export interface Schedule {
  id: string;
  // YYYY-MM-DD
  date: string;
  // 종료일(포함). 하루짜리 일정은 date와 같음
  endDate: string;
  title: string;
  description?: string;
  // NEIS: 나이스에서 받아온 일정(보기만 함), SCHOOL: 학교가 등록한 일정(수정 · 삭제 가능)
  source: ScheduleResponse["source"];
}

export interface Month {
  year: number;
  month: number;
}

// 나이스 일정을 고치거나 지우면 서버가 409 NEIS_SCHEDULE_NOT_EDITABLE로 거절함
export const scheduleErrorMessage = (error: unknown, fallback: string) =>
  error instanceof ApiError && error.code === "NEIS_SCHEDULE_NOT_EDITABLE"
    ? "나이스에서 가져온 일정은 수정·삭제할 수 없습니다."
    : errorMessage(error, fallback);

export const toSchedule = (response: ScheduleResponse): Schedule => ({
  id: String(response.id),
  date: response.date,
  endDate: response.endDate ?? response.date,
  title: response.title,
  description: response.content || undefined,
  source: response.source,
});

// 12/4 ~ 12/6 같은 기간. 하루짜리는 한 날짜만
export const formatSchedulePeriod = (date: string, endDate: string) => {
  const short = (value: string) =>
    `${Number(value.slice(5, 7))}/${Number(value.slice(8, 10))}`;
  return endDate > date ? `${short(date)} ~ ${short(endDate)}` : short(date);
};

// 시작일과 종료일 사이 일수(시작일 포함). YYYY-MM-DD를 UTC로 읽어 서머타임에 흔들리지 않게 함
export const spanDays = (date: string, endDate: string) =>
  Math.round((Date.parse(endDate) - Date.parse(date)) / 86_400_000) + 1;

// 같은 id가 여러 번 오면 하나만 남김. 시작일 순
export const dedupeSchedules = (schedules: Schedule[]) =>
  [...new Map(schedules.map((schedule) => [schedule.id, schedule])).values()].sort(
    (a, b) => a.date.localeCompare(b.date),
  );

const pad = (value: number) => String(value).padStart(2, "0");

// "2026-09-14"이나 "2026-09" → 2026년 9월
export const monthOf = (date: string): Month => ({
  year: Number(date.slice(0, 4)),
  month: Number(date.slice(5, 7)),
});

export const toMonthKey = ({ year, month }: Month) => `${year}-${pad(month)}`;

// 그 달 1일 ~ 말일
export const getMonthRange = ({ year, month }: Month) => {
  const lastDay = new Date(year, month, 0).getDate();
  return {
    startDate: `${year}-${pad(month)}-01`,
    finishDate: `${year}-${pad(month)}-${pad(lastDay)}`,
  };
};

export type ScheduleView = "list" | "calendar";

export const toScheduleView = (param: string | null): ScheduleView =>
  param === "calendar" ? "calendar" : "list";

// 캘린더로 보던 중이면 주소에 남겨, 상세 · 등록 · 수정에 갔다가 목록으로 와도 캘린더가 열리게 함
export const withScheduleView = (href: string, view: ScheduleView) =>
  view === "calendar"
    ? `${href}${href.includes("?") ? "&" : "?"}view=calendar`
    : href;

// 주소의 달 (YYYY-MM)
export const MONTH_PARAM = /^\d{4}-(0[1-9]|1[0-2])$/;

// 목록에서 열 달. 보던 달에 일정이 걸쳐 있으면 그 달, 아니면 일정이 시작한 달
export const toListMonth = (
  viewed: string | null,
  date: string,
  endDate: string,
) =>
  viewed &&
  MONTH_PARAM.test(viewed) &&
  date.slice(0, 7) <= viewed &&
  viewed <= (endDate || date).slice(0, 7)
    ? viewed
    : date.slice(0, 7);

// 상세 · 수정 화면 주소. 보던 달이 시작한 달과 다르면(달을 걸친 일정) 함께 남겨, 목록으로 올 때 보던 달이 열리게 함
export const toScheduleHref = (
  { id, date, endDate }: Schedule,
  view: ScheduleView,
  month: string | null,
  page: "" | "/edit" = "",
) => {
  const listMonth = toListMonth(month, date, endDate);
  return withScheduleView(
    listMonth !== date.slice(0, 7)
      ? `/schedule/${id}${page}?month=${listMonth}`
      : `/schedule/${id}${page}`,
    view,
  );
};

// 캘린더의 요일 순서 (일요일 시작)
export const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

// 캘린더 한 칸에 보이는 일정 줄 수. 넘치면 "+N"으로 줄임
export const CALENDAR_MAX_LANES = 3;

// 한 주 안에서 이어지는 일정 막대
export interface CalendarBar {
  schedule: Schedule;
  // 막대가 시작하는 요일(0 ~ 6)과 이어지는 날 수
  column: number;
  span: number;
  // 위에서 몇 번째 줄인지
  lane: number;
  // 앞뒤 주(달)에서 이어지는 일정인지
  continuesBefore: boolean;
  continuesAfter: boolean;
}

export interface CalendarWeek {
  // 일 ~ 토. 앞뒤 달의 날은 일정을 불러오지 않으므로 null로 비움
  dates: (string | null)[];
  bars: CalendarBar[];
  // 요일마다 줄이 모자라 감춘 일정 수
  hiddenCounts: number[];
}

// 그 달을 주 단위로 나누고, 일정을 주마다 이어지는 막대로 바꿈.
// 날짜는 모두 YYYY-MM-DD 글자로 견줘서 시간대에 흔들리지 않음
export const buildCalendarWeeks = (
  { year, month }: Month,
  schedules: Schedule[],
): CalendarWeek[] => {
  const days = getMonthDates(year, month);
  const cells: (string | null)[] = [
    ...Array<null>(WEEKDAYS.indexOf(getWeekday(days[0]))).fill(null),
    ...days,
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  // 먼저 시작한 일정, 같은 날이면 긴 일정부터 윗줄에 둠
  const sorted = [...schedules].sort(
    (a, b) =>
      a.date.localeCompare(b.date) || b.endDate.localeCompare(a.endDate),
  );

  return Array.from({ length: cells.length / 7 }, (_, weekIndex) => {
    const dates = cells.slice(weekIndex * 7, weekIndex * 7 + 7);
    const bars: CalendarBar[] = [];
    const hiddenCounts = dates.map(() => 0);
    // 줄마다 이미 막대가 놓인 마지막 요일
    const laneEnds: number[] = [];

    for (const schedule of sorted) {
      const columns = dates.flatMap((date, column) =>
        date && schedule.date <= date && date <= schedule.endDate
          ? [column]
          : [],
      );
      if (columns.length === 0) continue;
      const column = columns[0];
      const lastColumn = columns[columns.length - 1];
      const free = laneEnds.findIndex((end) => end < column);
      const lane = free === -1 ? laneEnds.length : free;
      laneEnds[lane] = lastColumn;
      if (lane >= CALENDAR_MAX_LANES) {
        columns.forEach((hidden) => (hiddenCounts[hidden] += 1));
        continue;
      }
      bars.push({
        schedule,
        column,
        span: columns.length,
        lane,
        continuesBefore: schedule.date < dates[column]!,
        continuesAfter: schedule.endDate > dates[lastColumn]!,
      });
    }
    return { dates, bars, hiddenCounts };
  });
};
