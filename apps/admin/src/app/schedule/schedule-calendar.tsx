import { getWeekday } from "../meal-content";
import {
  buildCalendarWeeks,
  CALENDAR_MAX_LANES,
  toMonthKey,
  toScheduleHref,
  WEEKDAYS,
  withScheduleView,
  type Month,
  type Schedule,
} from "../schedule-content";
import {
  BlankDay,
  CalendarBox,
  CalendarWeekdays,
  CalendarWeekRow,
  DayItem,
  DayLink,
  DayNumber,
  MoreLink,
  ScheduleBar,
  ScheduleBarTitle,
} from "./page-style";

// 스크린 리더가 읽을 날짜. "12월 5일 토요일"
const toSpokenDate = (date: string) =>
  `${Number(date.slice(5, 7))}월 ${Number(date.slice(8, 10))}일 ${getWeekday(date)}요일`;

const toSpokenPeriod = ({ date, endDate }: Schedule) =>
  endDate > date
    ? `${toSpokenDate(date)}부터 ${toSpokenDate(endDate)}까지`
    : toSpokenDate(date);

// 월간 캘린더. 날짜 칸 전체가 등록 링크이고, 일정은 그 위에 겹쳐 놓음 (링크 안에 링크를 넣지 않음)
export function ScheduleCalendar({
  month,
  schedules,
  today,
}: {
  month: Month;
  schedules: Schedule[];
  today: string | null;
}) {
  const listHref = `/schedule?month=${toMonthKey(month)}`;

  return (
    <CalendarBox>
      {/* 날짜 링크가 요일까지 읽으므로 머리줄은 읽지 않음 */}
      <CalendarWeekdays aria-hidden="true">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </CalendarWeekdays>
      {buildCalendarWeeks(month, schedules).map((week, weekIndex) => (
        <CalendarWeekRow key={weekIndex}>
          {week.dates.map((date, column) => {
            const gridColumn = column + 1;
            if (!date) {
              return (
                <BlankDay key={column} aria-hidden="true" style={{ gridColumn }} />
              );
            }
            const hiddenCount = week.hiddenCounts[column];
            return (
              <DayItem key={column}>
                <DayLink
                  href={withScheduleView(`/schedule/new?date=${date}`, "calendar")}
                  aria-label={`${date === today ? "오늘, " : ""}${toSpokenDate(date)}, 일정 등록`}
                  aria-current={date === today ? "date" : undefined}
                  style={{ gridColumn }}
                >
                  <DayNumber>{Number(date.slice(8, 10))}</DayNumber>
                </DayLink>
                {week.bars
                  .filter((bar) => bar.column === column)
                  .map(
                    ({
                      schedule,
                      span,
                      lane,
                      continuesBefore,
                      continuesAfter,
                    }) => (
                      <ScheduleBar
                        key={schedule.id}
                        href={toScheduleHref(
                          schedule,
                          "calendar",
                          toMonthKey(month),
                        )}
                        title={schedule.title}
                        aria-label={`${schedule.title}${schedule.source === "NEIS" ? ", 나이스 일정" : ""}, ${toSpokenPeriod(schedule)}`}
                        data-neis={schedule.source === "NEIS" || undefined}
                        data-continues-before={continuesBefore || undefined}
                        data-continues-after={continuesAfter || undefined}
                        // 1행은 날짜 숫자
                        style={{
                          gridColumn: `${gridColumn} / span ${span}`,
                          gridRow: lane + 2,
                        }}
                      >
                        <ScheduleBarTitle>{schedule.title}</ScheduleBarTitle>
                      </ScheduleBar>
                    ),
                  )}
                {hiddenCount > 0 && (
                  <MoreLink
                    href={listHref}
                    aria-label={`${toSpokenDate(date)} 일정 ${hiddenCount}개 더, 리스트로 보기`}
                    style={{ gridColumn, gridRow: CALENDAR_MAX_LANES + 2 }}
                  >
                    +{hiddenCount}
                  </MoreLink>
                )}
              </DayItem>
            );
          })}
        </CalendarWeekRow>
      ))}
    </CalendarBox>
  );
}
