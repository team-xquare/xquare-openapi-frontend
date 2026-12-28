"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { flushSync } from "react-dom";
import {
  FormError,
  FormSuccess,
} from "@/components/request-status/request-status-style";
import { errorMessage, isAbortError } from "@/lib/api-error";
import {
  TEACHER_NAME_MAX_LENGTH,
  TEACHER_OFFICE_MAX_LENGTH,
  TEACHER_POSITIONS,
  TEACHER_SUBJECTS,
  createTeacher,
  updateTeacher,
  type TeacherPosition,
  type TeacherRequest,
  type TeacherResponse,
  type TeacherSubject,
} from "@/lib/teachers-api";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import { DeleteTeacherModal } from "./delete-teacher-modal";
import {
  TEACHER_CLASS_NUMBERS,
  TEACHER_GRADES,
  TEACHER_POSITION_LABELS,
  TEACHER_POSITION_NOTE,
  TEACHER_SUBJECT_LABELS,
  TEACHER_SUBJECT_NOTE,
  formatHomeroom,
  validateTeacherValues,
} from "./teacher-content";
import {
  CancelLink,
  ClubRow,
  DeleteButton,
  ErrorText,
  Note,
  PageDescription,
  PageHead,
  PageTitle,
  ReadonlyInput,
  RegisterForm,
  RegisterPage,
  Required,
  SaveButton,
  SmallLink,
} from "../student/new/page-style";
import { SelectBox } from "../club/page-style";
import {
  BottomActions,
  Checkbox,
  CheckboxGroup,
  CheckboxLabel,
  EditActionGroup,
  EditBottomActions,
  SaveAndContinueButton,
  SelectionNote,
  TeacherField as Field,
  TeacherFieldLabel as FieldLabel,
  TeacherSelect as Select,
  TwoFields,
} from "./new/page-style";

