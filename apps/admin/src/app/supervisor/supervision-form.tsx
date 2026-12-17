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
import { errorMessage, isAbortError, isNotFoundError } from "@/lib/api-error";
import {
  createSupervision,
  fetchSupervisionDay,
  updateSupervision,
} from "@/lib/study-supervisors-api";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import { getNextDate } from "../meal-content";
import {
  FLOORS,
  fetchSupervision,
  getWeekday,
  isValidDate,
  mergeTeachers,
  supervisionKey,
  type Floor,
  type Supervision,
} from "../supervisor-content";
import {
  ActionGroup,
  DangerOutlineButton,
  FieldLabel,
  FormCard,
  FormField,
  NoticePage as SupervisionPage,
  PageDescription,
  PageHead,
  PageHeading,
  PageTitle,
  PrimaryButton,
  PrimaryLink,
  RequiredMark,
  SecondaryButton,
} from "../notice/page-style";
import { ErrorLink } from "../meal/page-style";
import { DeleteSupervisionModal } from "./delete-supervision-modal";
import {
  ChoiceError,
  DateInput,
  ErrorText,
  FloorLabel,
  FloorList,
  FloorRow,
  Hint,
  Select,
  SelectBox,
  SupervisionFormActions,
  SupervisionFormBox,
} from "./page-style";
import { useTeacherChoices } from "./use-teacher-choices";

// 선택 칸은 교직원 id를 글자로 다루고, 미배정은 빈 문자열로 둠
type FloorTeachers = Record<Floor, string>;

// 층별 감독 교직원. 수정할 배정이나 복제한 배정에서 가져옴
type AssignedTeachers = Supervision["teachers"];

const teacherIdOf = (assigned: AssignedTeachers | undefined, floor: Floor) => {
  const teacher = assigned?.[floor];
  return teacher ? String(teacher.id) : "";
};

const toFloorTeachers = (assigned?: AssignedTeachers): FloorTeachers => ({
  2: teacherIdOf(assigned, 2),
  3: teacherIdOf(assigned, 3),
  4: teacherIdOf(assigned, 4),
});

// 수정 화면의 `복제해서 새로 등록`이 층별 교직원을 넘기는 곳
const SUPERVISION_COPY_KEY = "admin:supervision-copy";

const parseCopiedTeachers = (saved: string | null): AssignedTeachers | null => {
  try {
    const value = JSON.parse(saved ?? "null");
    if (typeof value !== "object" || value === null) return null;
    const valid = FLOORS.every((floor) => {
      const teacher = value[floor];
      return (
        teacher === undefined ||
        (typeof teacher?.id === "number" && typeof teacher?.name === "string")
      );
    });
    return valid ? value : null;
  } catch {
    return null;
  }
};

