"use client";

import {
  useDeferredValue,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { ApiError } from "@xquare/api";
import { errorMessage, isAbortError } from "@/lib/api-error";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import { FormError } from "../request-status/request-status-style";
import { TableScroll } from "../table-scroll/table-scroll-style";
import { VisuallyHidden } from "../../app/notice/page-style";
import { Tag } from "../tag";
import {
  CancelLink,
  PageDescription,
  PageHead,
  PageTitle,
  RegisterPage,
  SaveButton,
} from "../../app/student/new/page-style";
import {
  BulkNoticeText,
  ColumnName,
  EmptyValue,
  Hint,
  MoreRows,
  PasteArea,
  PreviewTable,
  RowErrors,
  Section,
  Step,
  StepNumber,
  SubmitActions,
  Summary,
  SummaryText,
} from "./bulk-paste-style";
import {
  BULK_MAX_ITEMS,
  clearBulkNotice,
  findFailedItem,
  readBulkNotice,
  saveBulkNotice,
  splitPastedRows,
  stripItemIndex,
} from "./parse-paste";

// 한 줄의 오류. column은 틀린 칸의 순서(0부터)이고, 줄 전체 문제면 null
export interface BulkCellError {
  column: number | null;
  message: string;
}

// 한 줄을 읽은 결과. 오류가 하나라도 있으면 item은 null
export interface BulkRowResult<T> {
  item: T | null;
  errors: BulkCellError[];
}

// 등록하는 방법. submit은 서버 일괄 등록 API로 한 번에 보내고(전부 되거나 전부 안 됨),
// submitEach는 일괄 API가 없어 한 항목씩 차례로 보냄. 실패하면 거기서 멈추고
// 이미 등록한 줄은 붙여 넣은 칸에서 빼서 다시 등록해도 겹치지 않게 함
type BulkSubmit<T> =
  | {
      submit: (items: T[], signal: AbortSignal) => Promise<unknown>;
      submitEach?: never;
      onStopped?: never;
    }
  | {
      submitEach: (item: T, signal: AbortSignal) => Promise<unknown>;
      // 중간에 멈췄을 때 불림. 그사이 등록된 것을 반영하려고 확인용 목록을 다시 불러올 때 씀
      onStopped?: () => void;
      submit?: never;
    };

// 다시 붙여 넣은 칸에 쓸 수 있도록 줄을 엑셀이 복사하는 모양(탭 · 줄바꿈 · 큰따옴표)으로 되돌림
const joinCells = (cells: string[]) =>
  cells
    .map((cell) =>
      /[\t\n"]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell,
    )
    .join("\t");

// 첫 칸이 제목으로 쓰는 말이면 제목 줄로 봄
const isHeaderRow = (cells: string[], headerLabels: string[]) =>
  headerLabels.includes((cells[0] ?? "").replace(/\s/g, ""));

/**
 * 엑셀에서 복사한 여러 줄을 붙여 넣어 한 번에 등록하는 화면.
 * 붙여 넣으면 바로 아래 표로 줄마다 확인하고, 오류가 하나라도 있으면 등록 버튼을 막음.
 * 서버도 한 항목이라도 틀리면 아무것도 넣지 않고 그 항목 순서(items[3])를 알려 주므로 그 줄에 표시함.
 * 일괄 API가 없는 목록(submitEach)은 한 항목씩 보내다 실패한 줄에서 멈춤
 */
export function BulkPaste<T>({
  title,
  description,
  listPath,
  unit,
  columns,
  headerLabels,
  notes,
  placeholder,
  status,
  parseRow,
  duplicate,
  checkRows,
  submit,
  submitEach,
  onStopped,
  failMessage,
}: {
  title: string;
  description: string;
  // 등록 뒤 돌아갈 목록 주소
  listPath: string;
  // 버튼 · 안내에 붙는 단위 (5명 등록 · 5건 등록 · 5개 등록)
  unit: "명" | "건" | "개";
  // 붙여 넣을 칸 순서
  columns: string[];
  // 첫 줄의 첫 칸이 이 중 하나면 제목 줄로 보고 건너뜀
  headerLabels: string[];
  // 칸 순서 아래에 붙는 칸별 안내
  notes?: ReactNode;
  placeholder: string;
  // 줄을 확인하는 데 필요한 자료를 불러오는 중이거나 못 불러왔을 때의 문구. 있으면 등록을 막음
  status?: ReactNode;
  parseRow: (cells: string[]) => BulkRowResult<T>;
  // 붙여 넣은 줄끼리 겹치면 안 되는 값(학번 · 날짜). 서버가 409로 막으므로 미리 알림
  // 다른 오류가 있는 줄도 견주도록 칸 글자를 맞춘 값(key)으로 견줌
  duplicate?: {
    column: number;
    key: (cell: string) => string;
    message: (line: number) => string;
  };
  // 여러 칸 · 여러 값을 줄끼리 견주는 검사. 붙여 넣은 줄(제목 줄 뺌)마다 덧붙일 오류를 돌려줌
  checkRows?: (rows: string[][]) => BulkCellError[][];
  failMessage: string;
} & BulkSubmit<T>) {
  const id = useId();
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  // 한 항목씩 등록하는 중에 끝낸 항목 수. 그 줄까지 `등록함`, 다음 줄은 `등록 중`으로 보임
  const [doneCount, setDoneCount] = useState<number | null>(null);
  // 서버가 알려 준 실패한 줄(0부터)과 이유. 붙여 넣은 글을 고치면 지움
  const [serverError, setServerError] = useState<{
    index: number;
    message: string;
  } | null>(null);
  // 진행 중인 등록 요청. 화면을 떠나면 취소함
  const requestRef = useRef<AbortController | null>(null);
  const { leaveModal, leave } = useLeaveGuard({ text }, listPath);

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 다시 들어오면 빈 화면으로 보이도록 숨겨질 때 초기화
  useLayoutEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
      setText("");
      setSubmitting(false);
      setError("");
      setDoneCount(null);
      setServerError(null);
    };
  }, []);

  // 붙여 넣은 글이 길면 확인에 시간이 걸려 입력이 밀리지 않도록 늦춘 값으로 확인함
  const deferredText = useDeferredValue(text);
  const checked = useMemo(() => {
    const pasted = splitPastedRows(deferredText);
    const hasHeader = pasted.length > 0 && isHeaderRow(pasted[0], headerLabels);
    const rows = hasHeader ? pasted.slice(1) : pasted;
    const extraErrors = checkRows?.(rows);
    // 앞에서 본 겹치면 안 되는 값과 그 줄 번호
    const seen = new Map<string, number>();
    const checked = rows.map((cells, index) => {
      const result = parseRow(cells);
      const errors = [...result.errors, ...(extraErrors?.[index] ?? [])];
      if (cells.slice(columns.length).some((cell) => cell !== "")) {
        errors.push({
          column: null,
          message: `칸이 ${columns.length}개보다 많습니다. 칸 순서를 확인해 주세요.`,
        });
      }
      const key = duplicate?.key(cells[duplicate.column] ?? "");
      if (duplicate && key) {
        const first = seen.get(key);
        if (first === undefined) seen.set(key, index + 1);
        else {
          errors.push({
            column: duplicate.column,
            message: duplicate.message(first),
          });
        }
      }
      return { cells, item: result.item, errors };
    });
    return { header: hasHeader ? pasted[0] : null, rows: checked };
  }, [deferredText, headerLabels, columns, parseRow, duplicate, checkRows]);
  // 서버가 알려 준 실패한 줄은 확인 결과 위에 덧붙임
  const results = checked.rows.map((row, index) => {
    const errors =
      serverError?.index === index
        ? [...row.errors, { column: null, message: serverError.message }]
        : row.errors;
    return { ...row, item: errors.length > 0 ? null : row.item, errors };
  });
  const rows = results;
  const invalidCount = results.filter((row) => row.errors.length > 0).length;
  const isOverLimit = rows.length > BULK_MAX_ITEMS;
  // 늦춘 확인이 지금 글을 따라잡기 전에는 등록하지 않음
  const canSubmit =
    deferredText === text &&
    rows.length > 0 &&
    invalidCount === 0 &&
    !isOverLimit &&
    !status &&
    !submitting;
  const rowId = (index: number) => `${id}-row-${index}`;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    const items = results.flatMap((row) => (row.item ? [row.item] : []));
    const request = new AbortController();
    requestRef.current = request;
    setSubmitting(true);
    setError("");
    // 한 항목씩 등록할 때 끝낸 항목 수
    let done = 0;
    try {
      if (submitEach) {
        setDoneCount(0);
        for (const item of items) {
          await submitEach(item, request.signal);
          if (request.signal.aborted) return;
          done += 1;
          setDoneCount(done);
        }
      } else if (submit) {
        await submit(items, request.signal);
      }
      if (request.signal.aborted) return;
      saveBulkNotice(listPath, `${items.length}${unit} 등록했습니다.`);
      // 목록으로 가는 동안 한 번 더 누르지 않도록 잠금을 풀지 않음
      requestRef.current = null;
      leave(listPath);
    } catch (submitError) {
      if (isAbortError(submitError) || request.signal.aborted) return;
      const message = errorMessage(submitError, failMessage);
      const index =
        submitError instanceof ApiError ? findFailedItem(message) : null;
      if (submitEach) {
        // 서버가 답해서 막은 것이 확실한 경우. 연결이 끊기면(status 0) 서버에는 등록됐을 수 있음
        const rejected =
          submitError instanceof ApiError && submitError.status !== 0;
        // 등록한 줄을 붙여 넣은 칸에서 빼면 멈춘 줄이 맨 위(1번 줄)가 됨
        const stopped = results[done];
        const rest = results.slice(done).map((row) => row.cells);
        // 제목 줄 없이 붙여 넣었는데 멈춘 줄의 첫 칸이 제목 같은 말("이름" 동아리 등)이면
        // 맨 위로 올라와 제목으로 건너뛰지 않도록 진짜 제목 줄을 넣음
        const header =
          checked.header ??
          (rest.length > 0 && isHeaderRow(rest[0], headerLabels)
            ? [headerLabels[0], ...columns.slice(1)]
            : null);
        const remaining = header ? [header, ...rest] : rest;
        flushSync(() => {
          if (done > 0) setText(remaining.map(joinCells).join("\n"));
          // 서버가 막은 줄만 표시해 고치기 전에는 다시 보내지 않음. 연결이 끊긴 것 등은 바로 다시 시도할 수 있게 둠
          setServerError(rejected ? { index: 0, message } : null);
          // 첫 칸(이름 등)으로 어느 줄인지 알림
          const label = stopped?.cells[0] ? `(${stopped.cells[0]})` : "";
          const unsure = rejected
            ? ""
            : " 응답을 받지 못해 이 줄이 이미 등록됐을 수 있으니 목록을 확인한 뒤 다시 등록해 주세요.";
          setError(
            (done > 0
              ? `${done}${unit} 등록했습니다. 다음 줄${label}에서 멈췄습니다: ${message} 등록한 ${done}줄은 위 칸에서 뺐으니 고쳐서 다시 등록하면 남은 ${results.length - done}줄만 등록합니다.`
              : `${rejected ? "아무것도 등록하지 않았습니다. " : ""}1번 줄${label}에서 멈췄습니다: ${message}`) +
              unsure,
          );
        });
        onStopped?.();
        document.getElementById(rowId(0))?.scrollIntoView({ block: "center" });
      } else if (index !== null && index < rows.length) {
        const reason = stripItemIndex(message);
        flushSync(() => {
          setServerError({ index, message: reason });
          setError(
            `미리보기 ${index + 1}번 줄 때문에 아무것도 등록하지 않았습니다. ${reason}`,
          );
        });
        document
          .getElementById(rowId(index))
          ?.scrollIntoView({ block: "center" });
      } else {
        setError(message);
      }
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setSubmitting(false);
        setDoneCount(null);
      }
    }
  };

  // 한 항목씩 등록하는 중인 줄의 표시
  const progressTag = (index: number) => {
    if (doneCount === null) return null;
    if (index < doneCount) return <Tag $tone="approved">등록함</Tag>;
    if (index === doneCount) return <Tag $tone="pending">등록 중</Tag>;
    return <Tag $tone="public">대기</Tag>;
  };

  return (
    <RegisterPage>
      <PageHead>
        <PageTitle>{title}</PageTitle>
        <PageDescription>
          {description} 한 번에 {BULK_MAX_ITEMS}
          {unit}까지 등록할 수 있습니다.
        </PageDescription>
      </PageHead>

      <Step id={`${id}-paste`}>
        <StepNumber aria-hidden="true">1</StepNumber>
        엑셀에서 복사해 붙여 넣기
      </Step>
      <Hint id={`${id}-hint`}>
        칸 순서:{" "}
        {columns.map((column) => (
          <ColumnName key={column}>{column}</ColumnName>
        ))}
        · 첫 줄이 제목이면 건너뜁니다.
        {notes && (
          <>
            <br />
            {notes}
          </>
        )}
      </Hint>
      <PasteArea
        aria-labelledby={`${id}-paste`}
        aria-describedby={`${id}-hint`}
        placeholder={placeholder}
        spellCheck={false}
        value={text}
        // 등록 중에는 고치지 못하게 하되, 포커스 · 스크롤은 남김
        readOnly={submitting}
        onChange={(event) => {
          setText(event.target.value);
          setServerError(null);
          setError("");
        }}
      />

      <Section aria-labelledby={`${id}-preview`}>
        <Step id={`${id}-preview`}>
          <StepNumber aria-hidden="true">2</StepNumber>
          확인하고 등록
        </Step>
        {status ? (
          <Hint role="status">{status}</Hint>
        ) : rows.length === 0 ? (
          <Hint>붙여 넣으면 여기에서 줄마다 확인합니다.</Hint>
        ) : (
          <TableScroll>
            <PreviewTable aria-label="붙여 넣은 줄">
              <thead>
                <tr>
                  <th scope="col">
                    <span aria-hidden="true">#</span>
                    <VisuallyHidden>번호</VisuallyHidden>
                  </th>
                  {columns.map((column) => (
                    <th key={column} scope="col">
                      {column}
                    </th>
                  ))}
                  <th scope="col">확인</th>
                </tr>
              </thead>
              <tbody>
                {/* 너무 많으면 앞 500줄만 그림. 넘으면 어차피 등록하지 못함 */}
                {results.slice(0, BULK_MAX_ITEMS).map((row, index) => (
                  <tr
                    key={index}
                    id={rowId(index)}
                    data-invalid={row.errors.length > 0 || undefined}
                  >
                    <td>{index + 1}</td>
                    {columns.map((column, columnIndex) => {
                      const value = (row.cells[columnIndex] ?? "").replace(
                        /\n+/g,
                        " · ",
                      );
                      const invalid = row.errors.some(
                        (cellError) => cellError.column === columnIndex,
                      );
                      return (
                        <td
                          key={column}
                          data-invalid={invalid || undefined}
                          aria-invalid={invalid || undefined}
                        >
                          {value || <EmptyValue>—</EmptyValue>}
                        </td>
                      );
                    })}
                    <td>
                      {progressTag(index) ??
                        (row.errors.length > 0 ? (
                          <RowErrors>
                            {row.errors.map((rowError, errorIndex) => (
                              <li key={errorIndex}>{rowError.message}</li>
                            ))}
                          </RowErrors>
                        ) : (
                          <Tag $tone="approved">정상</Tag>
                        ))}
                    </td>
                  </tr>
                ))}
                {results.length > BULK_MAX_ITEMS && (
                  <tr>
                    <MoreRows colSpan={columns.length + 2}>
                      … {results.length - BULK_MAX_ITEMS}줄 더
                    </MoreRows>
                  </tr>
                )}
              </tbody>
            </PreviewTable>
          </TableScroll>
        )}

        {rows.length > 0 && !status && (
          <Summary>
            <SummaryText role="status">
              {isOverLimit ? (
                <>
                  {rows.length}줄 중{" "}
                  <strong>
                    {BULK_MAX_ITEMS}
                    {unit}
                    {unit === "개" ? "를" : "을"} 넘었습니다.
                  </strong>{" "}
                  나눠서 붙여 넣어 주세요.
                </>
              ) : invalidCount > 0 ? (
                <>
                  {rows.length}줄 중 <strong>{invalidCount}줄 오류</strong>{" "}
                  — 위 칸에서 고치면 바로 다시 확인합니다.
                </>
              ) : (
                `${rows.length}줄 모두 등록할 수 있습니다.`
              )}
            </SummaryText>
          </Summary>
        )}
        {error && <FormError role="alert">{error}</FormError>}
        {submitting && (
          <Hint role="status">
            등록하는 중입니다. 끝날 때까지 이 화면에 머물러 주세요.
          </Hint>
        )}

        <SubmitActions>
          <CancelLink
            href={listPath}
            aria-disabled={submitting}
            // 링크라 disabled가 없어 등록 중에는 이동을 막음
            onClick={(event) => {
              if (submitting) event.preventDefault();
            }}
          >
            취소
          </CancelLink>
          <SaveButton
            type="button"
            disabled={!canSubmit}
            onClick={handleSubmit}
          >
            {submitting
              ? doneCount !== null
                ? `등록 중… (${doneCount}/${rows.length})`
                : "등록 중…"
              : `${rows.length}${unit} 등록`}
          </SaveButton>
        </SubmitActions>
      </Section>
      {/* 등록 중에 나가려 하면 요청을 몰래 취소하지 않도록 창을 미뤄 두고,
          실패해 이 화면에 남으면 그때 물음. 성공하면 목록으로 감 */}
      {!submitting && leaveModal}
    </RegisterPage>
  );
}

