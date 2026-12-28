"use client";

import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CellStatus,
  LoadStatus,
} from "@/components/request-status/request-status-style";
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
import { TableScroll } from "@/components/table-scroll/table-scroll-style";
import { api } from "@/lib/api";
import { errorMessage, isAbortError } from "@/lib/api-error";
import { fetchMeals, type MealResponse } from "@/lib/meals-api";
import { useToday } from "@/lib/use-today";
import {
  MEAL_TIMES,
  getListYears,
  getMonthDates,
  getWeekday,
  isWeekend,
} from "../meal-content";
import { MONTH_PARAM, monthOf, toMonthKey } from "../schedule-content";
import {
  NoticePage as MealPage,
  PageDescription,
  PageHead,
  PageHeading,
  PageTitle,
  PrimaryLink,
  SecondaryButton,
  VisuallyHidden,
} from "../notice/page-style";
import { DeleteMealModal } from "./delete-meal-modal";
import {
  DayBadge,
  FilterBar,
  ListHint,
  MealTable,
  MenuCell,
  MenuNone,
  Select,
  SelectBox,
  Weekday,
} from "./page-style";
import { BulkLink, BulkNotice, HeadActions } from "@/components/bulk-paste";

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

export default function MealListPage() {
  // 처음 보여 줄 달은 오늘이 있는 달. 미리 그릴 때와 hydration 때는 오늘을 몰라(null) 불러오는 중으로 둠
  const today = useToday();

  return (
    <MealPage>
      <PageHead>
        <PageHeading>
          <PageTitle>급식 관리</PageTitle>
          <PageDescription>날짜별 급식을 직접 등록하고 고칩니다.</PageDescription>
        </PageHeading>
        <HeadActions>
          <BulkLink href="/meal/bulk">일괄 등록</BulkLink>
          <PrimaryLink href="/meal/new">급식 등록</PrimaryLink>
        </HeadActions>
      </PageHead>
      <BulkNotice listPath="/meal" />

      {/* useSearchParams는 미리 그릴 때 Suspense 안에 있어야 함 */}
      <Suspense fallback={<MealListLoading />}>
        {today ? <MealMonthList today={today} /> : <MealListLoading />}
      </Suspense>
    </MealPage>
  );
}

function MealListLoading() {
  return (
    <LoadStatus role="status">
      <p>급식 목록을 불러오는 중입니다.</p>
    </LoadStatus>
  );
}

