"use client";

import { useEffect, useLayoutEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { isAbortError } from "@/lib/api-error";
import { Pager } from "@/components/pager";
import { TableScroll } from "../../components/table-scroll/table-scroll-style";
import {
  LinkRow,
  RowLink,
  followRowLink,
  openRowLinkInNewTab,
} from "@/components/row-link";
import {
  API_SEARCH_MAX_LENGTH,
  MAX_PAGE_INDEX,
  ACCESS_LEVEL_LABELS,
  USAGE_FIELD_LABELS,
  CUSTOM_MAX_DAYS,
  CUSTOM_PERIOD,
  MIN_CUSTOM_DATE,
  STATUS_GROUP_LABELS,
  addDays,
  createDateRange,
  createUsageLogRange,
  seoulToday,
  toSeoulDate,
  fetchUsageLogs,
  usageLogErrorMessage,
  type UsageLog,
  type UsageLogPage,
  type UsageLogQuery,
} from "./usage-log-content";
import {
  AlertBar,
  CellStatus,
  DateInput,
  DetailFilterRow,
  IdField,
  IdInput,
  EmptyCell,
  FilterNameButton,
  FilterBar,
  FilterSelect,
  FilterSelectBox,
  PageDescription,
  PageHead,
  PageTitle,
  RoutePath,
  SearchButton,
  SearchInput,
  Status,
  UsagePage,
  UsageTable,
} from "./page-style";

// 조회 기간의 길이(최근 1일 등)는 그대로 두고 끝을 지금 시각으로 옮김. 직접 고른 날짜는 그대로 둠
const withCurrentRange = (query: UsageLogQuery): UsageLogQuery => {
  if (query.period === CUSTOM_PERIOD) return { ...query };
  const to = new Date();
  const length = Date.parse(query.to) - Date.parse(query.from);
  const from = new Date(to.getTime() - length);
  return { ...query, from: from.toISOString(), to: to.toISOString() };
};

// 프로젝트 · 신청자 번호 입력. 앞뒤 공백과 앞의 #는 허용 (서버 id는 Long이라 18자리까지)
const ID_PATTERN = "\\s*#?\\s*[0-9]{1,18}\\s*";
const toIdFilter = (value: string) => value.replace(/[\s#]/g, "");

// 목록의 프로젝트 · 신청자 칸. 이름이 없으면(삭제 · 탈퇴) 번호에 표시를 붙임
const nameOrId = (name: string | null, id: string) =>
  name ?? `#${id} (삭제됨)`;

export default function UsageLogPage() {
  const router = useRouter();
  const [periodFilter, setPeriodFilter] = useState("1d");
  // 직접 지정할 때의 시작 · 끝 날짜 (한국 날짜 "YYYY-MM-DD", 끝 날짜 포함)
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [methodFilter, setMethodFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [apiSearch, setApiSearch] = useState("");
  const [fieldFilter, setFieldFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [projectIdInput, setProjectIdInput] = useState("");
  const [userIdInput, setUserIdInput] = useState("");
  // 상세 조건(프로젝트 · 신청자 번호)을 직접 펼치거나 접었는지. null이면 값이 있을 때만 펼침
  const [detailToggle, setDetailToggle] = useState<boolean | null>(null);
  const detailOpen =
    detailToggle ?? (projectIdInput !== "" || userIdInput !== "");
  const detailCount =
    Number(projectIdInput.trim() !== "") + Number(userIdInput.trim() !== "");
  // 검색 버튼을 눌러야 적용되는 조건 + 서버 페이지 (0부터)
  const [query, setQuery] = useState<UsageLogQuery>(() => ({
    period: "1d",
    ...createUsageLogRange("1d"),
    method: "all",
    status: "all",
    api: "",
    field: "all",
    level: "all",
    projectId: "",
    userId: "",
    page: 0,
  }));
  // 마지막으로 받아 온 결과와 그때의 조건. 조건(객체)이 바뀌면 새로 받을 때까지 불러오는 중
  const [loaded, setLoaded] = useState<{
    query: UsageLogQuery;
    data: UsageLogPage;
  } | null>(null);
  // 오류도 어느 조건에서 난 것인지 함께 둠
  const [loadError, setLoadError] = useState<{
    query: UsageLogQuery;
    message: string;
  } | null>(null);

  // 다른 화면에서 돌아와 다시 보일 때도 effect가 다시 돌아 받음 (조건은 그대로)
  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    const request = new AbortController();
    fetchUsageLogs(query, request.signal)
      .then((data) => {
        setLoaded({ query, data });
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setLoadError({
          query,
          message: usageLogErrorMessage(
            error,
            "사용 기록을 불러오지 못했습니다.",
          ),
        });
      });
    return () => request.abort();
  }, [router, query]);

  // 기간은 처음 정한 시각에 묶여 있어, 다른 화면에 갔다 오면 그 사이 기록이 빠짐.
  // 숨겨질 때 같은 길이의 기간을 지금 시각 기준으로 다시 잡아 돌아오면 최신 기록을 받음
  // 상세 조건도 숨겨질 때 다시 값 기준으로 돌려, 돌아왔을 때 값이 있으면 펼쳐 보여 줌
  useLayoutEffect(() => {
    return () => {
      setQuery(withCurrentRange);
      setDetailToggle(null);
    };
  }, []);

  // 지금 조건의 결과일 때만 표에 보여줌
  const isCurrent = loaded?.query === query;
  const rows = isCurrent ? loaded.data.logs : [];
  const errorText = loadError?.query === query ? loadError.message : "";
  // 페이지만 넘긴 경우(같은 검색)에는 마지막 건수·페이지 수를 유지해 버튼이 흔들리지 않게 함
  const sameSearch =
    loaded !== null &&
    loaded.query.from === query.from &&
    loaded.query.to === query.to &&
    loaded.query.method === query.method &&
    loaded.query.status === query.status &&
    loaded.query.api === query.api &&
    loaded.query.field === query.field &&
    loaded.query.level === query.level &&
    loaded.query.projectId === query.projectId &&
    loaded.query.userId === query.userId;
  const data = sameSearch ? loaded.data : undefined;
  const currentPage = query.page;
  // 서버가 page를 1000까지만 받음
  const lastPage = Math.min(
    Math.max(0, (data?.totalPage ?? 1) - 1),
    MAX_PAGE_INDEX,
  );

  // 다시 시도할 때도 기간을 지금 시각 기준으로 다시 잡음
  const retry = () => {
    setLoadError(null);
    setQuery(withCurrentRange);
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const range =
      periodFilter === CUSTOM_PERIOD
        ? createDateRange(fromDate, toDate)
        : createUsageLogRange(periodFilter);
    // 브라우저 검사(min · max)를 거치고도 날짜가 맞지 않으면 보내지 않음
    if (!range) return;
    // 필터가 그대로여도 새 객체라 항상 새 기준 시각으로 다시 받음
    setQuery({
      period: periodFilter,
      ...range,
      method: methodFilter,
      status: statusFilter,
      api: apiSearch.trim(),
      field: fieldFilter,
      level: levelFilter,
      projectId: toIdFilter(projectIdInput),
      userId: toIdFilter(userIdInput),
      page: 0,
    });
  };

  // 직접 지정 날짜 칸의 범위. 날짜 칸은 직접 지정을 고른 뒤에만 그려서 미리 그린 화면과 어긋나지 않음
  const today = seoulToday();
  const toMax = addDays(fromDate, CUSTOM_MAX_DAYS - 1);

  const goPage = (page: number) => setQuery((prev) => ({ ...prev, page }));

  // 목록의 프로젝트 · 신청자 이름을 누르면 그 번호로 바로 거름. 다른 조건은 지금 적용된 그대로 둠.
  // 검색하지 않고 바꿔 둔 입력칸은 적용된 조건으로 되돌려, 보이는 조건과 결과가 같게 함
  const filterBy = (key: "projectId" | "userId", id: string) => {
    const next = { ...withCurrentRange(query), [key]: id, page: 0 };
    setPeriodFilter(next.period);
    if (next.period === CUSTOM_PERIOD) {
      // to는 끝 날짜 다음 날 0시라 하루 빼서 끝 날짜로 씀
      setFromDate(toSeoulDate(next.from));
      setToDate(addDays(toSeoulDate(next.to), -1));
    }
    setMethodFilter(next.method);
    setStatusFilter(next.status);
    setApiSearch(next.api);
    setFieldFilter(next.field);
    setLevelFilter(next.level);
    setProjectIdInput(next.projectId);
    setUserIdInput(next.userId);
    setQuery(next);
  };

  // 이름 칸. 누르면 거르고, 행의 상세 이동은 버튼이라 일어나지 않음
  const nameCell = (
    log: UsageLog,
    key: "projectId" | "userId",
    label: string,
  ) => {
    const id = log[key];
    if (!id) return <td>—</td>;
    const name = nameOrId(
      key === "projectId" ? log.projectName : log.applicantName,
      id,
    );
    return (
      <td>
        <FilterNameButton
          type="button"
          title={`${name} · ${label} #${id}의 기록만 보기`}
          aria-label={`${name} · ${label}의 기록만 보기`}
          onClick={() => filterBy(key, id)}
        >
          {name}
        </FilterNameButton>
      </td>
    );
  };

  return (
    <UsagePage>
      <PageHead>
        <PageTitle>사용 기록</PageTitle>
        <PageDescription>
          API를 호출할 때마다 남는 기록입니다. 호출 시각, 메서드, 경로, 응답
          코드, 응답 시간을 최신순으로 보고, API 경로, 분야, 단계, 프로젝트 ·
          신청자 번호로 찾을 수 있습니다. 목록의 프로젝트 · 신청자 이름을 눌러도
          그 기록만 봅니다.
        </PageDescription>
      </PageHead>

      <FilterBar role="search" onSubmit={handleSearch}>
        <SearchInput
          type="search"
          placeholder="API 경로 (예: /notices)"
          aria-label="API 경로 검색"
          maxLength={API_SEARCH_MAX_LENGTH}
          value={apiSearch}
          onChange={(event) => setApiSearch(event.target.value)}
        />
        <FilterSelectBox>
          <FilterSelect
            aria-label="기간 필터"
            value={periodFilter}
            onChange={(event) => {
              const period = event.target.value;
              setPeriodFilter(period);
              // 처음 직접 지정을 고르면 최근 7일(오늘 포함)로 채워 둠
              if (period === CUSTOM_PERIOD && !fromDate) {
                const today = seoulToday();
                setFromDate(addDays(today, -6));
                setToDate(today);
              }
            }}
          >
            <option value="1d">최근 1일</option>
            <option value="7d">최근 7일</option>
            <option value="30d">최근 30일</option>
            <option value={CUSTOM_PERIOD}>직접 지정</option>
          </FilterSelect>
        </FilterSelectBox>
        {/* 서버가 한 번에 31일까지만 받아 끝 날짜를 시작 날짜 + 30일까지로 막음 (검색 때 브라우저가 검사) */}
        {periodFilter === CUSTOM_PERIOD && (
          <>
            <DateInput
              type="date"
              aria-label="시작 날짜"
              required
              min={MIN_CUSTOM_DATE}
              max={toDate && toDate < today ? toDate : today}
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
            />
            <DateInput
              type="date"
              aria-label="끝 날짜"
              required
              min={
                fromDate && fromDate > MIN_CUSTOM_DATE
                  ? fromDate
                  : MIN_CUSTOM_DATE
              }
              max={toMax && toMax < today ? toMax : today}
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
            />
          </>
        )}
        <FilterSelectBox>
          <FilterSelect
            aria-label="분야 필터"
            title="분야를 고르면 공개 급식처럼 분야가 없는 기록은 빠집니다"
            value={fieldFilter}
            onChange={(event) => setFieldFilter(event.target.value)}
          >
            <option value="all">분야 전체</option>
            {Object.entries(USAGE_FIELD_LABELS).map(([field, label]) => (
              <option key={field} value={field}>
                {label}
              </option>
            ))}
          </FilterSelect>
        </FilterSelectBox>
        <FilterSelectBox>
          <FilterSelect
            aria-label="단계 필터"
            value={levelFilter}
            onChange={(event) => setLevelFilter(event.target.value)}
          >
            <option value="all">단계 전체</option>
            {Object.entries(ACCESS_LEVEL_LABELS).map(([level, label]) => (
              <option key={level} value={level}>
                {label}
              </option>
            ))}
          </FilterSelect>
        </FilterSelectBox>
        <FilterSelectBox>
          <FilterSelect
            aria-label="메서드 필터"
            value={methodFilter}
            onChange={(event) => setMethodFilter(event.target.value)}
          >
            <option value="all">메서드 전체</option>
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="DELETE">DELETE</option>
            <option value="HEAD">HEAD</option>
            <option value="OPTIONS">OPTIONS</option>
            <option value="OTHER">기타</option>
          </FilterSelect>
        </FilterSelectBox>
        <FilterSelectBox>
          <FilterSelect
            aria-label="응답 코드 필터"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">응답 코드 전체</option>
            {/* 오류 전체는 4xx · 5xx 모두 */}
            {Object.entries(STATUS_GROUP_LABELS).map(([group, label]) => (
              <option key={group} value={group}>
                {label}
              </option>
            ))}
            {[200, 201, 400, 401, 403, 404, 429, 500].map((code) => (
              <option key={code} value={String(code)}>
                {code}
              </option>
            ))}
          </FilterSelect>
        </FilterSelectBox>
        <DetailFilterRow>
          <SearchButton
            type="button"
            aria-expanded={detailOpen}
            onClick={() => setDetailToggle(!detailOpen)}
          >
            {/* 접어 둬도 조건이 걸려 있으면 개수를 보여 숨은 조건으로 결과가 줄어든 걸 알게 함 */}
            상세 조건
            {detailCount > 0 && ` (${detailCount})`}
          </SearchButton>
          {/* 서버는 번호로만 거름. 목록 이름을 누르면 번호가 채워지고, 직접 넣을 때 앞의 #는 붙여도 됨 */}
          {detailOpen && (
            <>
              <IdField>
                프로젝트 #
                <IdInput
                  inputMode="numeric"
                  pattern={ID_PATTERN}
                  title="숫자로 입력합니다 (예: 12)"
                  placeholder="예: 12"
                  aria-label="프로젝트 번호"
                  value={projectIdInput}
                  onChange={(event) => setProjectIdInput(event.target.value)}
                />
              </IdField>
              <IdField>
                신청자 #
                <IdInput
                  inputMode="numeric"
                  pattern={ID_PATTERN}
                  title="숫자로 입력합니다 (예: 12)"
                  placeholder="예: 12"
                  aria-label="신청자 번호"
                  value={userIdInput}
                  onChange={(event) => setUserIdInput(event.target.value)}
                />
              </IdField>
            </>
          )}
          <SearchButton type="submit">검색</SearchButton>
        </DetailFilterRow>
      </FilterBar>

      {/* 목록이 이미 보이는데 다시 불러오기가 실패하면 빈 행 자리가 없어 표 위에 알림 */}
      {errorText && rows.length > 0 && (
        <AlertBar role="alert">
          {errorText} 지금 보이는 목록은 최신이 아닐 수 있습니다.
          <SearchButton type="button" onClick={retry}>
            다시 시도
          </SearchButton>
        </AlertBar>
      )}

      <TableScroll>
        <UsageTable aria-label="사용 기록 목록">
          <thead>
            <tr>
              <th scope="col">호출 시각</th>
              <th scope="col">메서드</th>
              <th scope="col">경로</th>
              <th scope="col">응답 코드</th>
              <th scope="col">응답 시간</th>
              <th scope="col">프로젝트</th>
              <th scope="col">키</th>
              <th scope="col">신청자</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((log) => (
              <LinkRow
                key={log.id}
                onClick={followRowLink}
                onAuxClick={openRowLinkInNewTab}
              >
                <td>
                  <RowLink href={`/usage-log/${log.id}`} data-row-link>
                    {/* 다른 목록처럼 분까지만. 초는 상세에서 봄 */}
                    {log.calledAt.slice(0, 16)}
                  </RowLink>
                </td>
                <td>{log.method}</td>
                <td title={log.route}>
                  <RoutePath>{log.route}</RoutePath>
                </td>
                <td>
                  <Status ok={log.status < 400}>{log.status}</Status>
                </td>
                <td>{log.durationMs}ms</td>
                {nameCell(log, "projectId", "프로젝트")}
                <td>{log.keyPrefix ? `${log.keyPrefix}•••` : "—"}</td>
                {nameCell(log, "userId", "신청자")}
              </LinkRow>
            ))}
            {rows.length === 0 && (
              <tr>
                <EmptyCell colSpan={8}>
                  {errorText ? (
                    <CellStatus role="alert">
                      {errorText}
                      <SearchButton type="button" onClick={retry}>
                        다시 시도
                      </SearchButton>
                    </CellStatus>
                  ) : isCurrent ? (
                    query.api ||
                    query.projectId ||
                    query.userId ||
                    query.field !== "all" ||
                    query.level !== "all" ||
                    query.method !== "all" ||
                    query.status !== "all" ? (
                      "조건에 맞는 사용 기록이 없습니다."
                    ) : (
                      "기간 안에 사용 기록이 없습니다."
                    )
                  ) : (
                    "사용 기록을 불러오는 중입니다."
                  )}
                </EmptyCell>
              </tr>
            )}
          </tbody>
        </UsageTable>
      </TableScroll>

      <Pager
        page={currentPage + 1}
        pageCount={lastPage + 1}
        total={data ? `전체 ${data.totalCount}건` : "불러오는 중"}
        onPageChange={(pageNumber) => goPage(pageNumber - 1)}
      />
    </UsagePage>
  );
}
