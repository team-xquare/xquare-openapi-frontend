"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import {
  FormError,
  FormSuccess,
  LoadStatus,
} from "@/components/request-status/request-status-style";
import { api } from "@/lib/api";
import { errorMessage, isAbortError } from "@/lib/api-error";
import {
  MEAL_MENU_MAX_COUNT,
  MEAL_MENU_MAX_LENGTH,
  createMeal,
  fetchMeals,
  updateMeal,
  type MealRequest,
  type MealResponse,
} from "@/lib/meals-api";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import {
  MEAL_TIMES,
  getNextDate,
  getWeekday,
  type MealTime,
} from "../meal-content";
import {
  ActionGroup,
  FieldLabel,
  FormCard,
  FormField,
  NoticePage as MealPage,
  PageDescription,
  PageHead,
  PageHeading,
  PageTitle,
  PrimaryButton,
  PrimaryLink,
  RequiredMark,
  DangerOutlineButton,
  SecondaryButton,
} from "../notice/page-style";
import { DeleteMealModal } from "./delete-meal-modal";
import {
  DateInput,
  ErrorLink,
  ErrorText,
  Hint,
  MealFormActions,
  MealFormBox,
  MenuChip,
  MenuChips,
  MenuTextarea,
  SecondaryLink,
} from "./page-style";

type MenuText = Record<MealTime, string>;

const toMenuText = (meal?: MealResponse): MenuText => ({
  breakfast: meal?.breakfast.join("\n") ?? "",
  lunch: meal?.lunch.join("\n") ?? "",
  dinner: meal?.dinner.join("\n") ?? "",
});

// 수정 화면의 `복제해서 새로 등록`이 메뉴를 넘기는 곳. 메뉴는 길어서 주소에 넣지 않음
const MEAL_COPY_KEY = "admin:meal-copy";

const parseCopiedMenu = (saved: string | null): MenuText | null => {
  try {
    const value = JSON.parse(saved ?? "null");
    return MEAL_TIMES.every(({ key }) => typeof value?.[key] === "string")
      ? value
      : null;
  } catch {
    return null;
  }
};

// 줄바꿈 · 쉼표 · 탭(엑셀에서 가로로 복사)으로 메뉴를 나눔. 닭강정(1,5,6)처럼
// 괄호 안의 알레르기 번호 쉼표는 나누지 않음. 빈 칸과 앞뒤 공백은 메뉴로 보지 않고,
// 붙여 넣은 제어 문자는 서버가 받지 않아 연속 공백과 함께 한 칸으로 바꿈
const toLines = (text: string) =>
  text
    .split(/\n|\t|,(?![^(]*\))/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);

// 엑셀에서 여러 줄 셀을 복사하면 셀 전체가 큰따옴표로 감싸이고 안의 "는 ""로 와서 되돌림.
// 줄바꿈이 있고 앞뒤가 "일 때만 엑셀 셀로 봄. 아니면 null
const unquoteExcelCell = (text: string) => {
  const trimmed = text.trim();
  if (
    !trimmed.includes("\n") ||
    trimmed.length < 2 ||
    !trimmed.startsWith('"') ||
    !trimmed.endsWith('"')
  ) {
    return null;
  }
  return trimmed.slice(1, -1).replace(/""/g, '"');
};

// 서버가 끼니마다 메뉴 20개, 메뉴 하나는 50자까지만 받아서 저장 전에 막음
const getMenuError = (lines: string[], label: string) => {
  if (lines.length > MEAL_MENU_MAX_COUNT) {
    return `${label} 메뉴는 ${MEAL_MENU_MAX_COUNT}개까지 입력할 수 있습니다.`;
  }
  if (lines.some((line) => line.length > MEAL_MENU_MAX_LENGTH)) {
    return `${label} 메뉴 하나는 ${MEAL_MENU_MAX_LENGTH}자까지 입력할 수 있습니다.`;
  }
  return "";
};

// 그 날짜의 급식. 하루에 한 건이라 없으면 null
async function fetchMealOn(date: string, signal?: AbortSignal) {
  const response = await fetchMeals({ startDate: date, finishDate: date }, signal);
  return response.meals.find((meal) => meal.date === date) ?? null;
}

