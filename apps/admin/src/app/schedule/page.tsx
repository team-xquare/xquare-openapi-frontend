"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  Suspense,
  type FormEvent,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CellStatus } from "@/components/request-status/request-status-style";
import {
  LinkRow,
  RowActions,
  RowActionsCell,
  RowActionsHead,
  RowDeleteButton,
  RowEditLink,
  RowLink,
  followRowLink,
  openRowLinkInNewTab,
} from "@/components/row-link";
import { Tag } from "@/components/tag";
import { api } from "@/lib/api";
import { errorMessage, isAbortError } from "@/lib/api-error";
import { useMyInfo } from "@/lib/my-info";
import { fetchSchedules } from "@/lib/schedules-api";
import { useToday } from "@/lib/use-today";
import {
  dedupeSchedules,
  getMonthRange,
  MONTH_PARAM,
  monthOf,
  toMonthKey,
  toSchedule,
  toScheduleHref,
  toScheduleView,
  withScheduleView,
  type Month,
  type Schedule,
  type ScheduleView,
} from "../schedule-content";
import {
  EmptyCell,
  NoticePage as SchedulePage,
  PageDescription,
  PageHead,
  PageHeading,
  PageTitle,
  PrimaryLink,
  SecondaryButton,
  VisuallyHidden,
} from "../notice/page-style";
import { DeleteScheduleModal } from "./delete-schedule-modal";
import {
  CalendarCard,
  CalendarStatus,
  Card,
  CardHead,
  CardHeading,
  CardList,
  CardMeta,
  CardTitle,
  FilterBar,
  FilterHint,
  ScheduleTable,
  Select,
  SelectBox,
  TitleCell,
  TitleText,
  ViewButton,
  ViewSwitch,
} from "./page-style";
import { TableScroll } from "../../components/table-scroll/table-scroll-style";
import { ScheduleCalendar } from "./schedule-calendar";
import { TimetableCard } from "./timetable-card";

const VIEWS: { value: ScheduleView; label: string }[] = [
  { value: "list", label: "리스트" },
  { value: "calendar", label: "캘린더" },
];

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

// 불러온 달과 함께 둬서, 달을 바꾼 직후 이전 달 목록이 잠깐 보이지 않게 함
interface Loaded<T> {
  monthKey: string;
  items: T;
}

interface LoadError {
  monthKey: string;
  message: string;
}

// useSearchParams는 미리 그릴 때 Suspense 안에 있어야 하므로, 제목과 안내는 밖에 두어 첫 화면에도 보이게 함
export default function ScheduleListPage() {
  // 시간표 카드는 ADMIN에게만 보여서 안내도 그에 맞춤
  const isAdmin = useMyInfo()?.role === "ADMIN";
  return (
    <SchedulePage>
      <PageHead>
        <PageHeading>
          <PageTitle>일정 관리</PageTitle>
          <PageDescription>
            {isAdmin
              ? "학사 일정을 관리합니다. 시간표도 여기서 볼 수 있습니다."
              : "학사 일정을 관리합니다."}
          </PageDescription>
        </PageHeading>
        <Suspense
          fallback={<PrimaryLink href="/schedule/new">학사 일정 등록</PrimaryLink>}
        >
          <NewScheduleLink />
        </Suspense>
      </PageHead>

      <Suspense fallback={<FilterHint>일정을 불러오는 중입니다.</FilterHint>}>
        <ScheduleList />
      </Suspense>
    </SchedulePage>
  );
}

// 캘린더에서 등록하러 갔다가 저장하면 캘린더로 돌아오게 함
function NewScheduleLink() {
  const view = toScheduleView(useSearchParams().get("view"));
  return (
    <PrimaryLink href={withScheduleView("/schedule/new", view)}>
      학사 일정 등록
    </PrimaryLink>
  );
}

