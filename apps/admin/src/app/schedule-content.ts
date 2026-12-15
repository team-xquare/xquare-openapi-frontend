import type { ScheduleResponse } from "@/lib/schedules-api";
import type { StudySupervisorDayResponse } from "@/lib/study-supervisors-api";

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
}

export interface Supervision {
  date: string;
  // 배정되지 않은 층은 비워 둠
  floor2?: string;
  floor3?: string;
  floor4?: string;
}

export interface Month {
  year: number;
  month: number;
}

// 나이스에서 받아온 일정(source NEIS)은 이 화면에서 고치지 않으므로 학교가 등록한 일정만 씀
export const isSchoolSchedule = (response: ScheduleResponse) =>
  response.source === "SCHOOL";

export const toSchedule = (response: ScheduleResponse): Schedule => ({
  id: String(response.id),
  date: response.date,
  endDate: response.endDate ?? response.date,
  title: response.title,
  description: response.content || undefined,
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

// 배정이 없는 날(id null)은 자습 감독 표에 넣지 않음
export const toSupervisions = (days: StudySupervisorDayResponse[]) =>
  days
    .filter((day) => day.id !== null)
    .map((day): Supervision => {
      const teacherOf = (floor: number) =>
        day.supervisors.find((item) => item.floor === floor)?.teacher?.name;
      return {
        date: day.date,
        floor2: teacherOf(2),
        floor3: teacherOf(3),
        floor4: teacherOf(4),
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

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
