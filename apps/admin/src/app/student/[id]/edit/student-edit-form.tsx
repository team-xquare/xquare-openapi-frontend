"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { SearchSelect } from "@/components/search-select";
import { api } from "@/lib/api";
import { errorMessage, isAbortError, isNotFoundError } from "@/lib/api-error";
import type { ClubResponse } from "@/lib/clubs-api";
import {
  fetchStudent,
  STUDENT_NAME_MAX_LENGTH,
  updateStudent,
  type StudentResponse,
} from "@/lib/students-api";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import {
  FormError,
  LoadStatus,
} from "@/components/request-status/request-status-style";
import { fetchAllClubs } from "../../../club-content";
import { DeleteStudentModal } from "../../delete-student-modal";
import { ClubMoveError, moveStudentClub } from "../../student-club";
import {
  parseStudentNumber,
  STUDENT_EMAIL_INPUT_PATTERN,
  toBirthdayInput,
  toStudentRequest,
  validateStudentForm,
  type StudentFormField,
} from "../../student-content";
import {
  Actions,
  ActionGroup,
  Calculated,
  CancelLink,
  ClubRow,
  ClubSelectField,
  DeleteButton,
  ErrorText,
  FieldLabel,
  HelpText,
  ListLink,
  Note,
  NumberFields,
  PageDescription,
  PageHead,
  PageTitle,
  ReadonlyInput,
  RegisterForm,
  RegisterPage,
  Required,
  RetryButton,
  SaveButton,
  SmallLink,
  StudentField as Field,
  StudentFieldLabel,
} from "../../new/page-style";