// 등록과 수정이 같은 폼을 씀. meal이 있으면 수정 화면
// 등록 화면은 목록·홈의 `입력`에서 넘어온 날짜(initialDate)와 복제한 메뉴(copiedMenu)를 미리 채움
export function MealForm({
  meal,
  initialDate = "",
  copiedMenu,
}: {
  meal?: MealResponse;
  initialDate?: string;
  copiedMenu?: MenuText;
}) {
  const id = useId();
  const startDate = meal?.date ?? initialDate;
  const initialMenu = copiedMenu ?? toMenuText(meal);
  const [date, setDate] = useState(startDate);
  const [menu, setMenu] = useState(initialMenu);
  const [dateError, setDateError] = useState("");
  // 이미 급식이 있어 막힌 날짜. 날짜를 고르면 미리 확인하고, 날짜를 바꾸면 안내가 사라짐
  const [duplicateDate, setDuplicateDate] = useState("");
  const isTaken = duplicateDate !== "" && duplicateDate === date;
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  // `저장하고 계속 등록`으로 방금 등록한 급식 안내
  const [saved, setSaved] = useState("");
  const [deleting, setDeleting] = useState(false);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const menuRefs = useRef<Partial<Record<MealTime, HTMLTextAreaElement | null>>>(
    {},
  );
  // 진행 중인 저장 요청. 화면을 떠나면 취소해서 다른 화면을 목록으로 덮어쓰지 않게 함
  const requestRef = useRef<AbortController | null>(null);

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 다시 들어오면 처음 값으로 보이도록 숨겨질 때 초기화
  useLayoutEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
      setDate(meal?.date ?? initialDate);
      setMenu(copiedMenu ?? toMenuText(meal));
      setDateError("");
      setDuplicateDate("");
      setSubmitting(false);
      setError("");
      setSaved("");
      setDeleting(false);
    };
  }, [meal, initialDate, copiedMenu]);

  // 날짜를 고르면 저장 전에 그 날짜에 급식이 있는지 확인. 날짜를 빨리 바꾸면 앞 요청을 취소해
  // 마지막 날짜의 결과만 남김. 수정 화면의 자기 날짜는 겹침이 아님.
  // 확인에 실패하면 저장할 때 다시 확인하므로 따로 알리지 않음
  useEffect(() => {
    if (date === "" || date === meal?.date) return;
    const request = new AbortController();
    fetchMealOn(date, request.signal)
      .then((existing) => {
        if (request.signal.aborted) return;
        setDuplicateDate(existing && !existing.noMeal ? date : "");
      })
      .catch(() => {});
    return () => request.abort();
  }, [date, meal?.date]);

  // 끼니마다 나눈 메뉴. 태그 · 검사 · 저장이 모두 이 값을 씀
  const menuItems = Object.fromEntries(
    MEAL_TIMES.map(({ key }) => [key, toLines(menu[key])]),
  ) as Record<MealTime, string[]>;
  const menuErrors = Object.fromEntries(
    MEAL_TIMES.map(({ key, label }) => [
      key,
      getMenuError(menuItems[key], label),
    ]),
  ) as Record<MealTime, string>;
  const isChanged =
    date !== startDate ||
    MEAL_TIMES.some(
      ({ key }) =>
        menuItems[key].join("\n") !== toLines(initialMenu[key]).join("\n"),
    );
  // 수정 화면의 `바뀐 것 없음`만 버튼을 막음. 세 끼를 모두 비우면 급식 없음으로 저장됨
  const canSave = (!meal || isChanged) && !submitting && !isTaken;

  // 등록 화면은 `저장하고 계속 등록` 뒤 다음 날짜로 넘어가므로 입력값 자체를 견줌
  const { leaveModal, confirmLeave, leave, markSaved } = useLeaveGuard(
    meal ? isChanged : { date, menu },
    "/meal",
  );
  const goToList = () => leave("/meal");
  // 저장된 메뉴로 새 등록 화면을 채움
  const copyToNew = () => {
    if (!meal) return;
    sessionStorage.setItem(MEAL_COPY_KEY, JSON.stringify(toMenuText(meal)));
    leave("/meal/new?copy");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSave) return;
    // 어느 버튼으로 제출했는지로 `저장하고 계속 등록`을 알아봄. 수정 화면에는 그 버튼이 없음
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const keepGoing = !meal && submitter?.dataset.continue === "true";
    const invalidMenu = MEAL_TIMES.find(({ key }) => menuErrors[key]);
    if (date === "" || invalidMenu) {
      setDateError(date === "" ? "날짜를 선택하세요." : "");
      if (date === "") dateInputRef.current?.focus();
      else if (invalidMenu) menuRefs.current[invalidMenu.key]?.focus();
      return;
    }

    const request = new AbortController();
    requestRef.current = request;
    setSubmitting(true);
    setError("");
    setSaved("");
    setDateError("");
    try {
      // 하루에 급식은 한 건이라 고른 날짜에 이미 급식이 있으면 막음.
      // 급식 없음으로 저장한 날은 서버가 새 급식으로 바꿔 주므로 막지 않음.
      // 수정 화면에서 날짜를 그대로 두면 그 급식 자신이라 확인하지 않음
      if (date !== meal?.date) {
        const existing = await fetchMealOn(date, request.signal);
        if (request.signal.aborted) return;
        if (existing && !existing.noMeal) {
          // 저장 중이라 막혀 있던 날짜 칸을 먼저 풀어야 포커스가 감
          requestRef.current = null;
          flushSync(() => {
            setSubmitting(false);
            setDateError(`${date}에는 이미 등록된 급식이 있습니다.`);
            setDuplicateDate(date);
          });
          dateInputRef.current?.focus();
          return;
        }
      }

      // 나눈 메뉴를 끼니마다 배열로 보냄
      const body: MealRequest = {
        date,
        breakfast: menuItems.breakfast,
        lunch: menuItems.lunch,
        dinner: menuItems.dinner,
      };
      if (meal) {
        await updateMeal(meal.id, body, request.signal);
      } else {
        await createMeal(body, request.signal);
      }
      if (!request.signal.aborted) {
        requestRef.current = null;
        if (keepGoing) {
          // 메뉴를 비우고 다음 평일로 넘김. 저장 중에 막혀 있던 칸을 먼저 풀어야 포커스가 감
          flushSync(() => {
            setDate(getNextDate(date));
            setMenu(toMenuText());
            setSubmitting(false);
            setSaved(`${date} 급식 등록됨`);
          });
          dateInputRef.current?.focus();
          markSaved();
        } else {
          // 목록으로 가는 동안 저장을 한 번 더 누르지 않도록 잠금을 풀지 않음
          goToList();
        }
      }
    } catch (saveError) {
      if (isAbortError(saveError) || request.signal.aborted) return;
      setError(errorMessage(saveError, "급식을 저장하지 못했습니다."));
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setSubmitting(false);
      }
    }
  };

  return (
    <MealPage>
      <PageHead>
        <PageHeading>
          <PageTitle>{meal ? "급식 수정" : "급식 등록"}</PageTitle>
          <PageDescription>
            {meal
              ? `${meal.date} · ${getWeekday(meal.date)}요일`
              : "날짜를 골라 급식 메뉴를 등록합니다."}
          </PageDescription>
        </PageHeading>
        {meal && (
          <SecondaryButton
            type="button"
            disabled={submitting}
            onClick={() => confirmLeave(copyToNew)}
          >
            복제해서 새로 등록
          </SecondaryButton>
        )}
      </PageHead>

      <MealFormBox onSubmit={handleSubmit} noValidate>
        <FormCard>
          <FormField>
            <FieldLabel htmlFor={`${id}-date`}>
              날짜<RequiredMark aria-hidden="true">*</RequiredMark>
            </FieldLabel>
            <DateInput
              ref={dateInputRef}
              id={`${id}-date`}
              type="date"
              value={date}
              required
              disabled={submitting}
              aria-invalid={dateError || isTaken ? true : undefined}
              aria-describedby={
                dateError || isTaken
                  ? `${id}-date-hint ${id}-date-error`
                  : `${id}-date-hint`
              }
              onChange={(event) => {
                setDate(event.target.value);
                setDateError("");
              }}
            />
            <Hint id={`${id}-date-hint`}>
              같은 날짜가 이미 있으면 저장할 수 없습니다.
            </Hint>
            {(dateError || isTaken) && (
              <ErrorText id={`${id}-date-error`} role="alert">
                {dateError || "이미 등록된 날짜입니다."}
                {isTaken && (
                  <ErrorLink href={`/meal/${date}/edit`}>
                    그 날짜 수정하기
                  </ErrorLink>
                )}
              </ErrorText>
            )}
          </FormField>

          {MEAL_TIMES.map(({ key, label }, index) => (
            <FormField key={key}>
              <FieldLabel htmlFor={`${id}-${key}`}>{label}</FieldLabel>
              <MenuTextarea
                ref={(element) => {
                  menuRefs.current[key] = element;
                }}
                id={`${id}-${key}`}
                rows={7}
                value={menu[key]}
                placeholder="메뉴를 쉼표(,)나 줄바꿈으로 나눠 입력하세요"
                disabled={submitting}
                aria-invalid={menuErrors[key] ? true : undefined}
                aria-describedby={
                  menuErrors[key]
                    ? `${id}-menu-hint ${id}-${key}-error`
                    : `${id}-menu-hint`
                }
                onChange={(event) =>
                  setMenu((prev) => ({ ...prev, [key]: event.target.value }))
                }
                onPaste={(event) => {
                  const cell = unquoteExcelCell(
                    event.clipboardData.getData("text/plain"),
                  );
                  if (cell === null) return;
                  event.preventDefault();
                  const { value, selectionStart, selectionEnd } =
                    event.currentTarget;
                  const next =
                    value.slice(0, selectionStart) +
                    cell +
                    value.slice(selectionEnd);
                  setMenu((prev) => ({ ...prev, [key]: next }));
                }}
              />
              {/* 어떻게 나뉘어 저장될지 입력하면서 바로 보이게 함 */}
              {menuItems[key].length > 0 && (
                <MenuChips aria-label={`${label} 메뉴`}>
                  {menuItems[key].map((item, itemIndex) => (
                    <MenuChip key={itemIndex}>{item}</MenuChip>
                  ))}
                </MenuChips>
              )}
              {/* Figma처럼 안내는 첫 칸(조식) 아래에만 두고 세 칸이 같이 가리킴 */}
              {index === 0 && (
                <Hint id={`${id}-menu-hint`}>
                  쉼표(,)나 줄바꿈으로 나눈 항목 하나하나가 메뉴 하나로
                  저장됩니다(끼니마다{" "}
                  {MEAL_MENU_MAX_COUNT}개, 메뉴 하나는 {MEAL_MENU_MAX_LENGTH}자까지).
                  없는 끼니는 비워 두세요. 세 끼를 모두 비우면 그 날은 급식 없음으로
                  저장됩니다.
                </Hint>
              )}
              {menuErrors[key] && (
                <ErrorText id={`${id}-${key}-error`} role="alert">
                  {menuErrors[key]}
                </ErrorText>
              )}
            </FormField>
          ))}

          {meal && !isChanged && !submitting && (
            <Hint id={`${id}-unchanged`}>바꾼 내용이 없어 저장할 수 없습니다.</Hint>
          )}
        </FormCard>

        {error && <FormError role="alert">{error}</FormError>}
        {saved && <FormSuccess role="status">{saved}</FormSuccess>}

        <MealFormActions>
          {meal && (
            <DangerOutlineButton
              type="button"
              disabled={submitting}
              onClick={() => setDeleting(true)}
            >
              삭제
            </DangerOutlineButton>
          )}
          <ActionGroup>
            <SecondaryButton
              type="button"
              disabled={submitting}
              onClick={() => confirmLeave(goToList)}
            >
              취소
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              disabled={!canSave}
              aria-describedby={
                meal && !isChanged && !submitting ? `${id}-unchanged` : undefined
              }
            >
              {submitting ? "저장 중…" : "저장"}
            </PrimaryButton>
            {!meal && (
              <SecondaryButton
                type="submit"
                data-continue="true"
                disabled={submitting || isTaken}
              >
                저장하고 계속 등록
              </SecondaryButton>
            )}
          </ActionGroup>
        </MealFormActions>
      </MealFormBox>

      {meal && deleting && (
        <DeleteMealModal
          meal={meal}
          onClose={() => setDeleting(false)}
          onDeleted={goToList}
        />
      )}
      {leaveModal}
    </MealPage>
  );
}