function ScheduleList() {
  const id = useId();
  const router = useRouter();
  const today = useToday();
  const isAdmin = useMyInfo()?.role === "ADMIN";
  // 조회 버튼을 눌러 고른 달. 고르기 전에는 오늘이 있는 달을 보여 줌
  const [picked, setPicked] = useState<Month | null>(null);
  // 고르는 중인 값. 조회 버튼을 눌러야 적용됨
  const [draft, setDraft] = useState<Month | null>(null);
  // 일정을 저장한 뒤에는 /schedule?month=YYYY-MM으로 옴.
  // 이 화면은 다른 곳에 갔다 와도 상태가 남으므로, 주소의 달이 바뀔 때마다 그 달로 맞춤
  const searchParams = useSearchParams();
  const monthParam = searchParams.get("month");
  const view = toScheduleView(searchParams.get("view"));
  const [appliedParam, setAppliedParam] = useState(monthParam);
  if (monthParam !== appliedParam) {
    setAppliedParam(monthParam);
    if (monthParam && MONTH_PARAM.test(monthParam)) {
      setPicked(monthOf(monthParam));
      setDraft(null);
    }
  }
  const [schedules, setSchedules] = useState<Loaded<Schedule[]> | null>(null);
  const [scheduleError, setScheduleError] = useState<LoadError | null>(null);
  // 바뀌면 표를 다시 불러옴 (다시 시도 · 삭제 후)
  const [scheduleReloadKey, setScheduleReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<Schedule | null>(null);
  const yearSelectRef = useRef<HTMLSelectElement>(null);

  // 오늘은 브라우저에서만 알 수 있어서 미리 그릴 때는 조회할 달이 없음
  const paramMonth =
    appliedParam && MONTH_PARAM.test(appliedParam) ? monthOf(appliedParam) : null;
  const filter = picked ?? paramMonth ?? (today ? monthOf(today) : null);
  const shown = draft ?? filter;
  const monthKey = filter ? toMonthKey(filter) : null;
  const years = filter ? [filter.year - 1, filter.year, filter.year + 1] : [];

  // 다른 화면에서 돌아와 다시 보일 때도 effect가 다시 돌아 최신 목록을 받음
  useEffect(() => {
    if (!monthKey) return;
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    const request = new AbortController();
    fetchSchedules(getMonthRange(monthOf(monthKey)), request.signal)
      .then((list) => {
        setSchedules({
          monthKey,
          // 나이스 일정도 함께 보여 줘서 같은 일정을 또 등록하지 않게 함.
          // 여러 날 일정은 그 달과 겹치기만 해도 오므로 id로 중복을 걸러 냄
          items: dedupeSchedules(list.map(toSchedule)),
        });
        setScheduleError(null);
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setScheduleError({
          monthKey,
          message: errorMessage(error, "학사 일정을 불러오지 못했습니다."),
        });
      });
    return () => request.abort();
  }, [monthKey, router, scheduleReloadKey]);

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 열려 있던 삭제 모달이 돌아왔을 때 배경 없이 남지 않도록 숨겨질 때 닫음
  useLayoutEffect(() => {
    return () => setDeleteTarget(null);
  }, []);

  // 지금 고른 달의 결과만 씀
  const scheduleRows =
    schedules?.monthKey === monthKey ? schedules.items : null;
  const scheduleLoadError =
    scheduleError?.monthKey === monthKey ? scheduleError.message : "";

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!shown) return;
    setPicked(shown);
    // 주소에도 남겨, 같은 달에서 다시 저장해 돌아왔을 때도 그 달로 맞춰지게 함
    router.replace(
      withScheduleView(`/schedule?month=${toMonthKey(shown)}`, view),
    );
  };

  // 보기는 주소에만 둬서 새로고침하거나 뒤로 와도 그대로 열림. 보던 달도 함께 남김
  const changeView = (next: ScheduleView) =>
    router.replace(
      withScheduleView(
        monthKey ? `/schedule?month=${monthKey}` : "/schedule",
        next,
      ),
      { scroll: false },
    );

  // 리스트와 캘린더가 같이 쓰는 안내. 이미 보이는 일정이 있어도 다시 불러오다 실패하면 알림
  const scheduleStatus = scheduleLoadError ? (
    <CellStatus role="alert">
      {scheduleLoadError}
      <SecondaryButton
        type="button"
        onClick={() => {
          setScheduleError(null);
          setScheduleReloadKey((key) => key + 1);
        }}
      >
        다시 시도
      </SecondaryButton>
    </CellStatus>
  ) : scheduleRows === null ? (
    "학사 일정을 불러오는 중입니다."
  ) : scheduleRows.length === 0 ? (
    `${filter?.month}월 학사 일정이 없습니다.`
  ) : null;

  return (
    <>
      <FilterBar
        role="search"
        aria-label="일정 조회 조건"
        onSubmit={handleSearch}
      >
        <SelectBox width={140}>
          <Select
            ref={yearSelectRef}
            aria-label="연도"
            value={shown?.year ?? ""}
            disabled={!shown}
            onChange={(event) =>
              shown && setDraft({ ...shown, year: Number(event.target.value) })
            }
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}년
              </option>
            ))}
          </Select>
        </SelectBox>
        <SelectBox width={120}>
          <Select
            aria-label="월"
            value={shown?.month ?? ""}
            disabled={!shown}
            onChange={(event) =>
              shown && setDraft({ ...shown, month: Number(event.target.value) })
            }
          >
            {MONTHS.map((month) => (
              <option key={month} value={month}>
                {month}월
              </option>
            ))}
          </Select>
        </SelectBox>
        <SecondaryButton type="submit" disabled={!shown}>
          조회
        </SecondaryButton>
        <ViewSwitch role="group" aria-label="보기 방식">
          {VIEWS.map(({ value, label }) => (
            <ViewButton
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => changeView(value)}
            >
              {label}
            </ViewButton>
          ))}
        </ViewSwitch>
      </FilterBar>

      <FilterHint>
        {view === "calendar"
          ? "날짜를 누르면 그날 일정을 등록합니다. 테두리만 있는 일정은 나이스 일정으로, 보기만 할 수 있습니다."
          : "학교에서 등록한 일정은 수정·삭제할 수 있습니다. 나이스 일정은 보기만 할 수 있습니다."}
      </FilterHint>

      <CardList>
        {view === "calendar" ? (
          <CalendarCard aria-labelledby={`${id}-schedule`}>
            <CardHead>
              <CardHeading>
                {/* 위의 선택 상자는 조회 전에도 바뀌므로 지금 보이는 달을 적음 */}
                <CardTitle id={`${id}-schedule`}>
                  {filter && `${filter.year}년 ${filter.month}월 `}학사 일정
                </CardTitle>
              </CardHeading>
            </CardHead>
            {scheduleStatus && <CalendarStatus>{scheduleStatus}</CalendarStatus>}
            {filter && scheduleRows && (
              <ScheduleCalendar
                month={filter}
                schedules={scheduleRows}
                today={today}
              />
            )}
          </CalendarCard>
        ) : (
          <Card aria-labelledby={`${id}-schedule`}>
            <CardHead>
              <CardHeading>
                <CardTitle id={`${id}-schedule`}>학사 일정</CardTitle>
                <CardMeta>학교 입력 · 나이스</CardMeta>
              </CardHeading>
            </CardHead>

            <TableScroll>
              <ScheduleTable aria-labelledby={`${id}-schedule`}>
                <thead>
                  <tr>
                    <th scope="col">날짜</th>
                    <th scope="col">제목</th>
                    <th scope="col">설명</th>
                    <RowActionsHead scope="col">
                      <VisuallyHidden>관리</VisuallyHidden>
                    </RowActionsHead>
                  </tr>
                </thead>
                <tbody>
                  {scheduleRows?.map((schedule) => (
                    <LinkRow
                      key={schedule.id}
                      onClick={followRowLink}
                      onAuxClick={openRowLinkInNewTab}
                    >
                      <td>
                        <RowLink
                          href={toScheduleHref(schedule, "list", monthKey)}
                          data-row-link
                        >
                          {schedule.endDate > schedule.date
                            ? `${schedule.date} ~ ${schedule.endDate}`
                            : schedule.date}
                        </RowLink>
                      </td>
                      <td title={schedule.title}>
                        <TitleCell>
                          <TitleText>{schedule.title}</TitleText>
                          {schedule.source === "NEIS" && (
                            <Tag $tone="neis">나이스</Tag>
                          )}
                        </TitleCell>
                      </td>
                      <td title={schedule.description}>{schedule.description}</td>
                      <RowActionsCell>
                        {/* 나이스 일정은 서버가 수정 · 삭제를 막으므로 버튼을 두지 않음 */}
                        {schedule.source === "SCHOOL" && (
                          <RowActions>
                            <RowEditLink
                              href={`/schedule/${schedule.id}/edit`}
                              aria-label={`${schedule.title} 수정`}
                            >
                              수정
                            </RowEditLink>
                            <RowDeleteButton
                              type="button"
                              aria-label={`${schedule.title} 삭제`}
                              onClick={() => setDeleteTarget(schedule)}
                            >
                              삭제
                            </RowDeleteButton>
                          </RowActions>
                        )}
                      </RowActionsCell>
                    </LinkRow>
                  ))}
                  {scheduleStatus && (
                    <tr>
                      <EmptyCell colSpan={4}>{scheduleStatus}</EmptyCell>
                    </tr>
                  )}
                </tbody>
              </ScheduleTable>
            </TableScroll>
          </Card>
        )}

        {isAdmin && <TimetableCard />}
      </CardList>

      {deleteTarget && (
        <DeleteScheduleModal
          schedule={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={() => {
            // 지운 행은 바로 빼고, 그 사이 바뀐 내용까지 맞추도록 목록을 다시 받음
            setSchedules(
              (prev) =>
                prev && {
                  ...prev,
                  items: prev.items.filter(
                    (schedule) => schedule.id !== deleteTarget.id,
                  ),
                },
            );
            setScheduleReloadKey((key) => key + 1);
            // 지운 행의 삭제 버튼이 사라져 포커스가 갈 곳이 없으므로 조회 조건으로 옮김
            yearSelectRef.current?.focus();
          }}
        />
      )}
    </>
  );
}
