"use client";

import { BulkPaste, type BulkCellError } from "@/components/bulk-paste";
import {
  TEACHER_POSITIONS,
  TEACHER_SUBJECTS,
  createTeachersBulk,
  type TeacherRequest,
} from "@/lib/teachers-api";
import {
  TEACHER_CLASS_NUMBERS,
  TEACHER_GRADES,
  TEACHER_POSITION_LABELS,
  TEACHER_POSITION_NOTE,
  TEACHER_SUBJECT_LABELS,
  TEACHER_SUBJECT_NOTE,
  validateTeacherValues,
} from "../teacher-content";

// 과목 · 부서는 화면 이름(수학 · 교무부)이나 enum 이름(MATH) 둘 다 받음
const findSubject = (value: string) =>
  TEACHER_SUBJECTS.find(
    (subject) =>
      TEACHER_SUBJECT_LABELS[subject] === value ||
      subject === value.toUpperCase(),
  );
const findPosition = (value: string) =>
  TEACHER_POSITIONS.find(
    (position) =>
      TEACHER_POSITION_LABELS[position] === value ||
      position === value.toUpperCase(),
  );

// 부장 칸. 비우거나 X면 아님
const YES = ["O", "○", "예", "Y", "YES", "부장", "TRUE", "1"];
const NO = ["", "X", "×", "아니오", "아니요", "N", "NO", "FALSE", "0"];

function parseTeacherRow(cells: string[]) {
  const [nameCell = "", subjectCell = "", officeCell = "", positionCell = ""] =
    cells;
  // 셀 안 줄바꿈이 들어가지 않게 공백을 한 칸으로 맞춤
  const name = nameCell.replace(/\s+/g, " ");
  const office = officeCell.replace(/\s+/g, " ");
  const homeroomCell = cells[4] ?? "";
  const managerCell = (cells[5] ?? "").toUpperCase();
  const errors: BulkCellError[] = [];

  // 등록 폼과 같은 검사
  const invalid = validateTeacherValues({ name, office });
  if (invalid.name) errors.push({ column: 0, message: invalid.name });
  const subject = findSubject(subjectCell);
  if (!subject) {
    errors.push({
      column: 1,
      message: `과목은 ${TEACHER_SUBJECT_NOTE} 중 하나로 적어 주세요.`,
    });
  }
  if (invalid.office) errors.push({ column: 2, message: invalid.office });
  const position = findPosition(positionCell);
  if (!position) {
    errors.push({
      column: 3,
      message: `부서는 ${TEACHER_POSITION_NOTE} 중 하나로 적어 주세요.`,
    });
  }
  // 1학년 2반 · 1-2 · 12 모두 받음. 비우면 담임 아님.
  // 학년 · 반을 적었으면 2반 1학년처럼 거꾸로 읽지 않도록 학년이 먼저 와야 함
  const homeroom = /[학반]/.test(homeroomCell)
    ? homeroomCell.match(/^(\d)\s*학년\s*(\d)\s*반$/)
    : homeroomCell.match(/^(\d)\D*?(\d)\D*$/);
  const grade = homeroom ? Number(homeroom[1]) : null;
  const classNum = homeroom ? Number(homeroom[2]) : null;
  if (homeroomCell && !homeroom) {
    errors.push({
      column: 4,
      message: "담임 학급은 1학년 2반처럼 적어 주세요. 담임이 아니면 비워 둡니다.",
    });
  } else if (
    grade !== null &&
    classNum !== null &&
    (!TEACHER_GRADES.includes(grade) ||
      !TEACHER_CLASS_NUMBERS.includes(classNum))
  ) {
    errors.push({
      column: 4,
      message: `담임 학급은 ${TEACHER_GRADES[0]}~${TEACHER_GRADES.at(-1)}학년 ${TEACHER_CLASS_NUMBERS[0]}~${TEACHER_CLASS_NUMBERS.at(-1)}반만 고를 수 있습니다.`,
    });
  }
  const isManager = YES.includes(managerCell);
  if (!isManager && !NO.includes(managerCell)) {
    errors.push({
      column: 5,
      message: "부장이면 O, 아니면 비워 두세요.",
    });
  }

  if (errors.length > 0 || !subject || !position) return { item: null, errors };
  const item: TeacherRequest = {
    name,
    grade,
    classNum,
    subject,
    office,
    position,
    isManager,
  };
  return { item, errors };
}

// 확인 결과를 다시 계산하지 않도록 렌더마다 새로 만들지 않음
const COLUMNS = ["이름", "과목", "교무실", "부서", "담임 학급", "부장"];
const HEADER_LABELS = ["이름", "성명"];

export function TeacherBulkForm() {
  return (
    <BulkPaste
      title="교직원 일괄 등록"
      description="엑셀에서 여러 줄을 복사해 붙여 넣으면 한 번에 등록합니다."
      listPath="/teacher"
      unit="명"
      columns={COLUMNS}
      headerLabels={HEADER_LABELS}
      notes={`과목은 ${TEACHER_SUBJECT_NOTE}, 부서는 ${TEACHER_POSITION_NOTE} 중 하나입니다. 담임 학급은 1학년 2반처럼 적고, 담임이 아니면 비워 둡니다. 부장이면 O를 적습니다.`}
      placeholder={"홍길동\t수학\t3층 교무실\t교무부\t1학년 2반\tO\n김영희\t영어\t2층 교무실\t마이스터부\t\t"}
      parseRow={parseTeacherRow}
      submit={createTeachersBulk}
      failMessage="교직원을 등록하지 못했습니다."
    />
  );
}
