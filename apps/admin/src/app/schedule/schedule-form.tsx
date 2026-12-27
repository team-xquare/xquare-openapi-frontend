"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { flushSync } from "react-dom";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FormError,
  FormSuccess,
  LoadStatus,
} from "@/components/request-status/request-status-style";
import { api } from "@/lib/api";
import { errorMessage, isAbortError, isNotFoundError } from "@/lib/api-error";
import {
  createSchedule,
  fetchSchedule,
  fetchSchedules,
  updateSchedule,
  type ScheduleResponse,
} from "@/lib/schedules-api";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import {
  SCHEDULE_CONTENT_MAX_LENGTH,
  SCHEDULE_MAX_SPAN_DAYS,
  SCHEDULE_TITLE_MAX_LENGTH,
  scheduleErrorMessage,
  spanDays,
  toListMonth,
  toSchedule,
  toScheduleView,
  withScheduleView,
  type Schedule,
} from "../schedule-content";
import {
  ActionGroup,
  DangerOutlineButton,
  FieldLabel,
  FormActions,
  FormCard,
  FormField,
  NoticePage as SchedulePage,
  PageDescription,
  PageHead,
  PageHeading,
  PageTitle,
  PrimaryButton,
  PrimaryLink,
  RequiredMark,
  SecondaryButton,
  TitleInput,
} from "../notice/page-style";
import { ErrorText } from "../meal/page-style";
import { DeleteScheduleModal } from "./delete-schedule-modal";
import { DateInput, FieldHint, ScheduleFormBox } from "./page-style";