// 등록과 수정이 같은 폼을 씀. supervision이 있으면 수정 화면
// 등록 화면은 홈의 `배정`에서 넘어온 날짜(initialDate)와 복제한 층별 교직원(copiedTeachers)을 미리 채움
export function SupervisionForm({
  supervision,
  initialDate = "",
  copiedTeachers,
}: {
  supervision?: Supervision;
  initialDate?: string;
  copiedTeachers?: AssignedTeachers;
}) {
  const id = useId();
  const startDate = supervision?.date ?? initialDate;
  const assigned = supervision?.teachers ?? copiedTeachers;
  const initialTeachers = toFloorTeachers(assigned);
  const [date, setDate] = useState(startDate);
  const [teachers, setTeachers] = useState(initialTeachers);
  const [dateError, setDateError] = useState("");
  // 이미 배정이 있어 막힌 날짜. 날짜를 고르면 미리 확인하고, 날짜를 바꾸면 안내가 사라짐
  const [duplicateDate, setDuplicateDate] = useState("");
  const isTaken = duplicateDate !== "" && duplicateDate === date;
  const [floorsError, setFloorsError] = useState("");
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  // `저장하고 계속 등록`으로 방금 등록한 배정 안내
  const [saved, setSaved] = useState("");
  const dateInputRef = useRef<HTMLInputElement>(null);
  const firstFloorRef = useRef<HTMLSelectElement>(null);
  // 진행 중인 저장 요청. 화면을 떠나면 취소해서 다른 화면을 목록으로 덮어쓰지 않게 함
  const requestRef = useRef<AbortController | null>(null);
  const {
    teachers: teacherChoices,
    error: teacherError,
    retry: retryTeachers,
  } = useTeacherChoices();

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 다시 들어오면 처음 값으로 보이도록 숨겨질 때 초기화
  useLayoutEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
      setDate(supervision?.date ?? initialDate);
      setTeachers(toFloorTeachers(supervision?.teachers ?? copiedTeachers));
      setDateError("");
      setDuplicateDate("");
      setFloorsError("");
      setIsDeleteOpen(false);
      setSubmitting(false);
      setError("");
      setSaved("");
    };
  }, [supervision, initialDate, copiedTeachers]);

  // 같은 날짜 문구가 뜨면 날짜 칸으로 포커스를 옮김.
  // 확인하는 동안은 칸이 막혀 있어서 저장 중 상태가 풀린 뒤에 옮김
  useEffect(() => {
    if (dateError) dateInputRef.current?.focus();
  }, [dateError]);

  // 날짜를 고르면 저장 전에 그 날짜에 배정이 있는지 확인. 날짜를 빨리 바꾸면 앞 요청을 취소해
  // 마지막 날짜의 결과만 남김. 수정 화면의 자기 날짜는 겹침이 아님.
  // 확인에 실패하면 저장할 때 다시 확인하므로 따로 알리지 않음
  useEffect(() => {
    if (date === "" || date === supervision?.date) return;
    const request = new AbortController();
    fetchSupervisionDay(date, request.signal)
      .then((existing) => {
        if (request.signal.aborted) return;
        setDuplicateDate(
          existing.id !== null && existing.id !== supervision?.id ? date : "",
        );
      })
      .catch(() => {});
    return () => request.abort();
  }, [date, supervision?.date, supervision?.id]);

  // 교직원 목록을 못 불러왔거나 목록에 없는 교직원도 이미 배정된 값은 이름으로 보이도록 합침
  const choices = mergeTeachers(
    teacherChoices ?? [],
    FLOORS.flatMap((floor) => assigned?.[floor] ?? []),
  );

  // 비워 둔 층은 미배정으로 저장되지만, 서버가 배정을 한 층 이상 요구해서 모두 비우면 저장하지 않음
  const isChanged =
    date !== startDate ||
    FLOORS.some((floor) => teachers[floor] !== initialTeachers[floor]);
  // 서버는 한 선생님이 같은 날 두 층을 맡아도 받으므로 막지 않고 안내만 함
  const duplicateNames = [
    ...new Set(
      FLOORS.flatMap((floor) =>
        teachers[floor] !== "" &&
        FLOORS.some(
          (other) => other !== floor && teachers[other] === teachers[floor],
        )
          ? [choices.find((teacher) => String(teacher.id) === teachers[floor])?.name]
          : [],
      ).filter((name) => name !== undefined),
    ),
  ];
  const hasTeacher = FLOORS.some((floor) => teachers[floor] !== "");
  // 비어 있는 칸은 버튼을 막지 않고 누를 때 문구로 알림. 수정 화면의 `바뀐 것 없음`만 버튼을 막음
  const canSave = (!supervision || isChanged) && !submitting && !isTaken;

  // 등록 화면은 `저장하고 계속 등록` 뒤 다음 날짜로 넘어가므로 입력값 자체를 견줌
  const { leaveModal, confirmLeave, leave, markSaved } = useLeaveGuard(
    supervision ? isChanged : { date, teachers },
    "/supervisor",
  );
  const goToList = () => leave("/supervisor");
  // 저장된 층별 교직원으로 새 등록 화면을 채움
  const copyToNew = () => {
    if (!supervision) return;
    sessionStorage.setItem(
      SUPERVISION_COPY_KEY,
      JSON.stringify(supervision.teachers),
    );
    leave("/supervisor/new?copy");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSave) return;
    // 어느 버튼으로 제출했는지로 `저장하고 계속 등록`을 알아봄. 수정 화면에는 그 버튼이 없음
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const keepGoing = !supervision && submitter?.dataset.continue === "true";
    if (date === "" || !hasTeacher) {
      setDateError(date === "" ? "날짜를 선택하세요." : "");
      setFloorsError(hasTeacher ? "" : "한 층 이상 감독 교직원을 선택하세요.");
      if (date === "") dateInputRef.current?.focus();
      else firstFloorRef.current?.focus();
      return;
    }

    const request = new AbortController();
    requestRef.current = request;
    setSubmitting(true);
    setError("");
    setSaved("");
    setDateError("");
    const body = {
      date,
      // 비워 둔 층은 보내지 않아 미배정으로 저장됨
      supervisors: FLOORS.filter((floor) => teachers[floor] !== "").map(
        (floor) => ({ floor, teacherId: Number(teachers[floor]) }),
      ),
    };
    try {
      // 하루에 배정은 한 건이라 같은 날짜가 있으면 막음.
      // 날짜를 그대로 둔 수정은 자기 자신이라 확인하지 않음
      if (date !== supervision?.date) {
        const existing = await fetchSupervisionDay(date, request.signal);
        if (existing.id !== null && existing.id !== supervision?.id) {
          if (!request.signal.aborted) {
            setDateError(`${date}에는 이미 등록된 배정이 있습니다.`);
            setDuplicateDate(date);
          }
          return;
        }
      }
      if (supervision) {
        await updateSupervision(supervision.id, body, request.signal);
      } else {
        await createSupervision(body, request.signal);
      }
      if (!request.signal.aborted) {
        requestRef.current = null;
        if (keepGoing) {
          // 층별 교직원은 이어서 고치기 쉽게 그대로 두고 다음 평일로 넘김.
          // 저장 중에 막혀 있던 칸을 먼저 풀어야 포커스가 감
          flushSync(() => {
            setDate(getNextDate(date));
            setFloorsError("");
            setSubmitting(false);
            setSaved(
              `${date} 자습감독 등록됨. 층별 교직원은 다음 등록을 위해 입력칸에 남겨 둡니다.`,
            );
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
      setError(errorMessage(saveError, "자습감독 배정을 저장하지 못했습니다."));
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setSubmitting(false);
      }
    }
  };

  return (
    <SupervisionPage>
      <PageHead>
        <PageHeading>
          <PageTitle>{supervision ? "자습감독 수정" : "자습감독 등록"}</PageTitle>
          <PageDescription>
            {supervision
              ? `${supervision.date} · ${getWeekday(supervision.date)}요일`
              : "날짜를 정하고 층별 감독 교직원을 배정합니다."}
          </PageDescription>
        </PageHeading>
        {supervision && (
          <SecondaryButton
            type="button"
            disabled={submitting}
            onClick={() => confirmLeave(copyToNew)}
          >
            복제해서 새로 등록
          </SecondaryButton>
        )}
      </PageHead>

      <SupervisionFormBox onSubmit={handleSubmit} noValidate>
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
              같은 날짜가 이미 등록돼 있으면 저장할 수 없습니다.
            </Hint>
            {(dateError || isTaken) && (
              <ErrorText id={`${id}-date-error`} role="alert">
                {dateError || "이미 등록된 날짜입니다."}
                {isTaken && (
                  <ErrorLink href={`/supervisor/${date}/edit`}>
                    그 날짜 수정하기
                  </ErrorLink>
                )}
              </ErrorText>
            )}
          </FormField>

          <FormField role="group" aria-labelledby={`${id}-floors-label`}>
            <FieldLabel as="span" id={`${id}-floors-label`}>
              층별 감독 교직원<RequiredMark aria-hidden="true">*</RequiredMark>
            </FieldLabel>
            <FloorList>
              {FLOORS.map((floor) => {
                return (
                  <FloorRow key={floor}>
                    <FloorLabel htmlFor={`${id}-floor-${floor}`}>
                      {floor}층
                    </FloorLabel>
                    <SelectBox>
                      <Select
                        ref={floor === FLOORS[0] ? firstFloorRef : undefined}
                        id={`${id}-floor-${floor}`}
                        value={teachers[floor]}
                        disabled={submitting}
                        aria-invalid={floorsError ? true : undefined}
                        aria-describedby={
                          floorsError
                            ? `${id}-floors-hint ${id}-floors-error`
                            : `${id}-floors-hint`
                        }
                        data-empty={teachers[floor] === "" ? "" : undefined}
                        onChange={(event) => {
                          setTeachers((prev) => ({
                            ...prev,
                            [floor]: event.target.value,
                          }));
                          setFloorsError("");
                        }}
                      >
                        {/* 안내 문구를 고르면 다시 미배정으로 돌아감 */}
                        <option value="">교직원을 선택하세요</option>
                        {choices.map((teacher) => (
                          <option key={teacher.id} value={String(teacher.id)}>
                            {teacher.label ?? teacher.name}
                          </option>
                        ))}
                      </Select>
                    </SelectBox>
                  </FloorRow>
                );
              })}
            </FloorList>
            <Hint id={`${id}-floors-hint`}>
              비워두면 해당 층은 미배정으로 저장됩니다. 한 층 이상은 배정해야
              하며, 모두 비우려면 배정을 삭제하세요.
            </Hint>
            {duplicateNames.length > 0 && (
              <Hint id={`${id}-duplicate-hint`} role="status">
                {duplicateNames.join(", ")} 선생님이 같은 날 여러 층에 배정돼
                있습니다. 저장은 할 수 있으니 의도한 배정인지 확인하세요.
              </Hint>
            )}
            {floorsError && (
              <ErrorText id={`${id}-floors-error`} role="alert">
                {floorsError}
              </ErrorText>
            )}
            {/* 교직원 목록을 못 불러와도 날짜와 이미 배정된 교직원은 그대로 저장할 수 있음 */}
            {teacherError ? (
              <ChoiceError role="alert">
                <ErrorText>{teacherError}</ErrorText>
                <SecondaryButton type="button" onClick={retryTeachers}>
                  다시 시도
                </SecondaryButton>
              </ChoiceError>
            ) : (
              teacherChoices === null && (
                <Hint role="status">교직원 목록을 불러오는 중입니다.</Hint>
              )
            )}
          </FormField>

          {supervision && !isChanged && !submitting && (
            <Hint id={`${id}-unchanged`}>바꾼 내용이 없어 저장할 수 없습니다.</Hint>
          )}
        </FormCard>

        {error && <FormError role="alert">{error}</FormError>}
        {saved && <FormSuccess role="status">{saved}</FormSuccess>}

        <SupervisionFormActions>
          {supervision && (
            <DangerOutlineButton
              type="button"
              disabled={submitting}
              onClick={() => setIsDeleteOpen(true)}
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
                supervision && !isChanged && !submitting
                  ? `${id}-unchanged`
                  : undefined
              }
            >
              {submitting ? "저장 중…" : "저장"}
            </PrimaryButton>
            {!supervision && (
              <SecondaryButton
                type="submit"
                data-continue="true"
                disabled={submitting || isTaken}
              >
                저장하고 계속 등록
              </SecondaryButton>
            )}
          </ActionGroup>
        </SupervisionFormActions>
      </SupervisionFormBox>

      {supervision && isDeleteOpen && (
        <DeleteSupervisionModal
          supervision={supervision}
          onClose={() => setIsDeleteOpen(false)}
          onDeleted={goToList}
        />
      )}
      {leaveModal}
    </SupervisionPage>
  );
}

// 등록 화면. `복제해서 새로 등록`(?copy)으로 왔으면 복제한 층별 교직원을 채우고 날짜는 비워 둠.
// 복제한 값은 브라우저 저장소에만 있어 서버 렌더에는 없으므로, 읽히면 폼을 새로 그림
export function SupervisionNewForm({
  initialDate,
  copied,
}: {
  initialDate: string;
  copied: boolean;
}) {
  const saved = useSyncExternalStore(
    () => () => {},
    () => (copied ? sessionStorage.getItem(SUPERVISION_COPY_KEY) : null),
    () => null,
  );
  const copiedTeachers = useMemo(
    () => parseCopiedTeachers(saved) ?? undefined,
    [saved],
  );
  return (
    <SupervisionForm
      key={saved ?? ""}
      initialDate={initialDate}
      copiedTeachers={copiedTeachers}
    />
  );
}

// 수정 화면. 그날 배정을 불러온 뒤 같은 폼을 띄움
export function SupervisionEditForm({ date }: { date: string }) {
  const router = useRouter();
  // 날짜 형식이 아닌 주소는 불러오지 않고 없는 배정으로 보여 줌
  const validDate = isValidDate(date);
  const [supervision, setSupervision] = useState<Supervision | null>(null);
  const [loadError, setLoadError] = useState<{
    message: string;
    notFound: boolean;
  } | null>(null);
  // 바뀌면 배정을 다시 불러옴 (다시 시도)
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    if (!validDate) return;
    const request = new AbortController();
    fetchSupervision(date, request.signal)
      .then((loaded) => {
        // 하루 조회는 배정이 없어도 404가 아니라 id가 null로 옴
        if (!loaded) {
          setLoadError({
            message: `${date}에 등록된 배정이 없습니다.`,
            notFound: true,
          });
          return;
        }
        // 같은 내용을 다시 받으면 이전 값을 그대로 둬서 입력 중인 폼이 초기화되지 않게 함
        setSupervision((prev) =>
          prev && supervisionKey(prev) === supervisionKey(loaded) ? prev : loaded,
        );
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setLoadError({
          message: errorMessage(error, "자습감독 배정을 불러오지 못했습니다."),
          notFound: isNotFoundError(error),
        });
      });
    return () => request.abort();
  }, [date, validDate, router, reloadKey]);

  // 저장하고 목록으로 가도 이 화면은 숨겨진 채 상태가 남음. 돌아왔을 때 다시 불러오기 전에
  // 이전 내용으로 저장해 서버의 새 내용을 덮어쓰지 않도록, 숨겨질 때 불러온 배정을 비움
  useLayoutEffect(() => {
    return () => setSupervision(null);
  }, []);

  const status = validDate
    ? loadError
    : { message: "주소의 날짜가 올바르지 않습니다.", notFound: true };

  // 다른 사람이 그사이 바꿨으면 새 값으로 폼을 다시 그리도록 배정 내용으로 폼을 구분
  if (supervision && !status) {
    return (
      <SupervisionForm
        key={supervisionKey(supervision)}
        supervision={supervision}
      />
    );
  }

  return (
    <SupervisionPage>
      <PageHead>
        <PageHeading>
          <PageTitle>자습감독 수정</PageTitle>
        </PageHeading>
      </PageHead>
      {status ? (
        <LoadStatus role="alert">
          <p>{status.message}</p>
          <ActionGroup>
            {/* 없는 배정은 다시 불러와도 같으므로 목록으로만 보냄 */}
            {!status.notFound && (
              <SecondaryButton
                type="button"
                onClick={() => {
                  setLoadError(null);
                  setReloadKey((key) => key + 1);
                }}
              >
                다시 시도
              </SecondaryButton>
            )}
            <PrimaryLink href="/supervisor">목록으로</PrimaryLink>
          </ActionGroup>
        </LoadStatus>
      ) : (
        <LoadStatus role="status">
          <p>자습감독 배정을 불러오는 중입니다.</p>
        </LoadStatus>
      )}
    </SupervisionPage>
  );
}
