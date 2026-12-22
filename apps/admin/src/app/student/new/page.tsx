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
import { SearchSelect } from "@/components/search-select";
import { errorMessage, isAbortError } from "@/lib/api-error";
import type { ClubResponse } from "@/lib/clubs-api";
import {
  createStudent,
  STUDENT_NAME_MAX_LENGTH,
  updateStudent,
} from "@/lib/students-api";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import {
  FormError,
  FormSuccess,
} from "@/components/request-status/request-status-style";
import { fetchAllClubs } from "../../club-content";
import {
  ClubMoveError,
  findStudentId,
  moveStudentClub,
} from "../student-club";
import {
  parseStudentNumber,
  STUDENT_EMAIL_INPUT_PATTERN,
  toBirthdayInput,
  toStudentRequest,
  validateStudentForm,
  type StudentFormField,
} from "../student-content";
import { SaveAndContinueButton } from "../../teacher/new/page-style";
import {
  Actions,
  ActionGroup,
  Calculated,
  CancelLink,
  ClubSelectField,
  ErrorText,
  FieldLabel,
  HelpText,
  Note,
  NumberFields,
  PageDescription,
  PageHead,
  PageTitle,
  RegisterForm,
  RegisterPage,
  Required,
  SaveButton,
  StudentField as Field,
  StudentFieldLabel,
} from "./page-style";