// 등록과 수정이 같은 폼을 씀. schedule이 있으면 수정 화면
// 등록 화면은 캘린더에서 누른 날짜(initialDate)를 미리 채움
export function ScheduleForm({
  schedule,
  initialDate = "",
}: {
  schedule?: Schedule;
  initialDate?: string;
}) {
  const id = useId();
  const startDate = schedule?.date ?? initialDate;
  // 하루짜리 일정은 종료일 칸을 비워 둠
  const initialEndDate =
    schedule && schedule.endDate > schedule.date ? schedule.endDate : "";
  const initialTitle = schedule?.title ?? "";
  const initialDescription = schedule?.description ?? "";
  // 캘린더에서 왔으면 나갈 때도 캘린더로 감. 달을 걸친 일정은 보던 달(month)로 돌아감
  const searchParams = useSearchParams();
  const view = toScheduleView(searchParams.get("view"));
  const viewedMonth = searchParams.get("month");
  const listHref = withScheduleView(
    startDate
      ? `/schedule?month=${toListMonth(viewedMonth, startDate, schedule?.endDate ?? "")}`
      : "/schedule",
    view,
  );
  const [date, setDate] = useState(startDate);
  const [endDate, setEndDate] = useState(initialEndDate);
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  // `저장하고 계속 등록`으로 방금 등록한 일정 안내
  const [saved, setSaved] = useState("");
  const [dateError, setDateError] = useState("");
  const [endDateError, setEndDateError] = useState("");
  const [titleError, setTitleError] = useState("");
  const dateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  // 진행 중인 저장 요청. 화면을 떠나면 취소해서 다른 화면을 목록으로 덮어쓰지 않게 함
  const requestRef = useRef<AbortController | null>(null);
  // 등록 화면에서 고른 시작일에 이미 있는 일정. 같은 제목이면 안내만 함 (어느 날짜의 결과인지 함께 둠)
  const [sameDay, setSameDay] = useState<{
    date: string;
    items: ScheduleResponse[];
  } | null>(null);

  useEffect(() => {
    if (schedule || !date) return;
    const request = new AbortController();
    fetchSchedules({ startDate: date, finishDate: date }, request.signal)
      .then((items) => setSameDay({ date, items }))
      // 안내용이라 못 불러와도 등록은 그대로 할 수 있게 둠
      .catch(() => {});
    return () => request.abort();
    // 방금 등록한 일정도 견주도록 저장할 때마다 다시 받음
  }, [schedule, date, saved]);

  const duplicate =
    sameDay?.date === date && title.trim()
      ? sameDay.items.find((item) => item.title.trim() === title.trim())
      : undefined;

  // 앞뒤 공백만 바꾼 것은 바뀐 내용으로 보지 않음
  const isChanged =
    date !== startDate ||
    endDate !== initialEndDate ||
    title.trim() !== initialTitle.trim() ||
    description.trim() !== initialDescription.trim();
  // 비어 있는 칸은 버튼을 막지 않고 누를 때 문구로 알림. 수정 화면의 `바뀐 것 없음`만 버튼을 막음
  const canSave = (!schedule || isChanged) && !submitting;

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 다시 들어오면 처음 값으로 보이도록 숨겨질 때 초기화
  useLayoutEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
      setDate(startDate);
      setEndDate(initialEndDate);
      setTitle(initialTitle);
      setDescription(initialDescription);
      setIsDeleteOpen(false);
      setSubmitting(false);
      setError("");
      setSaved("");
      setDateError("");
      setEndDateError("");
      setTitleError("");
      setSameDay(null);
    };
  }, [startDate, initialEndDate, initialTitle, initialDescription]);

  // 등록 화면은 `저장하고 계속 등록` 뒤에도 날짜가 남으므로 입력값 자체를 견줌
  const { leaveModal, confirmLeave, leave, markSaved } = useLeaveGuard(
    schedule ? isChanged : { date, endDate, title, description },
    listHref,
  );
  const goToList = () => leave(listHref);
  // 저장하면 그 일정이 있는 달의 목록을 열어 바로 확인할 수 있게 함. 보던 달에 아직 걸쳐 있으면 그 달
  const goToSavedMonth = () =>
    leave(
      withScheduleView(
        `/schedule?month=${toListMonth(viewedMonth, date, endDate)}`,
        view,
      ),
    );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSave) return;
    // 어느 버튼으로 제출했는지로 `저장하고 계속 등록`을 알아봄. 수정 화면에는 그 버튼이 없음
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const keepGoing = !schedule && submitter?.dataset.continue === "true";
    if (date === "" || title.trim() === "") {
      setDateError(date === "" ? "날짜를 선택하세요." : "");
      setTitleError(title.trim() === "" ? "제목을 입력하세요." : "");
      (date === "" ? dateRef : titleRef).current?.focus();
      return;
    }
    // 종료일은 비워 두면 하루짜리. 시작일보다 앞서거나 기간이 너무 길면 서버가 400으로 거절하므로 미리 알림
    if (endDate !== "" && endDate < date) {
      setEndDateError("종료일은 시작일보다 빠를 수 없습니다.");
      endDateRef.current?.focus();
      return;
    }
    if (endDate !== "" && spanDays(date, endDate) > SCHEDULE_MAX_SPAN_DAYS) {
      setEndDateError(
        `일정 기간은 시작일을 포함해 최대 ${SCHEDULE_MAX_SPAN_DAYS}일입니다.`,
      );
      endDateRef.current?.focus();
      return;
    }

    const request = new AbortController();
    requestRef.current = request;
    setSubmitting(true);
    setError("");
    setSaved("");
    // 앞뒤 공백은 바뀐 내용으로 보지 않으므로 빼고 보냄. 설명이 비면 null
    // 수정은 통째로 바꾸므로 종료일을 항상 보내야 여러 날 일정이 하루로 줄지 않음
    const body = {
      date,
      endDate: endDate || null,
      title: title.trim(),
      content: description.trim() || null,
    };
    try {
      if (schedule) {
        await updateSchedule(schedule.id, body, request.signal);
      } else {
        await createSchedule(body, request.signal);
      }
      if (!request.signal.aborted) {
        requestRef.current = null;
        if (keepGoing) {
          // 시작일은 그대로 두고 제목 · 설명을 비움. 종료일이 남으면 다음 하루짜리 일정이
          // 기간으로 저장될 수 있어 같이 비움. 저장 중에 막혀 있던 칸을 먼저 풀어야 포커스가 감
          flushSync(() => {
            setEndDate("");
            setTitle("");
            setDescription("");
            setSubmitting(false);
            setSaved(`${body.title} 일정 등록됨`);
          });
          titleRef.current?.focus();
          markSaved();
        } else {
          // 목록으로 가는 동안 저장을 한 번 더 누르지 않도록 잠금을 풀지 않음
          goToSavedMonth();
        }
      }
    } catch (saveError) {
      if (isAbortError(saveError) || request.signal.aborted) return;
      setError(scheduleErrorMessage(saveError, "일정을 저장하지 못했습니다."));
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setSubmitting(false);
      }
    }
  };

  return (
    <SchedulePage>
      <PageHead>
        <PageHeading>
          <PageTitle>
            {schedule ? "학사 일정 수정" : "학사 일정 등록"}
          </PageTitle>
          <PageDescription>
            {schedule
              ? `${schedule.endDate > schedule.date ? `${schedule.date} ~ ${schedule.endDate}` : schedule.date} · ${schedule.title}`
              : "학교 학사 일정을 등록합니다. 등록한 일정은 일정 관리에서 수정·삭제할 수 있습니다."}
          </PageDescription>
        </PageHeading>
      </PageHead>

      <ScheduleFormBox onSubmit={handleSubmit} noValidate>
        <FormCard>
          <FormField>
            <FieldLabel htmlFor={`${id}-date`}>
              시작일<RequiredMark aria-hidden="true">*</RequiredMark>
            </FieldLabel>
            <DateInput
              ref={dateRef}
              id={`${id}-date`}
              type="date"
              value={date}
              data-empty={date === "" || undefined}
              aria-required="true"
              aria-invalid={dateError ? true : undefined}
              aria-describedby={dateError ? `${id}-date-error` : undefined}
              disabled={submitting}
              onChange={(event) => {
                setDate(event.target.value);
                setDateError("");
                setEndDateError("");
              }}
            />
            {dateError && (
              <ErrorText id={`${id}-date-error`} role="alert">
                {dateError}
              </ErrorText>
            )}
          </FormField>

          <FormField>
            <FieldLabel htmlFor={`${id}-end-date`}>종료일</FieldLabel>
            <DateInput
              ref={endDateRef}
              id={`${id}-end-date`}
              type="date"
              value={endDate}
              data-empty={endDate === "" || undefined}
              aria-invalid={endDateError ? true : undefined}
              aria-describedby={
                endDateError
                  ? `${id}-end-date-hint ${id}-end-date-error`
                  : `${id}-end-date-hint`
              }
              disabled={submitting}
              onChange={(event) => {
                setEndDate(event.target.value);
                setEndDateError("");
              }}
            />
            <FieldHint id={`${id}-end-date-hint`}>
              여러 날 일정일 때만 고르세요. 비우면 하루 일정입니다. (시작일 포함
              최대 {SCHEDULE_MAX_SPAN_DAYS}일)
            </FieldHint>
            {endDateError && (
              <ErrorText id={`${id}-end-date-error`} role="alert">
                {endDateError}
              </ErrorText>
            )}
          </FormField>

          <FormField>
            <FieldLabel htmlFor={`${id}-title`}>
              제목<RequiredMark aria-hidden="true">*</RequiredMark>
            </FieldLabel>
            <TitleInput
              ref={titleRef}
              id={`${id}-title`}
              aria-required="true"
              aria-invalid={titleError ? true : undefined}
              aria-describedby={
                titleError
                  ? `${id}-title-hint ${id}-title-error`
                  : `${id}-title-hint`
              }
              value={title}
              placeholder="제목을 입력하세요"
              maxLength={SCHEDULE_TITLE_MAX_LENGTH}
              disabled={submitting}
              onChange={(event) => {
                setTitle(event.target.value);
                setTitleError("");
              }}
            />
            <FieldHint id={`${id}-title-hint`}>
              1~{SCHEDULE_TITLE_MAX_LENGTH}자입니다.{" "}
              {/* 제목을 고치는 중에 바뀌므로 읽어 주도록 따로 둠 */}
              <span role="status">
                {duplicate &&
                  (duplicate.source === "NEIS"
                    ? "이 날짜에 나이스에서 가져온 같은 제목의 일정이 있습니다."
                    : "이 날짜에 같은 제목의 일정이 이미 있습니다.")}
              </span>
            </FieldHint>
            {titleError && (
              <ErrorText id={`${id}-title-error`} role="alert">
                {titleError}
              </ErrorText>
            )}
          </FormField>

          <FormField>
            <FieldLabel htmlFor={`${id}-description`}>설명</FieldLabel>
            <TitleInput
              id={`${id}-description`}
              value={description}
              placeholder="설명을 입력하세요 (선택)"
              maxLength={SCHEDULE_CONTENT_MAX_LENGTH}
              disabled={submitting}
              onChange={(event) => setDescription(event.target.value)}
            />
          </FormField>

          {schedule && !isChanged && !submitting && (
            <FieldHint id={`${id}-unchanged`}>
              바꾼 내용이 없어 저장할 수 없습니다.
            </FieldHint>
          )}
        </FormCard>

        {error && <FormError role="alert">{error}</FormError>}
        {saved && <FormSuccess role="status">{saved}</FormSuccess>}

        <FormActions>
          {schedule && (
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
                schedule && !isChanged && !submitting
                  ? `${id}-unchanged`
                  : undefined
              }
            >
              {submitting ? "저장 중…" : "저장"}
            </PrimaryButton>
            {!schedule && (
              <SecondaryButton
                type="submit"
                data-continue="true"
                disabled={submitting}
              >
                저장하고 계속 등록
              </SecondaryButton>
            )}
          </ActionGroup>
        </FormActions>
      </ScheduleFormBox>

      {schedule && isDeleteOpen && (
        <DeleteScheduleModal
          schedule={schedule}
          onClose={() => setIsDeleteOpen(false)}
          onDeleted={goToList}
        />
      )}
      {leaveModal}
    </SchedulePage>
  );
}