// 일괄 등록하고 돌아온 목록 위의 안내. 목록 화면을 떠나면 지움.
// 저장소 값이라 서버 렌더에는 없고, 숨겨졌던 목록이 다시 보일 때 새 값을 읽음
const subscribeNothing = () => () => {};
// 개발 모드(StrictMode)는 effect를 붙였다 떼었다 바로 다시 붙이므로, 뗄 때 바로 지우지 않고
// 미뤄 두었다가 다시 붙으면 취소함. 목록마다 따로 둬서 다른 목록으로 옮겨도 지우기가 취소되지 않음
const clearTimers = new Map<string, ReturnType<typeof setTimeout>>();

export function BulkNotice({ listPath }: { listPath: string }) {
  const notice = useSyncExternalStore(
    subscribeNothing,
    () => readBulkNotice(listPath),
    () => "",
  );
  // 스크린 리더가 바뀐 글을 읽도록 빈 알림 영역을 먼저 그린 뒤 다음 프레임에 채움
  const [shown, setShown] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(notice));
    return () => cancelAnimationFrame(frame);
  }, [notice]);

  useEffect(() => {
    clearTimeout(clearTimers.get(listPath));
    return () => {
      clearTimers.set(
        listPath,
        setTimeout(() => clearBulkNotice(listPath)),
      );
    };
  }, [listPath]);

  return <BulkNoticeText role="status">{shown}</BulkNoticeText>;
}
