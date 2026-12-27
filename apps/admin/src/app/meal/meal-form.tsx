"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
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
import { EmptyMealModal } from "./empty-meal-modal";
import {
  DateInput,
  ErrorLink,
  ErrorText,
  Hint,
  MealFormActions,
  MealFormBox,
  MenuAddButton,
  MenuInput,
  MenuItem,
  MenuList,
  MenuRemoveButton,
  MenuRow,
  SecondaryLink,
} from "./page-style";

// 끼니마다 입력칸에 적힌 글. 한 칸이 메뉴 하나
type MenuCells = Record<MealTime, string[]>;

// 메뉴가 없는 끼니는 바로 적을 수 있게 빈 칸 하나로 시작함
const toCells = (items: string[] = []) => (items.length > 0 ? items : [""]);

const toMenuCells = (meal?: MealResponse): MenuCells => ({
  breakfast: toCells(meal?.breakfast),
  lunch: toCells(meal?.lunch),
  dinner: toCells(meal?.dinner),
});

// 수정 화면의 `복제해서 새로 등록`이 메뉴를 넘기는 곳. 메뉴는 길어서 주소에 넣지 않음
const MEAL_COPY_KEY = "admin:meal-copy";

// 저장소 값은 깨져 있을 수 있어 끼니마다 글자 배열인지 확인함. 깨졌으면 복제를 버림
const isCells = (cells: unknown): cells is string[] =>
  Array.isArray(cells) && cells.every((cell) => typeof cell === "string");

const parseCopiedMenu = (saved: string | null): MenuCells | null => {
  try {
    const value = JSON.parse(saved ?? "null") as Partial<
      Record<MealTime, unknown>
    > | null;
    const { breakfast, lunch, dinner } = value ?? {};
    if (!isCells(breakfast) || !isCells(lunch) || !isCells(dinner)) return null;
    return {
      breakfast: toCells(breakfast),
      lunch: toCells(lunch),
      dinner: toCells(dinner),
    };
  } catch {
    return null;
  }
};

// 앞뒤 공백은 메뉴로 보지 않고, 붙여 넣은 제어 문자는 서버가 받지 않아
// 연속 공백과 함께 한 칸으로 바꿈
const toItem = (cell: string) => cell.replace(/\s+/g, " ").trim();

// 저장할 메뉴. 빈 칸은 버림
const toItems = (cells: string[]) => cells.map(toItem).filter(Boolean);

// 붙여 넣은 글을 줄 · 탭(엑셀에서 가로로 복사)마다 메뉴 하나로 나눔. 한 줄이면 null.
// 엑셀은 줄바꿈이 든 셀을 큰따옴표로 감싸고 안의 "를 ""로 바꿔 복사하므로 먼저 되돌림
const splitPastedMenu = (text: string) => {
  const normalized = text.replace(/\r\n?/g, "\n").trim();
  if (!/[\n\t]/.test(normalized)) return null;
  return toItems(
    normalized
      .replace(
        /(^|[\n\t])"((?:[^"]|"")*)"(?=[\n\t]|$)/g,
        (match, before: string, cell: string) =>
          /[\n\t]/.test(cell) ? before + cell.replace(/""/g, '"') : match,
      )
      .split(/[\n\t]/),
  );
};

// 서버가 끼니마다 메뉴 20개, 메뉴 하나는 50자까지만 받아서 저장 전에 막음
const isTooLong = (cell: string) => toItem(cell).length > MEAL_MENU_MAX_LENGTH;