export default function StudentRegisterPage() {
  const id = useId();
  const [studentNumber, setStudentNumber] = useState("");
  const [name, setName] = useState("");
  const [birthday, setBirthday] = useState("");
  const [email, setEmail] = useState("");
  const [clubId, setClubId] = useState("");
  // 동아리 선택지. 불러오기 전에는 null
  const [clubs, setClubs] = useState<ClubResponse[] | null>(null);
  const [clubsError, setClubsError] = useState("");
  // 등록은 됐는데 동아리에 넣지 못했을 때 그 학생 id. 다시 저장하면 새로 등록하지 않고 이 학생을 고침
  const [createdId, setCreatedId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  // `저장하고 계속 등록`으로 방금 등록한 학생 안내
  const [saved, setSaved] = useState("");
  // 입력이 틀린 칸과 이유. 그 칸 아래에 보이고 포커스를 옮김
  const [fieldError, setFieldError] = useState<{
    field: StudentFormField;
    message: string;
  } | null>(null);
  const inputRefs = useRef<Partial<Record<StudentFormField, HTMLInputElement>>>(
    {},
  );
  // 진행 중인 저장 요청. 화면을 떠나면 취소해서 다른 화면을 목록으로 덮어쓰지 않게 함
  const requestRef = useRef<AbortController | null>(null);

  const parsedNumber = parseStudentNumber(studentNumber);
  // 취소는 링크라 따로 감싸지 않아도 확인 창이 뜸
  const { leaveModal, leave, markSaved } = useLeaveGuard(
    { studentNumber, name, birthday, email, clubId },
    "/student",
  );

  // 다른 화면에서 돌아와 다시 보일 때도 다시 받아 그사이 생긴 동아리를 반영함
  useEffect(() => {
    const request = new AbortController();
    fetchAllClubs(request.signal)
      .then((list) => {
        setClubs(list);
        setClubsError("");
      })
      .catch((loadError: unknown) => {
        if (isAbortError(loadError) || request.signal.aborted) return;
        setClubsError(
          errorMessage(loadError, "동아리 목록을 불러오지 못했습니다."),
        );
      });
    return () => request.abort();
  }, []);

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 다시 들어오면 빈 폼으로 보이도록 숨겨질 때 초기화
  useLayoutEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
      setStudentNumber("");
      setName("");
      setBirthday("");
      setEmail("");
      setClubId("");
      setCreatedId(null);
      setSubmitting(false);
      setError("");
      setSaved("");
      setFieldError(null);
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    // 어느 버튼으로 제출했는지로 `저장하고 계속 등록`을 알아봄. Enter 제출은 일반 저장
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const keepGoing = submitter?.dataset.continue === "true";
    const invalid = validateStudentForm({
      studentNumber,
      name,
      birthday,
      email,
    });
    if (invalid) {
      setFieldError(invalid);
      inputRefs.current[invalid.field]?.focus();
      return;
    }
    const body = toStudentRequest({ studentNumber, name, birthday, email });
    if (!body) return;
    setFieldError(null);

    const request = new AbortController();
    requestRef.current = request;
    setSubmitting(true);
    setError("");
    setSaved("");
    const clubName = clubs?.find((club) => String(club.id) === clubId)?.name;
    // 등록한 학생을 찾지 못해 동아리에 넣지 못함. 다시 저장하면 학생이 하나 더 생기므로 폼을 비우고 알림
    let notFoundError = "";
    try {
      let savedId = createdId;
      if (savedId !== null) {
        await updateStudent(savedId, body, request.signal);
      } else {
        await createStudent(body, request.signal);
        // 동아리를 고르지 않았으면 id가 필요 없어 찾지 않음
        if (clubId) {
          // 찾다가 실패해도 학생은 이미 등록돼 못 찾은 것과 같이 다룸
          savedId = await findStudentId(body, request.signal).catch(
            (findError: unknown) => {
              if (isAbortError(findError)) throw findError;
              return null;
            },
          );
          setCreatedId(savedId);
          if (savedId === null) {
            notFoundError = `${body.name}(${body.studentNumber}) 학생은 등록했지만 찾지 못해 ${clubName} 동아리에는 넣지 못했습니다. 학생 목록에서 ${body.name}을(를) 열어 소속 동아리를 골라 주세요.`;
          }
        }
      }
      // 학생을 등록한 뒤 동아리 구성원 명단에 넣음. 실패하면 학생은 이미 등록됐음을 알림
      if (clubId && savedId !== null) {
        try {
          await moveStudentClub({
            studentId: savedId,
            fromId: null,
            toId: Number(clubId),
            signal: request.signal,
          });
        } catch (moveError) {
          if (isAbortError(moveError) || request.signal.aborted) return;
          setError(
            `${body.name} 학생은 등록했지만 ${clubName} 동아리에는 넣지 못했습니다. ${
              moveError instanceof ClubMoveError
                ? moveError.message
                : errorMessage(moveError, "다시 시도해 주세요.")
            } 저장을 다시 누르면 학생을 새로 등록하지 않고 동아리에 넣는 것만 다시 시도합니다.`,
          );
          return;
        }
      }
      if (!request.signal.aborted) {
        // 목록으로 가는 동안 저장을 한 번 더 누르지 않도록 잠금을 풀지 않음
        requestRef.current = null;
        if (keepGoing || notFoundError) {
          // 폼을 비우고 이어서 등록. 저장 중에 막혀 있던 칸을 먼저 풀어야 포커스가 감
          flushSync(() => {
            setStudentNumber("");
            setName("");
            setBirthday("");
            setEmail("");
            setClubId("");
            setCreatedId(null);
            setSubmitting(false);
            setSaved(`${body.name}(${body.studentNumber}) 등록됨`);
            setError(notFoundError);
          });
          inputRefs.current.studentNumber?.focus();
          markSaved();
        } else {
          // 목록으로 가는 동안 저장을 한 번 더 누르지 않도록 잠금을 풀지 않음
          leave("/student");
        }
      }
    } catch (saveError) {
      if (isAbortError(saveError) || request.signal.aborted) return;
      setError(errorMessage(saveError, "학생 정보를 저장하지 못했습니다."));
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setSubmitting(false);
      }
    }
  };

  return (
    <RegisterPage>
      <PageHead>
        <PageTitle>학생 등록</PageTitle>
        <PageDescription>
          새 학생을 등록합니다. 소속 동아리를 고르면 그 동아리 구성원으로
          넣습니다.
        </PageDescription>
      </PageHead>

      <RegisterForm onSubmit={handleSubmit} noValidate>
        <NumberFields>
          <Field>
            <StudentFieldLabel htmlFor={`${id}-studentNumber`}>
              학번<Required>*</Required>
            </StudentFieldLabel>
            <input
              id={`${id}-studentNumber`}
              required
              inputMode="numeric"
              maxLength={4}
              pattern="[0-9]{4}"
              placeholder="1207"
              ref={(node) => {
                if (node) inputRefs.current.studentNumber = node;
              }}
              aria-invalid={fieldError?.field === "studentNumber" || undefined}
              aria-describedby={
                fieldError?.field === "studentNumber"
                  ? `${id}-studentNumber-help student-studentNumber-error`
                  : `${id}-studentNumber-help`
              }
              value={studentNumber}
              disabled={submitting}
              onChange={(event) => {
                setStudentNumber(
                  event.target.value.replace(/\D/g, "").slice(0, 4),
                );
                setFieldError(null);
              }}
            />
          </Field>
          <Field>
            <FieldLabel>자동 계산</FieldLabel>
            <Calculated>
              {parsedNumber
                ? `${parsedNumber.grade}학년 ${parsedNumber.classNumber}반 ${parsedNumber.number}번`
                : "학번을 입력하면 표시됩니다"}
            </Calculated>
          </Field>
        </NumberFields>
        <HelpText id={`${id}-studentNumber-help`}>
          1000 ~ 3999 범위의 4자리입니다. 앞 1자리가 학년 · 다음 1자리가 반 ·
          마지막 2자리가 번호입니다. 같은 학번이 이미 있으면 저장할 때 막힙니다.
        </HelpText>
        {fieldError?.field === "studentNumber" && (
          <ErrorText id="student-studentNumber-error" role="alert">
            {fieldError.message}
          </ErrorText>
        )}

        <Field>
          <StudentFieldLabel htmlFor={`${id}-name`}>
            이름<Required>*</Required>
          </StudentFieldLabel>
          <input
            id={`${id}-name`}
            required
            placeholder="김준서"
            maxLength={STUDENT_NAME_MAX_LENGTH}
            ref={(node) => {
              if (node) inputRefs.current.name = node;
            }}
            aria-invalid={fieldError?.field === "name" || undefined}
            aria-describedby={
              fieldError?.field === "name" ? "student-name-error" : undefined
            }
            value={name}
            disabled={submitting}
            onChange={(event) => {
              setName(event.target.value);
              setFieldError(null);
            }}
          />
          {fieldError?.field === "name" && (
            <ErrorText id="student-name-error" role="alert">
              {fieldError.message}
            </ErrorText>
          )}
        </Field>
        <Field>
          <StudentFieldLabel htmlFor={`${id}-birthday`}>
            생일<Required>*</Required>
          </StudentFieldLabel>
          <input
            id={`${id}-birthday`}
            required
            type="text"
            inputMode="numeric"
            pattern="\d{4}-\d{2}-\d{2}"
            placeholder="2009-07-28"
            ref={(node) => {
              if (node) inputRefs.current.birthday = node;
            }}
            aria-invalid={fieldError?.field === "birthday" || undefined}
            aria-describedby={
              fieldError?.field === "birthday"
                ? "student-birthday-error"
                : undefined
            }
            value={birthday}
            disabled={submitting}
            onChange={(event) => {
              setBirthday(toBirthdayInput(event.target.value));
              setFieldError(null);
            }}
          />
          {fieldError?.field === "birthday" && (
            <ErrorText id="student-birthday-error" role="alert">
              {fieldError.message}
            </ErrorText>
          )}
        </Field>
        <Field>
          <StudentFieldLabel htmlFor={`${id}-email`}>
            학교 이메일<Required>*</Required>
          </StudentFieldLabel>
          <input
            id={`${id}-email`}
            required
            type="email"
            placeholder="junseo@dsm.hs.kr"
            pattern={STUDENT_EMAIL_INPUT_PATTERN}
            ref={(node) => {
              if (node) inputRefs.current.email = node;
            }}
            aria-invalid={fieldError?.field === "email" || undefined}
            aria-describedby={
              fieldError?.field === "email"
                ? `${id}-email-note student-email-error`
                : `${id}-email-note`
            }
            value={email}
            disabled={submitting}
            onChange={(event) => {
              setEmail(event.target.value);
              setFieldError(null);
            }}
          />
          <Note id={`${id}-email-note`}>@dsm.hs.kr 형식만 등록됩니다.</Note>
          {fieldError?.field === "email" && (
            <ErrorText id="student-email-error" role="alert">
              {fieldError.message}
            </ErrorText>
          )}
        </Field>
        <ClubSelectField>
          <StudentFieldLabel htmlFor={`${id}-club`}>
            소속 동아리
          </StudentFieldLabel>
          <SearchSelect
            id={`${id}-club`}
            value={clubId}
            options={(clubs ?? []).map((club) => ({
              value: String(club.id),
              label: club.name,
            }))}
            placeholder="소속 없음"
            emptyLabel="소속 없음"
            status={
              clubs === null
                ? clubsError || "동아리 목록을 불러오는 중입니다."
                : undefined
            }
            disabled={submitting}
            aria-describedby={`${id}-club-note`}
            onChange={setClubId}
          />
          <Note id={`${id}-club-note`}>
            고르지 않아도 됩니다. 동아리 이름을 쳐서 찾을 수 있고, 저장하면 그
            동아리 구성원 명단에 넣습니다.
          </Note>
          {clubsError && <ErrorText role="alert">{clubsError}</ErrorText>}
        </ClubSelectField>

        {error && <FormError role="alert">{error}</FormError>}
        {saved && <FormSuccess role="status">{saved}</FormSuccess>}

        <Actions>
          <CancelLink
            href="/student"
            aria-disabled={submitting}
            // 링크라 disabled가 없어 저장 중에는 이동을 막음
            onClick={(event) => {
              if (submitting) event.preventDefault();
            }}
          >
            취소
          </CancelLink>
          <ActionGroup>
            <SaveButton type="submit" disabled={submitting}>
              {submitting ? "저장 중…" : "저장"}
            </SaveButton>
            <SaveAndContinueButton
              type="submit"
              data-continue="true"
              disabled={submitting}
            >
              저장하고 계속 등록
            </SaveAndContinueButton>
          </ActionGroup>
        </Actions>
      </RegisterForm>
      {leaveModal}
    </RegisterPage>
  );
}
