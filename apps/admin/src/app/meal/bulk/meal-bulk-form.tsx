"use client";

import {
  BulkPaste,
  toDateCell,
  type BulkCellError,
} from "@/components/bulk-paste";
import {
  MEAL_MENU_MAX_COUNT,
  MEAL_MENU_MAX_LENGTH,
  createMealsBulk,
  type MealRequest,
} from "@/lib/meals-api";
import { MEAL_TIMES, isMealDate } from "../../meal-content";

// 한 칸에 메뉴 여러 개. 등록 폼처럼 셀 안 줄바꿈(Alt+Enter)으로만 나눔.
// 닭강정(간장,양념)처럼 쉼표가 든 메뉴가 있어 쉼표로는 나누지 않음.
// 연속 공백 · 제어 문자는 서버가 받지 않아 등록 폼처럼 한 칸으로 바꿈
const toMenuItems = (cell: string) =>
  cell
    .split("\n")
    .map((item) => item.replace(/\s+/g, " ").trim())
    .filter(Boolean);

function parseMealRow(cells: string[]) {
  const date = toDateCell(cells[0] ?? "");
  const errors: BulkCellError[] = [];
  if (!date) errors.push({ column: 0, message: "날짜를 입력하세요." });
  else if (!isMealDate(date)) {
    errors.push({
      column: 0,
      message: "날짜는 2026-09-01 형식의 달력에 있는 날짜로 적어 주세요.",
    });
  }
  const menus = MEAL_TIMES.map(({ label }, index) => {
    const column = index + 1;
    const items = toMenuItems(cells[column] ?? "");
    // 등록 폼과 같은 문구
    items.forEach((item, itemIndex) => {
      if (item.length > MEAL_MENU_MAX_LENGTH) {
        errors.push({
          column,
          message: `${label} ${itemIndex + 1}번째 메뉴가 ${MEAL_MENU_MAX_LENGTH}자를 넘었습니다.`,
        });
      }
    });
    if (items.length > MEAL_MENU_MAX_COUNT) {
      errors.push({
        column,
        message: `${label} 메뉴는 ${MEAL_MENU_MAX_COUNT}개까지 저장할 수 있습니다. ${items.length - MEAL_MENU_MAX_COUNT}개를 지우세요.`,
      });
    }
    return items;
  });
  if (errors.length > 0) return { item: null, errors };
  const item: MealRequest = {
    date,
    breakfast: menus[0],
    lunch: menus[1],
    dinner: menus[2],
  };
  return { item, errors };
}

// 확인 결과를 다시 계산하지 않도록 렌더마다 새로 만들지 않음
const COLUMNS = ["날짜", ...MEAL_TIMES.map(({ label }) => label)];
const HEADER_LABELS = ["날짜", "일자"];
const DUPLICATE = {
  column: 0,
  key: toDateCell,
  message: (line: number) => `미리보기 ${line}번 줄과 날짜가 같습니다.`,
};

export function MealBulkForm() {
  return (
    <BulkPaste
      title="급식 일괄 등록"
      description="엑셀에서 날짜별 급식을 복사해 붙여 넣으면 한 번에 등록합니다."
      listPath="/meal"
      unit="건"
      columns={COLUMNS}
      headerLabels={HEADER_LABELS}
      notes={`한 칸에 메뉴가 여러 개면 엑셀 셀 안에서 줄을 바꿔(Alt+Enter) 나눕니다. 끼니마다 ${MEAL_MENU_MAX_COUNT}개, 메뉴 하나는 ${MEAL_MENU_MAX_LENGTH}자까지입니다. 세 끼를 모두 비우면 급식 없음으로 등록합니다.`}
      placeholder={"2026-09-01\t볶음밥\t백미밥\t카레라이스\n2026-09-02\t토스트\t비빔밥\t"}
      parseRow={parseMealRow}
      duplicate={DUPLICATE}
      submit={createMealsBulk}
      failMessage="급식을 등록하지 못했습니다."
    />
  );
}