// 앞에서부터 세어 20개를 넘긴 칸이나 너무 긴 칸. 빈 칸은 저장하지 않아 세지 않음
const isInvalidCell = (cells: string[], index: number) =>
  isTooLong(cells[index]) ||
  (toItem(cells[index]) !== "" &&
    toItems(cells.slice(0, index + 1)).length > MEAL_MENU_MAX_COUNT);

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
  copiedMenu?: MenuCells;
}) {
  const id = useId();
  const startDate = meal?.date ?? initialDate;
  const initialMenu = copiedMenu ?? toMenuCells(meal);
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
  // 세 끼가 모두 비어 급식 없음으로 저장할지 묻는 중. 확인하면 이 값대로 저장을 이어감
  const [emptyConfirm, setEmptyConfirm] = useState<{ keepGoing: boolean } | null>(
    null,
  );
  const dateInputRef = useRef<HTMLInputElement>(null);
  // 진행 중인 저장 요청. 화면을 떠나면 취소해서 다른 화면을 목록으로 덮어쓰지 않게 함
  const requestRef = useRef<AbortController | null>(null);

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 다시 들어오면 처음 값으로 보이도록 숨겨질 때 초기화
  useLayoutEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
      setDate(meal?.date ?? initialDate);
      setMenu(copiedMenu ?? toMenuCells(meal));
      setDateError("");
      setDuplicateDate("");
      setSubmitting(false);
      setError("");
      setSaved("");
      setDeleting(false);
      setEmptyConfirm(null);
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

  // 끼니마다 저장할 메뉴. 빈 칸을 뺀 값으로 검사 · 저장이 모두 이 값을 씀
  const menuItems = Object.fromEntries(
    MEAL_TIMES.map(({ key }) => [key, toItems(menu[key])]),
  ) as Record<MealTime, string[]>;
  const isChanged =
    date !== startDate ||
    MEAL_TIMES.some(
      ({ key }) =>
        menuItems[key].join("\n") !== toItems(initialMenu[key]).join("\n"),
    );
  // 수정 화면의 `바뀐 것 없음`만 버튼을 막음. 세 끼를 모두 비우면 확인을 받고 급식 없음으로 저장됨
  const canSave = (!meal || isChanged) && !submitting && !isTaken;

  // 등록 화면은 `저장하고 계속 등록` 뒤 다음 날짜로 넘어가므로 입력값 자체를 견줌.
  // 빈 칸만 늘린 것은 작성 중으로 보지 않음
  const { leaveModal, confirmLeave, leave, markSaved } = useLeaveGuard(
    meal ? isChanged : { date, menuItems },
    "/meal",
  );
  const goToList = () => leave("/meal");
  // 저장된 메뉴로 새 등록 화면을 채움
  const copyToNew = () => {
    if (!meal) return;
    sessionStorage.setItem(MEAL_COPY_KEY, JSON.stringify(toMenuCells(meal)));
    leave("/meal/new?copy");
  };

  const cellId = (key: MealTime, index: number) => `${id}-${key}-${index}`;
  const addButtonId = (key: MealTime) => `${id}-${key}-add`;

  // 칸을 바꾼 화면이 그려진 뒤에 포커스를 옮김
  const changeCells = (key: MealTime, cells: string[], focusId: string) => {
    flushSync(() => setMenu((prev) => ({ ...prev, [key]: cells })));
    document.getElementById(focusId)?.focus();
  };

  const addCell = (key: MealTime) => {
    const cells = menu[key];
    if (cells.length >= MEAL_MENU_MAX_COUNT) return;
    changeCells(key, [...cells, ""], cellId(key, cells.length));
  };

  // 지운 자리에 온 칸, 없으면 앞 칸, 칸이 하나도 없으면 추가 버튼으로 포커스를 옮김
  const removeCell = (key: MealTime, index: number) => {
    const cells = menu[key].filter((_, cellIndex) => cellIndex !== index);
    changeCells(
      key,
      cells,
      cells.length > 0
        ? cellId(key, Math.min(index, cells.length - 1))
        : addButtonId(key),
    );
  };

  // Enter는 저장이 아니라 다음 칸으로 감. 마지막 칸이면 새 칸을 만들되 빈 칸을 또 늘리지 않음
  const handleMenuKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
    key: MealTime,
    index: number,
  ) => {
    // 한글 조합을 끝내는 Enter는 넘김. Safari는 이 Enter를 isComposing 없이 keyCode 229로 보냄
    if (
      event.key !== "Enter" ||
      event.nativeEvent.isComposing ||
      event.keyCode === 229
    ) {
      return;
    }
    event.preventDefault();
    if (index < menu[key].length - 1) {
      document.getElementById(cellId(key, index + 1))?.focus();
    } else if (toItem(menu[key][index]) !== "") {
      addCell(key);
    }
  };

  // 여러 줄을 붙여 넣으면 줄마다 칸으로 나눔. 칸에 있던 글은 앞 칸에 남김.
  // 20개를 넘어도 버리지 않고 모두 보여 준 뒤 저장을 막음
  const handleMenuPaste = (
    event: ClipboardEvent<HTMLInputElement>,
    key: MealTime,
    index: number,
  ) => {
    const pasted = splitPastedMenu(event.clipboardData.getData("text/plain"));
    if (!pasted) return;
    event.preventDefault();
    if (pasted.length === 0) return;
    const { value, selectionStart, selectionEnd } = event.currentTarget;
    const rest =
      value.slice(0, selectionStart ?? value.length) +
      value.slice(selectionEnd ?? value.length);
    const cells = toItem(rest) === "" ? pasted : [rest, ...pasted];
    changeCells(
      key,
      menu[key].toSpliced(index, 1, ...cells),
      cellId(key, index + cells.length - 1),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSave) return;
    // 어느 버튼으로 제출했는지로 `저장하고 계속 등록`을 알아봄. 수정 화면에는 그 버튼이 없음
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const keepGoing = !meal && submitter?.dataset.continue === "true";
    const invalidCellId = MEAL_TIMES.flatMap(({ key }) =>
      menu[key].flatMap((_, index) =>
        isInvalidCell(menu[key], index) ? [cellId(key, index)] : [],
      ),
    )[0];
    if (date === "" || invalidCellId) {
      setDateError(date === "" ? "날짜를 선택하세요." : "");
      if (date === "") dateInputRef.current?.focus();
      else document.getElementById(invalidCellId)?.focus();
      return;
    }
    // 급식 없음은 세 끼를 비워 저장하는 것뿐이라 막지 않고, 실수로 비운 것인지 한 번 물음
    if (MEAL_TIMES.every(({ key }) => menuItems[key].length === 0)) {
      setEmptyConfirm({ keepGoing });
      return;
    }
    await save(keepGoing);
  };

  const save = async (keepGoing: boolean) => {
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

      // 끼니마다 메뉴를 배열로 보냄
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
            setMenu(toMenuCells());
            setSubmitting(false);
            setSaved(
              MEAL_TIMES.every(({ key }) => menuItems[key].length === 0)
                ? `${date} 급식 없음으로 등록됨`
                : `${date} 급식 등록됨`,
            );
          });
          dateInputRef.current?.focus();
          markSaved();
        } else {
          // 저장한 날짜의 달 목록으로 가서 저장한 급식을 바로 확인하게 함.
          // 목록으로 가는 동안 저장을 한 번 더 누르지 않도록 잠금을 풀지 않음
          leave(`/meal?month=${date.slice(0, 7)}`);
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

          {MEAL_TIMES.map(({ key, label }, mealIndex) => {
            const cells = menu[key];
            const overCount = menuItems[key].length - MEAL_MENU_MAX_COUNT;
            const isFull = cells.length >= MEAL_MENU_MAX_COUNT;
            return (
              <FormField
                key={key}
                role="group"
                aria-labelledby={`${id}-${key}-label`}
                aria-describedby={`${id}-menu-hint`}
              >
                <FieldLabel as="span" id={`${id}-${key}-label`}>
                  {label}
                </FieldLabel>
                {/* Figma처럼 안내는 첫 끼니(조식)에만 두고 세 끼니가 같이 가리킴 */}
                {mealIndex === 0 && (
                  <Hint id={`${id}-menu-hint`}>
                    한 칸에 메뉴 하나씩 적습니다. 여러 줄을 붙여 넣으면 줄마다
                    칸으로 나뉩니다. 세 끼를 모두 비우면 급식 없음으로 저장됩니다.
                  </Hint>
                )}
                {cells.length > 0 && (
                  <MenuList>
                    {cells.map((cell, index) => {
                      const tooLong = isTooLong(cell);
                      const invalid = isInvalidCell(cells, index);
                      const errorId = tooLong
                        ? `${cellId(key, index)}-error`
                        : `${id}-${key}-error`;
                      return (
                        <MenuItem key={index}>
                          <MenuRow>
                            <MenuInput
                              id={cellId(key, index)}
                              type="text"
                              autoComplete="off"
                              aria-label={`${label} 메뉴 ${index + 1}`}
                              value={cell}
                              disabled={submitting}
                              aria-invalid={invalid ? true : undefined}
                              aria-describedby={invalid ? errorId : undefined}
                              onChange={(event) =>
                                setMenu((prev) => ({
                                  ...prev,
                                  [key]: prev[key].with(
                                    index,
                                    event.target.value,
                                  ),
                                }))
                              }
                              onKeyDown={(event) =>
                                handleMenuKeyDown(event, key, index)
                              }
                              onPaste={(event) =>
                                handleMenuPaste(event, key, index)
                              }
                            />
                            <MenuRemoveButton
                              type="button"
                              aria-label={`${label} 메뉴 ${index + 1} 지우기`}
                              disabled={submitting}
                              onClick={() => removeCell(key, index)}
                            >
                              <svg
                                aria-hidden="true"
                                width="16"
                                height="16"
                                viewBox="0 0 16 16"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                              >
                                <path d="M4 4l8 8M12 4l-8 8" />
                              </svg>
                            </MenuRemoveButton>
                          </MenuRow>
                          {tooLong && (
                            <ErrorText id={errorId} role="alert">
                              {label} {index + 1}번째 메뉴가{" "}
                              {MEAL_MENU_MAX_LENGTH}자를 넘었습니다.
                            </ErrorText>
                          )}
                        </MenuItem>
                      );
                    })}
                  </MenuList>
                )}
                {overCount > 0 && (
                  <ErrorText id={`${id}-${key}-error`} role="alert">
                    {label} 메뉴는 {MEAL_MENU_MAX_COUNT}개까지 저장할 수
                    있습니다. {overCount}개를 지우세요.
                  </ErrorText>
                )}
                <MenuAddButton
                  id={addButtonId(key)}
                  type="button"
                  aria-label={`${label} 메뉴 추가`}
                  aria-describedby={
                    overCount > 0
                      ? `${id}-${key}-error`
                      : isFull
                        ? `${id}-${key}-full`
                        : undefined
                  }
                  disabled={submitting || isFull}
                  onClick={() => addCell(key)}
                >
                  + 메뉴 추가
                </MenuAddButton>
                {isFull && overCount <= 0 && (
                  <Hint id={`${id}-${key}-full`}>
                    끼니마다 {MEAL_MENU_MAX_COUNT}칸까지 추가할 수 있습니다.
                  </Hint>
                )}
              </FormField>
            );
          })}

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
      {emptyConfirm && (
        <EmptyMealModal
          date={date}
          onClose={() => setEmptyConfirm(null)}
          onConfirm={() => save(emptyConfirm.keepGoing)}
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
