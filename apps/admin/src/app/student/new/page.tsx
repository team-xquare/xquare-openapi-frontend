"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { flushSync } from "react-dom";
import { errorMessage, isAbortError } from "@/lib/api-error";
import { createStudent, STUDENT_NAME_MAX_LENGTH } from "@/lib/students-api";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import {
  FormError,
  FormSuccess,
} from "@/components/request-status/request-status-style";
import {
  parseStudentNumber,
  STUDENT_EMAIL_INPUT_PATTERN,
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
  ClubRow,
  ErrorText,
  FieldLabel,
  HelpText,
  Note,
  NumberFields,
  PageDescription,
  PageHead,
  PageTitle,
  ReadonlyInput,
  RegisterForm,
  RegisterPage,
  Required,
  SaveButton,
  SmallLink,
  StudentField as Field,
  StudentFieldLabel,
} from "./page-style";

export default function StudentRegisterPage() {
  const id = useId();
  const [studentNumber, setStudentNumber] = useState("");
  const [name, setName] = useState("");
  const [birthday, setBirthday] = useState("");
  const [email, setEmail] = useState("");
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
    { studentNumber, name, birthday, email },
    "/student",
  );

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
    try {
      await createStudent(body, request.signal);
      if (!request.signal.aborted) {
        // 목록으로 가는 동안 저장을 한 번 더 누르지 않도록 잠금을 풀지 않음
        requestRef.current = null;
        if (keepGoing) {
          // 폼을 비우고 이어서 등록. 저장 중에 막혀 있던 칸을 먼저 풀어야 포커스가 감
          flushSync(() => {
            setStudentNumber("");
            setName("");
            setBirthday("");
            setEmail("");
            setSubmitting(false);
            setSaved(`${body.name}(${body.studentNumber}) 등록됨`);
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
          새 학생을 등록합니다. 동아리는 등록 후 동아리 관리에서 넣습니다.
        </PageDescription>
      </PageHead>

      <RegisterForm onSubmit={handleSubmit}>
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
            maxLength={10}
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
              setBirthday(
                event.target.value.replace(/[^\d-]/g, "").slice(0, 10),
              );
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
        <Field>
          <StudentFieldLabel htmlFor={`${id}-club`}>
            소속 동아리
          </StudentFieldLabel>
          <ClubRow>
            <ReadonlyInput
              id={`${id}-club`}
              aria-describedby={`${id}-club-note`}
              readOnly
              value="아직 소속 동아리가 없습니다"
            />
            <SmallLink href="/club">동아리에서 관리</SmallLink>
          </ClubRow>
          <Note id={`${id}-club-note`}>
            읽기 전용입니다. 동아리 관리에서 구성원을 추가·제거하면 여기에
            반영됩니다.
          </Note>
        </Field>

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