// 조회 조건과 그 달의 급식. 오늘(today, YYYY-MM-DD)이 있는 달부터 보여 줌.
// 급식을 저장한 뒤에는 /meal?month=YYYY-MM으로 와서 저장한 달을 보여 줌
function MealMonthList({ today }: { today: string }) {
  const router = useRouter();
  const [baseYear, baseMonth] = today.split("-").map(Number);
  // 이 화면은 다른 곳에 갔다 와도 상태가 남으므로, 주소의 달이 바뀔 때마다 그 달로 맞춤
  // 주소에 달이 없거나 연도 목록 밖이면 오늘이 있는 달
  const years = getListYears(baseYear);
  const toShownMonth = (param: string | null) => {
    const shown = param && MONTH_PARAM.test(param) ? monthOf(param) : null;
    return shown && years.includes(shown.year)
      ? shown
      : { year: baseYear, month: baseMonth };
  };
  const monthParam = useSearchParams().get("month");
  const [appliedParam, setAppliedParam] = useState(monthParam);
  const [year, setYear] = useState(() => toShownMonth(monthParam).year);
  const [month, setMonth] = useState(() => toShownMonth(monthParam).month);
  const [period, setPeriod] = useState(() => toShownMonth(monthParam));
  if (monthParam !== appliedParam) {
    setAppliedParam(monthParam);
    const shown = toShownMonth(monthParam);
    setYear(shown.year);
    setMonth(shown.month);
    // 같은 달이면 period를 새로 만들지 않아 같은 달을 다시 불러오지 않게 함
    if (shown.year !== period.year || shown.month !== period.month) {
      setPeriod(shown);
    }
  }
  // 불러온 급식과 실패 문구는 어느 달 것인지 같이 둬서, 달을 바꾼 직후 지난 달 것을 보이지 않게 함
  const [loaded, setLoaded] = useState<{
    period: string;
    meals: MealResponse[];
  } | null>(null);
  const [loadError, setLoadError] = useState<{
    period: string;
    message: string;
  } | null>(null);
  // 바뀌면 급식을 다시 불러옴 (다시 시도)
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<MealResponse | null>(null);
  const yearSelectRef = useRef<HTMLSelectElement>(null);

  const periodKey = `${period.year}-${period.month}`;

  // 다른 화면에서 돌아와 다시 보일 때와 조회를 누를 때도 effect가 다시 돌아 최신 급식을 받음
  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    const key = `${period.year}-${period.month}`;
    const dates = getMonthDates(period.year, period.month);
    const request = new AbortController();
    fetchMeals(
      { startDate: dates[0], finishDate: dates[dates.length - 1] },
      request.signal,
    )
      .then((response) => {
        setLoaded({ period: key, meals: response.meals });
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setLoadError({
          period: key,
          message: errorMessage(error, "급식 목록을 불러오지 못했습니다."),
        });
      });
    return () => request.abort();
  }, [router, period, reloadKey]);

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 열려 있던 삭제 모달이 돌아왔을 때 배경 없이 남지 않도록 숨겨질 때 닫음
  useLayoutEffect(() => {
    return () => setDeleteTarget(null);
  }, []);

  // 처음 불러오기 전이거나 다른 달을 불러오는 중이면 null
  const meals = loaded?.period === periodKey ? loaded.meals : null;
  const error = loadError?.period === periodKey ? loadError.message : "";

  const days = getMonthDates(period.year, period.month).map((date) => ({
    date,
    weekday: getWeekday(date),
    weekend: isWeekend(date),
    meal: meals?.find((meal) => meal.date === date),
  }));

  // 연·월을 바꾼 뒤 조회 버튼(또는 Enter)을 눌렀을 때 바꿈
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // 주소만 바꾸면 위에서 주소의 달로 맞춤. 같은 달에서 다시 저장해 돌아왔을 때도 그 달로 맞춰짐
    router.replace(`/meal?month=${toMonthKey({ year, month })}`);
  };

  return (
    <>
      <FilterBar role="search" aria-label="조회할 달" onSubmit={handleSearch}>
        <SelectBox width={150}>
          <Select
            ref={yearSelectRef}
            value={year}
            aria-label="연도"
            onChange={(event) => setYear(Number(event.target.value))}
          >
            {years.map((option) => (
              <option key={option} value={option}>
                {option}년
              </option>
            ))}
          </Select>
        </SelectBox>
        <SelectBox width={130}>
          <Select
            value={month}
            aria-label="월"
            onChange={(event) => setMonth(Number(event.target.value))}
          >
            {MONTHS.map((option) => (
              <option key={option} value={option}>
                {option}월
              </option>
            ))}
          </Select>
        </SelectBox>
        <SecondaryButton type="submit">조회</SecondaryButton>
      </FilterBar>
      <ListHint>
        등록하지 않은 날짜는 미등록으로, 주말과 급식 없음으로 저장한 날은 급식 없음으로
        표시됩니다.
      </ListHint>

      {/* 급식이 이미 보이는데 다시 불러오기가 실패하면 실패 문구 자리가 없어 날짜 목록 위에 알림 */}
      {meals && error && (
        <CellStatus role="alert">
          {error} 지금 보이는 목록은 최신이 아닐 수 있습니다.
          <SecondaryButton
            type="button"
            onClick={() => {
              setLoadError(null);
              setReloadKey((key) => key + 1);
            }}
          >
            다시 시도
          </SecondaryButton>
        </CellStatus>
      )}

      {/* 불러오기 전에는 모든 날이 미등록으로 보이지 않도록 표 대신 상태 문구를 둠 */}
      {meals ? (
        <TableScroll>
          <MealTable aria-label={`${period.year}년 ${period.month}월 급식`}>
            <thead>
              <tr>
                <th scope="col">날짜</th>
                {MEAL_TIMES.map(({ key, label }) => (
                  <th key={key} scope="col">
                    {label}
                  </th>
                ))}
                <RowActionsHead scope="col">
                  <VisuallyHidden>관리</VisuallyHidden>
                </RowActionsHead>
              </tr>
            </thead>
            <tbody>
              {days.map(({ date, weekday, weekend, meal }) => {
                // 급식 없음으로 저장한 날(noMeal)은 행이 있어도 메뉴 대신 급식 없음으로 보여 줌
                const state = meal?.noMeal
                  ? "off"
                  : meal
                    ? "registered"
                    : weekend
                      ? "off"
                      : "empty";
                // 행을 누르면 등록된 날은 상세, 미등록 평일은 입력 화면으로 감
                const href = meal
                  ? `/meal/${date}`
                  : state === "empty"
                    ? `/meal/new?date=${date}`
                    : null;
                const [, month, day] = date.split("-").map(Number);
                const label = (
                  <>
                    {month}/{day}
                    <Weekday data-weekend={weekend ? "" : undefined}>
                      ({weekday})
                    </Weekday>
                  </>
                );
                const Row = href ? LinkRow : "tr";

                return (
                  <Row
                    key={date}
                    data-state={state}
                    onClick={href ? followRowLink : undefined}
                    onAuxClick={href ? openRowLinkInNewTab : undefined}
                  >
                    <td>
                      {href ? (
                        <RowLink href={href} data-row-link>
                          {label}
                        </RowLink>
                      ) : (
                        label
                      )}
                    </td>
                    {meal && !meal.noMeal ? (
                      MEAL_TIMES.map(({ key, label: time }) => (
                        <MenuCell key={key} aria-label={`${date} ${time}`}>
                          {meal[key].length > 0 ? (
                            meal[key].join(" · ")
                          ) : (
                            <MenuNone>없음</MenuNone>
                          )}
                        </MenuCell>
                      ))
                    ) : (
                      <td colSpan={MEAL_TIMES.length}>
                        {state === "empty" ? (
                          <DayBadge data-tone="warning">미등록</DayBadge>
                        ) : (
                          <DayBadge>급식 없음</DayBadge>
                        )}
                      </td>
                    )}
                    <RowActionsCell>
                      {meal ? (
                        <RowActions>
                          <RowEditLink
                            href={`/meal/${date}/edit`}
                            aria-label={`${date} 급식 수정`}
                          >
                            수정
                          </RowEditLink>
                          <RowDeleteButton
                            type="button"
                            aria-label={`${date} 급식 삭제`}
                            onClick={() => setDeleteTarget(meal)}
                          >
                            삭제
                          </RowDeleteButton>
                        </RowActions>
                      ) : (
                        state === "empty" && (
                          <RowActions>
                            <RowEditLink
                              href={`/meal/new?date=${date}`}
                              aria-label={`${date} 급식 입력`}
                            >
                              입력
                            </RowEditLink>
                          </RowActions>
                        )
                      )}
                    </RowActionsCell>
                  </Row>
                );
              })}
            </tbody>
          </MealTable>
        </TableScroll>
      ) : error ? (
        <LoadStatus role="alert">
          <p>{error}</p>
          <SecondaryButton
            type="button"
            onClick={() => {
              setLoadError(null);
              setReloadKey((key) => key + 1);
            }}
          >
            다시 시도
          </SecondaryButton>
        </LoadStatus>
      ) : (
        <LoadStatus role="status">
          <p>
            {period.year}년 {period.month}월 급식을 불러오는 중입니다.
          </p>
        </LoadStatus>
      )}

      {deleteTarget && (
        <DeleteMealModal
          meal={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={() => {
            // 지운 급식은 바로 빼고, 그 사이 바뀐 내용까지 맞추도록 목록을 다시 받음
            setLoaded(
              (prev) =>
                prev && {
                  ...prev,
                  meals: prev.meals.filter((meal) => meal.id !== deleteTarget.id),
                },
            );
            setReloadKey((key) => key + 1);
            // 지운 행의 삭제 버튼이 사라져 포커스가 갈 곳이 없으므로 조회 조건으로 옮김
            yearSelectRef.current?.focus();
          }}
        />
      )}
    </>
  );
}