// 등록과 수정이 같은 폼을 씀. teacher가 있으면 수정 화면
export function TeacherForm({ teacher }: { teacher?: TeacherResponse }) {
  const id = useId();
  const initialName = teacher?.name ?? "";
  const initialSubject: TeacherSubject | "" = teacher?.subject ?? "";
  const initialOffice = teacher?.office ?? "";
  const initialPosition: TeacherPosition | "" = teacher?.position ?? "";
  const initialLeader = teacher?.isManager ?? false;
  const initialGrade = teacher?.grade ? String(teacher.grade) : "";
  const initialClassNumber = teacher?.classNum ? String(teacher.classNum) : "";
  const initialHomeroom = initialGrade !== "" || initialClassNumber !== "";
  const [name, setName] = useState(initialName);
  const [subject, setSubject] = useState(initialSubject);
  const [office, setOffice] = useState(initialOffice);
  const [position, setPosition] = useState(initialPosition);
  const [isLeader, setIsLeader] = useState(initialLeader);
  const [isHomeroom, setIsHomeroom] = useState(initialHomeroom);
  const [grade, setGrade] = useState(initialGrade);
  const [classNumber, setClassNumber] = useState(initialClassNumber);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [nameError, setNameError] = useState("");
  const [officeError, setOfficeError] = useState("");
  // `저장하고 계속 등록`으로 방금 등록한 교직원 안내
  const [saved, setSaved] = useState("");
  const nameInputRef = useRef<HTMLInputElement>(null);
  const officeInputRef = useRef<HTMLInputElement>(null);
  // 진행 중인 저장 요청. 화면을 떠나면 취소해서 다른 화면을 목록으로 덮어쓰지 않게 함
  const requestRef = useRef<AbortController | null>(null);

  const formId = teacher ? "teacher-edit-form" : "teacher-register-form";
  const homeroom = teacher ? formatHomeroom(teacher) : null;
  // 서버는 반을 9반까지 받아서, 불러온 반이 선택지에 없으면 덧붙여 그대로 보이게 함
  const classNumbers =
    teacher?.classNum && !TEACHER_CLASS_NUMBERS.includes(teacher.classNum)
      ? [...TEACHER_CLASS_NUMBERS, teacher.classNum]
      : TEACHER_CLASS_NUMBERS;

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 다시 들어오면 처음 값으로 보이도록 숨겨질 때 초기화
  useLayoutEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
      setName(initialName);
      setSubject(initialSubject);
      setOffice(initialOffice);
      setPosition(initialPosition);
      setIsLeader(initialLeader);
      setIsHomeroom(initialHomeroom);
      setGrade(initialGrade);
      setClassNumber(initialClassNumber);
      setIsDeleteOpen(false);
      setSubmitting(false);
      setError("");
      setNameError("");
      setOfficeError("");
      setSaved("");
    };
  }, [
    initialName,
    initialSubject,
    initialOffice,
    initialPosition,
    initialLeader,
    initialHomeroom,
    initialGrade,
    initialClassNumber,
  ]);

  // 앞뒤 공백만 바꾼 것은 바뀐 내용으로 보지 않음. 취소는 링크라 따로 감싸지 않아도 확인 창이 뜸
  const { leaveModal, leave, markSaved } = useLeaveGuard(
    {
      name: name.trim(),
      subject,
      office: office.trim(),
      position,
      isLeader,
      isHomeroom,
      grade,
      classNumber,
    },
    "/teacher",
  );
  const isChanged =
    name.trim() !== initialName ||
    subject !== initialSubject ||
    office.trim() !== initialOffice ||
    position !== initialPosition ||
    isLeader !== initialLeader ||
    isHomeroom !== initialHomeroom ||
    grade !== initialGrade ||
    classNumber !== initialClassNumber;
  // 수정 화면의 `바뀐 것 없음`만 버튼을 막음
  const canSave = (!teacher || isChanged) && !submitting;

  const goToList = () => leave("/teacher");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSave) return;
    // 어느 버튼으로 제출했는지로 `저장하고 계속 등록`을 알아봄. 수정 화면에는 그 버튼이 없음
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const keepGoing = !teacher && submitter?.dataset.continue === "true";
    // 공백만 넣은 칸은 required를 통과하므로 직접 알림
    const invalid = validateTeacherValues({ name, office });
    if (invalid.name || invalid.office) {
      setNameError(invalid.name);
      setOfficeError(invalid.office);
      (invalid.name ? nameInputRef : officeInputRef).current?.focus();
      return;
    }
    if (!subject || !position) return;
    // 서버는 학년 · 반이 둘 다 있거나 둘 다 없어야 받음
    if (isHomeroom && (!grade || !classNumber)) return;

    const request = new AbortController();
    requestRef.current = request;
    setSubmitting(true);
    setError("");
    setSaved("");
    // 담임이 아니면 학년 · 반을 비워 보내고, 앞뒤 공백은 빼고 보냄
    const body: TeacherRequest = {
      name: name.trim(),
      grade: isHomeroom ? Number(grade) : null,
      classNum: isHomeroom ? Number(classNumber) : null,
      subject,
      office: office.trim(),
      position,
      isManager: isLeader,
    };
    try {
      if (teacher) {
        await updateTeacher(teacher.id, body, request.signal);
      } else {
        await createTeacher(body, request.signal);
      }
      if (!request.signal.aborted) {
        requestRef.current = null;
        if (keepGoing) {
          // 같은 교무실 · 부서 교직원을 이어서 넣는 경우가 많아 과목 · 교무실 · 부서 ·
          // 담임 여부 · 학년은 남기고, 사람마다 다른 이름 · 부장 여부 · 반만 비움.
          // 저장 중에 막혀 있던 칸을 먼저 풀어야 포커스가 감
          flushSync(() => {
            setName("");
            setIsLeader(false);
            setClassNumber("");
            setSubmitting(false);
            setSaved(
              `${body.name} 교직원 등록됨. 과목 · 교무실 · 부서는 다음 등록을 위해 입력칸에 남겨 둡니다.`,
            );
          });
          nameInputRef.current?.focus();
          markSaved();
        } else {
          // 목록으로 가는 동안 저장을 한 번 더 누르지 않도록 잠금을 풀지 않음
          goToList();
        }
      }
    } catch (saveError) {
      if (isAbortError(saveError) || request.signal.aborted) return;
      setError(errorMessage(saveError, "교직원을 저장하지 못했습니다."));
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setSubmitting(false);
      }
    }
  };

  const handleHomeroomChange = (checked: boolean) => {
    setIsHomeroom(checked);
    if (!checked) {
      setGrade("");
      setClassNumber("");
    }
  };

  const saveActions = (
    <>
      <CancelLink
        href="/teacher"
        aria-disabled={submitting}
        // 링크라 disabled가 없어서, 저장 중에는 눌러도 이동하지 않게 막음
        onClick={(event) => {
          if (submitting) event.preventDefault();
        }}
      >
        취소
      </CancelLink>
      <SaveButton
        type="submit"
        form={formId}
        disabled={!canSave}
        aria-describedby={
          teacher && !isChanged && !submitting ? `${id}-unchanged` : undefined
        }
      >
        {submitting ? "저장 중…" : "저장"}
      </SaveButton>
      {!teacher && (
        <SaveAndContinueButton
          type="submit"
          form={formId}
          data-continue="true"
          disabled={submitting}
        >
          저장하고 계속 등록
        </SaveAndContinueButton>
      )}
    </>
  );

  return (
    <RegisterPage>
      <PageHead>
        <PageTitle>{teacher ? "교직원 수정" : "교직원 등록"}</PageTitle>
        <PageDescription>
          {teacher
            ? [
                teacher.name,
                teacher.subject && TEACHER_SUBJECT_LABELS[teacher.subject],
                teacher.office,
                homeroom ? `${homeroom} 담임` : "담임 아님",
              ]
                .filter(Boolean)
                .join(" · ")
            : "새 교직원을 등록합니다. 동아리는 등록 후 동아리 관리에서 연결합니다."}
        </PageDescription>
      </PageHead>

      <RegisterForm id={formId} onSubmit={handleSubmit}>
        <Field>
          <FieldLabel htmlFor={`${id}-name`}>
            이름<Required>*</Required>
          </FieldLabel>
          <input
            ref={nameInputRef}
            id={`${id}-name`}
            required
            aria-invalid={nameError ? true : undefined}
            aria-describedby={nameError ? `${id}-name-error` : undefined}
            placeholder={teacher ? undefined : "홍길동"}
            maxLength={TEACHER_NAME_MAX_LENGTH}
            disabled={submitting}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setNameError("");
            }}
          />
          {nameError && (
            <ErrorText id={`${id}-name-error`} role="alert">
              {nameError}
            </ErrorText>
          )}
        </Field>

        <Field>
          <FieldLabel htmlFor={`${id}-subject`}>
            담당 과목<Required>*</Required>
          </FieldLabel>
          <SelectBox>
            <Select
              id={`${id}-subject`}
              aria-describedby={`${id}-subject-note`}
              required
              disabled={submitting}
              value={subject}
              data-empty={subject === "" ? "" : undefined}
              onChange={(event) =>
                setSubject(event.target.value as TeacherSubject | "")
              }
            >
              <option value="">과목을 선택하세요</option>
              {TEACHER_SUBJECTS.map((option) => (
                <option key={option} value={option}>
                  {TEACHER_SUBJECT_LABELS[option]}
                </option>
              ))}
            </Select>
          </SelectBox>
          <SelectionNote id={`${id}-subject-note`}>
            {TEACHER_SUBJECT_NOTE}
          </SelectionNote>
        </Field>

        <Field>
          <FieldLabel htmlFor={`${id}-office`}>
            교무실<Required>*</Required>
          </FieldLabel>
          <input
            ref={officeInputRef}
            id={`${id}-office`}
            aria-describedby={
              officeError
                ? `${id}-office-note ${id}-office-error`
                : `${id}-office-note`
            }
            aria-invalid={officeError ? true : undefined}
            required
            placeholder={teacher ? undefined : "3층 교무실"}
            maxLength={TEACHER_OFFICE_MAX_LENGTH}
            disabled={submitting}
            value={office}
            onChange={(event) => {
              setOffice(event.target.value);
              setOfficeError("");
            }}
          />
          <SelectionNote id={`${id}-office-note`}>
            교직원 검색에서 교무실로도 찾을 수 있습니다.
          </SelectionNote>
          {officeError && (
            <ErrorText id={`${id}-office-error`} role="alert">
              {officeError}
            </ErrorText>
          )}
        </Field>

        <Field>
          <FieldLabel htmlFor={`${id}-position`}>
            직책<Required>*</Required>
          </FieldLabel>
          <SelectBox>
            <Select
              id={`${id}-position`}
              aria-describedby={`${id}-position-note`}
              required
              disabled={submitting}
              value={position}
              data-empty={position === "" ? "" : undefined}
              onChange={(event) =>
                setPosition(event.target.value as TeacherPosition | "")
              }
            >
              <option value="">직책을 선택하세요</option>
              {TEACHER_POSITIONS.map((option) => (
                <option key={option} value={option}>
                  {TEACHER_POSITION_LABELS[option]}
                </option>
              ))}
            </Select>
          </SelectBox>
          <SelectionNote id={`${id}-position-note`}>
            {TEACHER_POSITION_NOTE}
          </SelectionNote>
        </Field>

        <CheckboxGroup>
          <CheckboxLabel>
            <Checkbox
              type="checkbox"
              disabled={submitting}
              checked={isLeader}
              onChange={(event) => setIsLeader(event.target.checked)}
            />
            부장
          </CheckboxLabel>
          <CheckboxLabel>
            <Checkbox
              type="checkbox"
              disabled={submitting}
              checked={isHomeroom}
              onChange={(event) => handleHomeroomChange(event.target.checked)}
            />
            담임을 맡습니다
          </CheckboxLabel>
        </CheckboxGroup>

        <TwoFields>
          <Field>
            <FieldLabel htmlFor={`${id}-grade`}>담당 학년</FieldLabel>
            {/* 담임이면 학년 · 반을 둘 다 골라야 저장됨 */}
            <SelectBox>
              <Select
                id={`${id}-grade`}
                required={isHomeroom}
                disabled={!isHomeroom || submitting}
                value={grade}
                data-empty={grade === "" ? "" : undefined}
                onChange={(event) => setGrade(event.target.value)}
              >
                <option value="">선택</option>
                {TEACHER_GRADES.map((option) => (
                  <option key={option} value={option}>
                    {option}학년
                  </option>
                ))}
              </Select>
            </SelectBox>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-class`}>담당 반</FieldLabel>
            <SelectBox>
              <Select
                id={`${id}-class`}
                required={isHomeroom}
                disabled={!isHomeroom || submitting}
                value={classNumber}
                data-empty={classNumber === "" ? "" : undefined}
                onChange={(event) => setClassNumber(event.target.value)}
              >
                <option value="">선택</option>
                {classNumbers.map((option) => (
                  <option key={option} value={option}>
                    {option}반
                  </option>
                ))}
              </Select>
            </SelectBox>
          </Field>
        </TwoFields>
        <Note>담임 체크를 끄면 두 칸이 빈 값으로 저장됩니다.</Note>

        <Field>
          <FieldLabel htmlFor={`${id}-club`}>담당 동아리</FieldLabel>
          <ClubRow>
            {/* 담당 동아리는 동아리 관리에서만 바꿀 수 있어 이름만 보여 줌 */}
            <ReadonlyInput
              id={`${id}-club`}
              readOnly
              value={teacher?.club?.name ?? "담당 동아리 없음"}
            />
            <SmallLink href="/club">동아리에서 관리</SmallLink>
          </ClubRow>
          <Note>
            읽기 전용입니다. 동아리 관리에서 담당 선생님으로 지정하면 여기에
            나타납니다.
          </Note>
        </Field>

        {teacher && !isChanged && !submitting && (
          <Note id={`${id}-unchanged`}>바꾼 내용이 없어 저장할 수 없습니다.</Note>
        )}
      </RegisterForm>

      {error && <FormError role="alert">{error}</FormError>}
      {saved && <FormSuccess role="status">{saved}</FormSuccess>}

      {teacher ? (
        <EditBottomActions>
          <DeleteButton
            type="button"
            disabled={submitting}
            onClick={() => setIsDeleteOpen(true)}
          >
            삭제
          </DeleteButton>
          <EditActionGroup>{saveActions}</EditActionGroup>
        </EditBottomActions>
      ) : (
        <BottomActions>{saveActions}</BottomActions>
      )}

      {teacher && isDeleteOpen && (
        <DeleteTeacherModal
          teacher={teacher}
          onClose={() => setIsDeleteOpen(false)}
          onDeleted={goToList}
        />
      )}
      {leaveModal}
    </RegisterPage>
  );
}
