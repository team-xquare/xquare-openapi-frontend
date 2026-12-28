"use client";

import {
  BulkPaste,
  toDateCell,
  type BulkCellError,
} from "@/components/bulk-paste";
import { createStudentsBulk } from "@/lib/students-api";
import {
  toStudentRequest,
  validateStudentForm,
  type StudentFormField,
  type StudentFormValues,
} from "../student-content";

const FIELDS: StudentFormField[] = ["studentNumber", "name", "birthday", "email"];

// 등록 폼 검사는 첫 오류만 돌려주므로, 칸마다 나머지 칸을 맞는 값으로 채워 따로 검사해
// 한 줄의 오류를 모두 모음
const VALID_VALUES: StudentFormValues = {
  studentNumber: "1101",
  name: "학생",
  birthday: "2009-01-01",
  email: "student@dsm.hs.kr",
};

function parseStudentRow(cells: string[]) {
  const values: StudentFormValues = {
    studentNumber: cells[0] ?? "",
    // 셀 안 줄바꿈이 이름에 들어가지 않게 공백을 한 칸으로 맞춤
    name: (cells[1] ?? "").replace(/\s+/g, " "),
    // 붙여 넣은 칸이라 2009-7-2처럼 한 자리 월 · 일도 받음
    birthday: toDateCell(cells[2] ?? ""),
    email: cells[3] ?? "",
  };
  const errors: BulkCellError[] = FIELDS.flatMap((field, column) => {
    const invalid = validateStudentForm({
      ...VALID_VALUES,
      [field]: values[field],
    });
    return invalid ? [{ column, message: invalid.message }] : [];
  });
  return { item: errors.length > 0 ? null : toStudentRequest(values), errors };
}

// 확인 결과를 다시 계산하지 않도록 렌더마다 새로 만들지 않음
const COLUMNS = ["학번", "이름", "생일", "학교 이메일"];
const HEADER_LABELS = ["학번"];
const DUPLICATE = {
  column: 0,
  key: (cell: string) => cell,
  message: (line: number) => `미리보기 ${line}번 줄과 학번이 같습니다.`,
};

export function StudentBulkForm() {
  return (
    <BulkPaste
      title="학생 일괄 등록"
      description="엑셀에서 여러 줄을 복사해 붙여 넣으면 한 번에 등록합니다."
      listPath="/student"
      unit="명"
      columns={COLUMNS}
      headerLabels={HEADER_LABELS}
      notes="생일은 2009-07-28 · 2009.7.28 · 2009-7-2 모두 됩니다. 소속 동아리는 등록한 뒤 학생 수정 화면이나 동아리 관리에서 넣습니다."
      placeholder={"2101\t김민준\t2009-03-14\t2101kim@dsm.hs.kr\n2102\t이서연\t2009-07-02\t2102lee@dsm.hs.kr"}
      parseRow={parseStudentRow}
      duplicate={DUPLICATE}
      submit={createStudentsBulk}
      failMessage="학생을 등록하지 못했습니다."
    />
  );
}