// 수정 화면. 일정을 불러온 뒤 같은 폼을 띄움
export function ScheduleEditForm({ id }: { id: string }) {
  const router = useRouter();
  const view = toScheduleView(useSearchParams().get("view"));
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loadError, setLoadError] = useState<{
    message: string;
    notFound: boolean;
  } | null>(null);
  // 바뀌면 일정을 다시 불러옴 (다시 시도)
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    const request = new AbortController();
    fetchSchedule(id, request.signal)
      .then((loaded) => {
        setSchedule(toSchedule(loaded));
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setLoadError({
          message: errorMessage(error, "일정을 불러오지 못했습니다."),
          notFound: isNotFoundError(error),
        });
      });
    return () => request.abort();
  }, [id, router, reloadKey]);

  // 저장하고 목록으로 가도 이 화면은 숨겨진 채 상태가 남음. 돌아왔을 때 다시 불러오기 전에
  // 이전 내용으로 저장해 서버의 새 내용을 덮어쓰지 않도록, 숨겨질 때 불러온 일정을 비움
  useLayoutEffect(() => {
    return () => setSchedule(null);
  }, []);

  // 같은 일정을 다시 불러와도 입력 중인 폼이 초기화되지 않도록 불러온 내용으로 폼을 구분.
  // 나이스 일정은 서버가 수정을 막으므로(409) 폼 대신 안내만 보여 줌
  if (schedule && !loadError && schedule.source === "SCHOOL") {
    return (
      <ScheduleForm
        key={`${schedule.id}-${schedule.date}-${schedule.endDate}-${schedule.title}-${schedule.description ?? ""}`}
        schedule={schedule}
      />
    );
  }

  return (
    <SchedulePage>
      <PageHead>
        <PageHeading>
          <PageTitle>학사 일정 수정</PageTitle>
        </PageHeading>
      </PageHead>
      {schedule?.source === "NEIS" && !loadError ? (
        <LoadStatus role="status">
          <p>나이스에서 가져온 일정은 수정할 수 없습니다.</p>
          <ActionGroup>
            <PrimaryLink href={withScheduleView("/schedule", view)}>
              목록으로
            </PrimaryLink>
          </ActionGroup>
        </LoadStatus>
      ) : loadError ? (
        <LoadStatus role="alert">
          <p>{loadError.message}</p>
          <ActionGroup>
            {/* 없는 일정(404)은 다시 불러와도 같으므로 목록으로만 보냄 */}
            {!loadError.notFound && (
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
            <PrimaryLink href={withScheduleView("/schedule", view)}>
              목록으로
            </PrimaryLink>
          </ActionGroup>
        </LoadStatus>
      ) : (
        <LoadStatus role="status">
          <p>일정을 불러오는 중입니다.</p>
        </LoadStatus>
      )}
    </SchedulePage>
  );
}