// 등록 화면. `복제해서 새로 등록`(?copy)으로 왔으면 복제한 메뉴를 채우고 날짜는 비워 둠.
// 복제한 메뉴는 브라우저 저장소에만 있어 서버 렌더에는 없으므로, 읽히면 폼을 새로 그림
export function MealNewForm({
  initialDate,
  copied,
}: {
  initialDate: string;
  copied: boolean;
}) {
  const saved = useSyncExternalStore(
    () => () => {},
    () => (copied ? sessionStorage.getItem(MEAL_COPY_KEY) : null),
    () => null,
  );
  const copiedMenu = useMemo(() => parseCopiedMenu(saved) ?? undefined, [saved]);
  return (
    <MealForm
      key={saved ?? ""}
      initialDate={initialDate}
      copiedMenu={copiedMenu}
    />
  );
}

// 수정 화면. 그 날짜의 급식을 불러온 뒤 같은 폼을 띄움
export function MealEditForm({ date }: { date: string }) {
  const router = useRouter();
  // 처음 불러오기 전에는 undefined, 그 날짜에 등록된 급식이 없으면 null
  const [meal, setMeal] = useState<MealResponse | null>();
  const [loadError, setLoadError] = useState("");
  // 바뀌면 급식을 다시 불러옴 (다시 시도)
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    const request = new AbortController();
    fetchMealOn(date, request.signal)
      .then((loaded) => {
        // 내용이 같으면 이전 객체를 그대로 둬서, 다시 불러와도 입력 중인 폼이 초기화되지 않게 함
        setMeal((prev) =>
          prev && JSON.stringify(prev) === JSON.stringify(loaded) ? prev : loaded,
        );
        setLoadError("");
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setLoadError(errorMessage(error, "급식을 불러오지 못했습니다."));
      });
    return () => request.abort();
  }, [date, router, reloadKey]);

  // 저장하고 목록으로 가도 이 화면은 숨겨진 채 상태가 남음. 돌아왔을 때 다시 불러오기 전에
  // 이전 내용으로 저장해 서버의 새 내용을 덮어쓰지 않도록, 숨겨질 때 불러온 급식을 비움
  // (undefined는 아직 불러오지 않은 상태)
  useLayoutEffect(() => {
    return () => setMeal(undefined);
  }, []);

  if (meal && !loadError) {
    // 저장 뒤 다시 들어왔을 때 이전 내용이 남지 않도록 내용으로 폼을 구분
    return <MealForm key={JSON.stringify(meal)} meal={meal} />;
  }

  return (
    <MealPage>
      <PageHead>
        <PageHeading>
          <PageTitle>급식 수정</PageTitle>
          <PageDescription>
            {date} · {getWeekday(date)}요일
          </PageDescription>
        </PageHeading>
      </PageHead>
      {loadError ? (
        <LoadStatus role="alert">
          <p>{loadError}</p>
          <ActionGroup>
            <SecondaryButton
              type="button"
              onClick={() => {
                setLoadError("");
                setReloadKey((key) => key + 1);
              }}
            >
              다시 시도
            </SecondaryButton>
            <PrimaryLink href="/meal">목록으로</PrimaryLink>
          </ActionGroup>
        </LoadStatus>
      ) : meal === null ? (
        // 급식 조회는 없는 날짜도 빈 목록으로 줘서 404가 아니라 여기서 없음을 알림
        <LoadStatus role="alert">
          <p>{date}에 등록된 급식이 없습니다.</p>
          <ActionGroup>
            <SecondaryLink href={`/meal/new?date=${date}`}>급식 입력</SecondaryLink>
            <PrimaryLink href="/meal">목록으로</PrimaryLink>
          </ActionGroup>
        </LoadStatus>
      ) : (
        <LoadStatus role="status">
          <p>급식을 불러오는 중입니다.</p>
        </LoadStatus>
      )}
    </MealPage>
  );
}
