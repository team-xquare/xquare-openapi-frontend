import {
  STUDENT_EMAIL_PATTERN,
  STUDENT_NAME_MAX_LENGTH,
  type StudentRequest,
  type StudentResponse,
} from "@/lib/students-api";

// 입력 칸 pattern 속성용. pattern은 값 전체를 맞춰 보므로 ^ · $를 뺌
export const STUDENT_EMAIL_INPUT_PATTERN = STUDENT_EMAIL_PATTERN.source.slice(
  1,
  -1,
);

// 학번 4자리를 학년 · 반 · 번호로 나눔 (2315 → 2학년 3반 15번). 4자리가 아니면 null
export function parseStudentNumber(value: string) {
  if (!/^\d{4}$/.test(value)) return null;
  return {
    grade: Number(value[0]),
    classNumber: Number(value[1]),
    number: Number(value.slice(2)),
  };
}

export type StudentFormValues = {
  studentNumber: string;
  name: string;
  birthday: string;
  email: string;
};

export type StudentFormField = keyof StudentFormValues;

// 생일 칸 입력값. 2009.07.28 · 2009/7/2 · 2009년 7월 28일 · 20090728을 붙여 넣어도
// 2009-07-28로 맞춤. 하이픈이 아닌 구분자는 칸에 쳐 넣을 수 없어 붙여 넣은 값이라
// 다 쓴 날짜로 봄. 하이픈으로 쓰는 중에는 일이 한 자리면 아직 입력 중일 수 있어
// 일이 두 자리이거나 구분자로 끝날 때만 맞춤
export function toBirthdayInput(value: string) {
  const parts = value.trim().match(/^(\d{4})\D+(\d{1,2})\D+(\d{1,2})(\D*)$/);
  const pasted = /[^\d-]/.test(value.trim());
  if (parts && (pasted || parts[3].length === 2 || parts[4])) {
    return `${parts[1]}-${parts[2].padStart(2, "0")}-${parts[3].padStart(2, "0")}`;
  }
  if (/^\d{8}$/.test(value.trim())) {
    const digits = value.trim();
    return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6)}`;
  }
  return value.replace(/[^\d-]/g, "").slice(0, 10);
}

// 2009-02-31처럼 달력에 없는 날짜는 false
function isRealDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

// 서버 검증에 걸릴 값을 위에서부터 찾아 첫 칸과 이유를 돌려줌. 모두 맞으면 null
export function validateStudentForm(
  values: StudentFormValues,
): { field: StudentFormField; message: string } | null {
  const name = values.name.trim();
  if (!/^[1-3]\d{3}$/.test(values.studentNumber)) {
    return {
      field: "studentNumber",
      message: "학번은 1000 ~ 3999 범위의 4자리로 입력해 주세요.",
    };
  }
  if (!name) {
    return { field: "name", message: "이름을 입력해 주세요." };
  }
  if (name.length > STUDENT_NAME_MAX_LENGTH) {
    return {
      field: "name",
      message: `이름은 ${STUDENT_NAME_MAX_LENGTH}자 이하로 입력해 주세요.`,
    };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.birthday)) {
    return {
      field: "birthday",
      message: "생일은 2009-07-28 형식으로 입력해 주세요.",
    };
  }
  if (!isRealDate(values.birthday)) {
    return {
      field: "birthday",
      message: "달력에 없는 날짜입니다. 생일을 다시 확인해 주세요.",
    };
  }
  if (!STUDENT_EMAIL_PATTERN.test(values.email.trim())) {
    return {
      field: "email",
      message: "@dsm.hs.kr 형식의 학교 이메일을 입력해 주세요.",
    };
  }
  return null;
}

// 입력값을 등록 · 수정 본문으로 바꿈. 서버 검증에 걸릴 값이면 null
export function toStudentRequest(
  values: StudentFormValues,
): StudentRequest | null {
  if (validateStudentForm(values)) return null;
  return {
    // 학년 · 반 · 번호는 서버가 학번으로 나눔
    studentNumber: Number(values.studentNumber),
    name: values.name.trim(),
    birthDate: values.birthday,
    email: values.email.trim(),
  };
}

// 학생 응답에는 팀장 여부 · 구성원 수가 없어 소속 동아리만 알림
export function getStudentDeleteRelations(
  student: Pick<StudentResponse, "club">,
) {
  if (!student.club) return [];
  return [
    {
      title: `소속 동아리 ${student.club.name}`,
      description: "학생이 동아리 구성원 목록에서 제외됩니다",
    },
  ];
}
