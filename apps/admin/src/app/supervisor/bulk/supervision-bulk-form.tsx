"use client";

import { useCallback } from "react";
import {
  BulkPaste,
  toDateCell,
  type BulkCellError,
} from "@/components/bulk-paste";
import {
  createSupervisionsBulk,
  type StudySupervisorRequest,
} from "@/lib/study-supervisors-api";
import { RetryButton } from "../../student/new/page-style";
import {
  FLOORS,
  isValidDate,
  type SupervisionTeacher,
} from "../../supervisor-content";
import { useTeacherChoices } from "../use-teacher-choices";

// 셀 안 줄바꿈 · 연속 공백은 한 칸으로 맞춰 견줌
const collapse = (value: string) => value.replace(/\s+/g, " ").trim();

// 교무실까지 같은 동명이인은 이름으로 구분할 수 없어 등록 화면에서 직접 고르게 함
const cannotTell = (value: string) =>
  `${value} 교직원이 여러 명이라 구분할 수 없습니다. 이 날짜는 자습감독 등록 화면에서 직접 골라 주세요.`;

// 칸에 적은 교직원. 선택지 이름 "김철수 (3층 교무실)"이 같으면 그 사람, 아니면 이름으로 찾음.
// 동명이인이면 누군지 몰라 오류로 둠
function findTeacher(teachers: SupervisionTeacher[], cell: string) {
  const value = collapse(cell);
  const byLabel = teachers.filter(
    (teacher) => teacher.label !== undefined && collapse(teacher.label) === value,
  );
  if (byLabel.length === 1) return { teacher: byLabel[0] };
  if (byLabel.length > 1) return { message: cannotTell(value) };
  const byName = teachers.filter((teacher) => collapse(teacher.name) === value);
  if (byName.length === 1) return { teacher: byName[0] };
  if (byName.length === 0) {
    return { message: `${value}: 교직원 목록에 없는 이름입니다.` };
  }
  const labels = new Set(byName.map((teacher) => teacher.label));
  return {
    message:
      labels.size < byName.length
        ? cannotTell(value)
        : `${value} 교직원이 여러 명입니다. ${byName[0].label ?? value}처럼 교무실까지 적어 주세요.`,
  };
}

function parseSupervisionRow(
  teachers: SupervisionTeacher[],
  cells: string[],
) {
  const date = toDateCell(cells[0] ?? "");
  const errors: BulkCellError[] = [];
  if (!date) errors.push({ column: 0, message: "날짜를 입력하세요." });
  else if (!isValidDate(date)) {
    errors.push({
      column: 0,
      message: "날짜는 2026-09-01 형식의 달력에 있는 날짜로 적어 주세요.",
    });
  }
  const supervisors: StudySupervisorRequest["supervisors"] = [];
  FLOORS.forEach((floor, index) => {
    const column = index + 1;
    const value = cells[column] ?? "";
    // 비운 층은 미배정
    if (!value) return;
    const found = findTeacher(teachers, value);
    if (found.teacher) {
      supervisors.push({ floor, teacherId: found.teacher.id });
    } else {
      errors.push({ column, message: found.message });
    }
  });
  // 등록 폼과 같은 규칙. 서버가 배정을 한 층 이상 요구함
  if (supervisors.length === 0 && errors.every((error) => error.column === 0)) {
    errors.push({
      column: null,
      message: "한 층 이상 감독 교직원을 적어 주세요.",
    });
  }
  if (errors.length > 0) return { item: null, errors };
  return { item: { date, supervisors }, errors };
}

// 확인 결과를 다시 계산하지 않도록 렌더마다 새로 만들지 않음
const COLUMNS = ["날짜", ...FLOORS.map((floor) => `${floor}층`)];
const HEADER_LABELS = ["날짜", "일자"];
const DUPLICATE = {
  column: 0,
  key: toDateCell,
  message: (line: number) => `미리보기 ${line}번 줄과 날짜가 같습니다.`,
};

export function SupervisionBulkForm() {
  const { teachers, error, retry } = useTeacherChoices();
  // 교직원 목록이 바뀔 때만 다시 확인함
  const parseRow = useCallback(
    (cells: string[]) => parseSupervisionRow(teachers ?? [], cells),
    [teachers],
  );

  return (
    <BulkPaste
      title="자습감독 일괄 등록"
      description="엑셀에서 날짜별 층별 감독 교직원을 복사해 붙여 넣으면 한 번에 배정합니다."
      listPath="/supervisor"
      unit="건"
      columns={COLUMNS}
      headerLabels={HEADER_LABELS}
      notes="교직원은 이름으로 적습니다. 같은 이름이 여러 명이면 김철수 (3층 교무실)처럼 교무실까지 적습니다. 비운 층은 미배정입니다."
      placeholder={"2026-09-14\t홍길동\t김영희\t박철수\n2026-09-15\t이민수\t\t최지은"}
      status={
        teachers === null &&
        (error ? (
          <>
            {error}{" "}
            <RetryButton type="button" onClick={retry}>
              다시 시도
            </RetryButton>
          </>
        ) : (
          "이름을 확인할 교직원 목록을 불러오는 중입니다."
        ))
      }
      parseRow={parseRow}
      duplicate={DUPLICATE}
      submit={createSupervisionsBulk}
      failMessage="자습감독 배정을 등록하지 못했습니다."
    />
  );
}