function StudentForm({ student }: { student: StudentResponse }) {
  const id = useId();
  const initialStudentNumber = String(student.studentNumber);
  const initialName = student.name;
  const initialBirthday = student.birthDate;
  const initialEmail = student.email;
  const initialClub = student.club;
  const [studentNumber, setStudentNumber] = useState(initialStudentNumber);
  const [name, setName] = useState(initialName);
  const [birthday, setBirthday] = useState(initialBirthday);
  const [email, setEmail] = useState(initialEmail);
  const [clubId, setClubId] = useState(
    initialClub ? String(initialClub.id) : "",
  );
  // 지금 실제로 속한 동아리. 옮기다 멈추면 원래 동아리에서 빠져 null이 됨
  const [currentClub, setCurrentClub] = useState(initialClub);
  // 선택지와 팀장 확인에 씀. 불러오기 전에는 null
  const [clubs, setClubs] = useState<ClubResponse[] | null>(null);
  const [clubsError, setClubsError] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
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

  // 다른 화면에서 돌아와 다시 보일 때도 다시 받아 그사이 바뀐 팀장을 반영함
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
  // 다시 들어오면 처음 값으로 보이도록 숨겨질 때 초기화
  useLayoutEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
      setStudentNumber(initialStudentNumber);
      setName(initialName);
      setBirthday(initialBirthday);
      setEmail(initialEmail);
      setClubId(initialClub ? String(initialClub.id) : "");
      setCurrentClub(initialClub);
      setDeleteOpen(false);
      setSubmitting(false);
      setError("");
      setFieldError(null);
    };
  }, [
    initialStudentNumber,
    initialName,
    initialBirthday,
    initialEmail,
    initialClub,
  ]);

  // 학생 응답에 팀장 여부가 없어 동아리 목록에서 확인함. 팀장은 다른 팀장을 정하기 전에는 옮길 수 없음
  const isLeader =
    !!currentClub &&
    clubs?.find((club) => club.id === currentClub.id)?.manager?.id ===
      student.id;
  const isStudentChanged =
    studentNumber !== initialStudentNumber ||
    name.trim() !== initialName ||
    birthday !== initialBirthday ||
    email.trim() !== initialEmail;
  // 원래 값이 아니라 실제 소속과 견줌. 옮기다 멈춘 뒤 원래 동아리를 다시 골라도 저장할 수 있게 함
  const isClubChanged =
    !isLeader && clubId !== (currentClub ? String(currentClub.id) : "");
  const isChanged = isStudentChanged || isClubChanged;
  // 저장 버튼과 같은 기준으로 나가기 확인을 띄움. 옮기다 멈춘 뒤나 팀장이라 막힌 동아리 선택은
  // 저장할 게 없으므로 묻지 않음. 취소는 링크라 따로 감싸지 않아도 확인 창이 뜸
  const { leaveModal, leave } = useLeaveGuard(isChanged, "/student");
  // 목록을 불러오기 전에도 지금 소속이 칸에 보이게 함
  const clubChoices: { id: number; name: string }[] =
    clubs ?? (currentClub ? [currentClub] : []);
  const canSave = isChanged && !submitting;

  const goToList = () => leave("/student");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSave) return;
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
    try {
      // 학생 정보가 막히면(같은 학번 등) 동아리는 건드리지 않도록 먼저 저장
      if (isStudentChanged) {
        await updateStudent(student.id, body, request.signal);
      }
      if (isClubChanged) {
        const targetName = clubChoices.find(
          (club) => String(club.id) === clubId,
        )?.name;
        // 이번이나 지난 저장에서 원래 동아리에서는 이미 빠졌는지
        let removed = !!initialClub && !currentClub;
        try {
          await moveStudentClub({
            studentId: student.id,
            fromId: currentClub?.id ?? null,
            toId: clubId ? Number(clubId) : null,
            signal: request.signal,
            onRemoved: () => {
              removed = true;
              setCurrentClub(null);
            },
          });
        } catch (moveError) {
          if (isAbortError(moveError) || request.signal.aborted) return;
          const isHalfway = removed && !!targetName;
          setError(
            [
              isStudentChanged && "학생 정보는 저장했습니다.",
              isHalfway
                ? `${initialClub?.name} 동아리에서는 뺐지만 ${targetName} 동아리에는 넣지 못해 지금은 소속 동아리가 없습니다.`
                : "소속 동아리는 바꾸지 못했습니다.",
              moveError instanceof ClubMoveError
                ? moveError.message
                : errorMessage(moveError, "다시 시도해 주세요."),
              isHalfway &&
                `저장을 다시 누르면 ${targetName} 동아리에 넣는 것만 다시 시도합니다.`,
            ]
              .filter(Boolean)
              .join(" "),
          );
          return;
        }
      }
      if (!request.signal.aborted) {
        // 목록으로 가는 동안 저장을 한 번 더 누르지 않도록 잠금을 풀지 않음
        requestRef.current = null;
        goToList();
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
        <PageTitle>학생 수정</PageTitle>
        <PageDescription>
          {student.name} · {student.grade}학년 {student.classNum}반{" "}
          {student.number}번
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
          {isLeader && currentClub ? (
            <>
              <ClubRow>
                <ReadonlyInput
                  id={`${id}-club`}
                  aria-describedby={`${id}-club-note`}
                  readOnly
                  value={currentClub.name}
                />
                <SmallLink href={`/club/${currentClub.id}/edit`}>
                  동아리에서 팀장 바꾸기
                </SmallLink>
              </ClubRow>
              <Note id={`${id}-club-note`}>
                {currentClub.name} 동아리의 팀장이라 소속 동아리를 바꿀 수
                없습니다. 동아리 화면에서 다른 팀장을 먼저 정해 주세요.
              </Note>
            </>
          ) : (
            <>
              <SearchSelect
                id={`${id}-club`}
                value={clubId}
                options={clubChoices.map((club) => ({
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
                동아리 이름을 쳐서 찾을 수 있습니다. 저장하면 고른 동아리
                구성원 명단에 넣고 원래 동아리에서는 뺍니다.
              </Note>
            </>
          )}
          {clubsError && <ErrorText role="alert">{clubsError}</ErrorText>}
        </ClubSelectField>

        {!isChanged && !submitting && (
          <Note id={`${id}-unchanged`}>바꾼 내용이 없어 저장할 수 없습니다.</Note>
        )}

        {error && <FormError role="alert">{error}</FormError>}

        <Actions>
          <DeleteButton
            type="button"
            disabled={submitting}
            onClick={() => setDeleteOpen(true)}
          >
            삭제
          </DeleteButton>
          <ActionGroup>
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
            <SaveButton
              type="submit"
              disabled={!canSave}
              aria-describedby={
                !isChanged && !submitting ? `${id}-unchanged` : undefined
              }
            >
              {submitting ? "저장 중…" : "저장"}
            </SaveButton>
          </ActionGroup>
        </Actions>
      </RegisterForm>
      {deleteOpen && (
        <DeleteStudentModal
          student={student}
          onClose={() => setDeleteOpen(false)}
          onDeleted={goToList}
        />
      )}
      {leaveModal}
    </RegisterPage>
  );
}

// 수정 화면. 학생을 불러온 뒤 폼을 띄움
export function StudentEditForm({ id }: { id: string }) {
  const router = useRouter();
  const [student, setStudent] = useState<StudentResponse | null>(null);
  const [loadError, setLoadError] = useState<{
    message: string;
    notFound: boolean;
  } | null>(null);
  // 바뀌면 학생을 다시 불러옴 (다시 시도)
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    const request = new AbortController();
    fetchStudent(id, request.signal)
      .then((loaded) => {
        setStudent(loaded);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setLoadError({
          message: errorMessage(error, "학생 정보를 불러오지 못했습니다."),
          notFound: isNotFoundError(error),
        });
      });
    return () => request.abort();
  }, [id, router, reloadKey]);

  // 저장하고 목록으로 가도 이 화면은 숨겨진 채 상태가 남음. 돌아왔을 때 다시 불러오기 전에
  // 이전 내용으로 저장해 서버의 새 내용을 덮어쓰지 않도록, 숨겨질 때 불러온 학생을 비움
  useLayoutEffect(() => {
    return () => setStudent(null);
  }, []);

  // 같은 학생을 다시 불러와도 입력 중인 폼이 초기화되지 않도록 저장된 값으로 폼을 구분
  // (학생 응답에 수정일시가 없음)
  if (student && !loadError) {
    return (
      <StudentForm
        key={`${student.id}-${student.studentNumber}-${student.name}-${student.birthDate}-${student.email}-${student.club?.id}`}
        student={student}
      />
    );
  }

  return (
    <RegisterPage>
      <PageHead>
        <PageTitle>학생 수정</PageTitle>
      </PageHead>
      {loadError ? (
        <LoadStatus role="alert">
          <p>{loadError.message}</p>
          <ActionGroup>
            {/* 없는 학생(404)은 다시 불러와도 같으므로 목록으로만 보냄 */}
            {!loadError.notFound && (
              <RetryButton
                type="button"
                onClick={() => {
                  setLoadError(null);
                  setReloadKey((key) => key + 1);
                }}
              >
                다시 시도
              </RetryButton>
            )}
            <ListLink href="/student">목록으로</ListLink>
          </ActionGroup>
        </LoadStatus>
      ) : (
        <LoadStatus role="status">
          <p>학생 정보를 불러오는 중입니다.</p>
        </LoadStatus>
      )}
    </RegisterPage>
  );
}
