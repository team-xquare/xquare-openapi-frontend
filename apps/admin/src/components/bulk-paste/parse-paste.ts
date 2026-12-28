// 엑셀에서 복사해 붙여 넣은 글을 줄 · 칸으로 나누는 도구와 일괄 등록 뒤 목록에 띄울 안내

// 서버 일괄 등록 API가 한 번에 받는 최대 개수
export const BULK_MAX_ITEMS = 500;

// 엑셀은 셀을 탭으로, 줄을 줄바꿈으로 잇고, 줄바꿈 · 탭 · "가 든 셀은 큰따옴표로 감싸
// 안의 "를 ""로 바꿔 복사함. 그 규칙대로 되돌려 줄마다 셀 배열을 돌려줌.
// 셀 앞뒤 공백은 빼고, 모든 셀이 빈 줄은 버림
export function splitPastedRows(text: string): string[][] {
  const source = text.replace(/\r\n?/g, "\n");
  // 닫히지 않은 따옴표가 있으면 남은 글을 한 셀로 삼키지 않도록 따옴표를 글자로 보고 다시 나눔
  return splitRows(source, true) ?? splitRows(source, false) ?? [];
}

// quotes가 false면 따옴표를 글자로 봄. 따옴표가 끝까지 닫히지 않으면 null
function splitRows(source: string, quotes: boolean): string[][] | null {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  // 지금 셀이 큰따옴표로 시작했는지 볼 수 있도록 셀 첫 글자인지 기억함
  let cellStart = true;

  const endCell = () => {
    row.push(cell.trim());
    cell = "";
    cellStart = true;
  };
  const endRow = () => {
    endCell();
    if (row.some((value) => value !== "")) rows.push(row);
    row = [];
  };

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    const next = source[index + 1];
    if (quoted) {
      if (char === '"' && next === '"') {
        cell += '"';
        index += 1;
      } else if (
        char === '"' &&
        (next === "\t" || next === "\n" || next === undefined)
      ) {
        // 셀 끝(탭 · 줄바꿈 · 글 끝) 바로 앞의 따옴표만 닫는 따옴표로 봄
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"' && cellStart && quotes) {
      quoted = true;
      cellStart = false;
    } else if (char === "\t") {
      endCell();
    } else if (char === "\n") {
      endRow();
    } else {
      cell += char;
      cellStart = false;
    }
  }
  if (quoted) return null;
  endRow();
  return rows;
}

// 날짜 칸. 2026.09.01 · 2026/9/1 · 2026년 9월 1일 · 20260901도 2026-09-01로 맞춤.
// 날짜 모양이 아니면 받은 그대로 돌려줘 검사에서 걸리게 함
export function toDateCell(value: string) {
  const parts = value.match(/^(\d{4})\D+(\d{1,2})\D+(\d{1,2})\D*$/);
  if (parts) {
    return `${parts[1]}-${parts[2].padStart(2, "0")}-${parts[3].padStart(2, "0")}`;
  }
  if (/^\d{8}$/.test(value)) {
    return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6)}`;
  }
  return value;
}

// 서버는 실패한 항목 순서(0부터)를 메시지에 items[3] 형식으로 붙임. 없으면 null
export function findFailedItem(message: string) {
  const match = message.match(/items\[(\d+)\]/);
  return match ? Number(match[1]) : null;
}

// 줄에 같이 보일 서버 문구. 줄 번호로 이미 보이는 items[3] 표시는 뺌
export function stripItemIndex(message: string) {
  return message
    // items[3] 뒤에 칸 이름(items[3].email)이 붙어 있으면 그것까지 뺌
    .replace(/[([]?\s*items\[\d+\](?:\.[\w.[\]]+)?\s*[)\]]?\s*[:：-]?/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// 일괄 등록이 끝나고 목록으로 돌아가며 남기는 안내. 목록 화면을 떠날 때 지움
const NOTICE_KEY = "xquare-openapi.admin.bulk-notice";

export function saveBulkNotice(listPath: string, message: string) {
  sessionStorage.setItem(NOTICE_KEY, JSON.stringify({ listPath, message }));
}

// 그 목록에 남긴 안내. 없으면 빈 문자열
export function readBulkNotice(listPath: string) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(NOTICE_KEY) ?? "null");
    return saved?.listPath === listPath && typeof saved.message === "string"
      ? (saved.message as string)
      : "";
  } catch {
    return "";
  }
}

export function clearBulkNotice(listPath: string) {
  if (readBulkNotice(listPath)) sessionStorage.removeItem(NOTICE_KEY);
}
