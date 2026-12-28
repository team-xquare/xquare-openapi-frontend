"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { errorMessage, isAbortError } from "@/lib/api-error";
import { Pager } from "@/components/pager";
import { Tag } from "@/components/tag";
import { TableScroll } from "../../components/table-scroll/table-scroll-style";
import {
  fieldLabel,
  FIELD_LABELS,
  LEVEL_LABELS,
  STATUS_LABELS,
  STATUS_TONES,
  TIER_TONES,
  TYPE_LABELS,
  fetchApplications,
  type ApplicationField,
  type ApplicationLevel,
  type ApplicationPage,
  type ApplicationStatus,
  type ApplicationType,
} from "./apply-content";
import {
  LinkRow,
  RowLink,
  followRowLink,
  openRowLinkInNewTab,
} from "@/components/row-link";
import {
  ApplicationTable,
  ApplyPage,
  CellStatus,
  EmptyCell,
  FilterBar,
  FilterSelect,
  FilterSelectBox,
  PageDescription,
  PageHead,
  PageTitle,
  RetryButton,
  RowNote,
  SearchButton,
  SearchInput,
  TitleCount,
} from "./page-style";

export default function ApplyListPage() {
  const router = useRouter();
  // 처리할 신청을 먼저 보도록 승인 대기부터 보여 줌
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [fieldFilter, setFieldFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  // 입력 중인 검색어와, 검색을 눌러 서버에 보낸 검색어
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  // 서버 page는 0부터. 화면에는 1부터 보여 줌
  const [page, setPage] = useState(0);
  // 바뀌면 목록을 다시 불러옴 (다시 시도)
  const [reloadKey, setReloadKey] = useState(0);
  // 어떤 조건으로 받은 목록인지 key로 구분해, 조건이 바뀐 직후에 이전 목록이 보이지 않게 함
  const [loaded, setLoaded] = useState<{
    key: string;
    filterKey: string;
    data: ApplicationPage;
  } | null>(null);
  const [loadError, setLoadError] = useState<{
    key: string;
    message: string;
  } | null>(null);

  // 페이지 번호만 다른 목록의 합계는 이어서 보여 주려고 조건만 따로 묶음
  const filterKey = `${statusFilter}|${fieldFilter}|${levelFilter}|${typeFilter}|${keyword}`;
  const key = `${filterKey}|${page}|${reloadKey}`;

  // 다른 화면에서 돌아와 다시 보일 때도 effect가 다시 돌아 최신 목록을 받음
  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    const request = new AbortController();
    fetchApplications(
      {
        status: statusFilter,
        field: fieldFilter,
        level: levelFilter,
        type: typeFilter,
        keyword,
        page,
      },
      request.signal,
    )
      .then((data) => {
        setLoaded({ key, filterKey, data });
        // 다시 불러왔더니 목록이 줄어 지금 페이지가 없어졌으면 마지막 페이지로 옮김
        if (data.totalPage > 0 && page >= data.totalPage) {
          setPage(data.totalPage - 1);
        }
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setLoadError({
          key,
          message: errorMessage(error, "활용신청 목록을 불러오지 못했습니다."),
        });
      });
    return () => request.abort();
  }, [
    router,
    key,
    filterKey,
    statusFilter,
    fieldFilter,
    levelFilter,
    typeFilter,
    keyword,
    page,
  ]);

  const current = loaded?.key === key ? loaded.data : null;
  const rows = current?.applications ?? [];
  const errorHere = loadError?.key === key ? loadError.message : "";
  // 페이지만 바꿔 불러오는 동안에는 페이저가 깜빡이지 않도록 이전 값을 쓰고,
  // 검색 · 필터 조건이 바뀌었으면 새 목록이 올 때까지 이전 조건의 값을 쓰지 않음
  const summary = loaded?.filterKey === filterKey ? loaded.data : null;
  const pageCount = Math.max(1, summary?.totalPage ?? 1);
  const currentPage = Math.min(page, pageCount - 1);

  const retry = () => {
    setLoadError(null);
    setReloadKey((value) => value + 1);
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setKeyword(keywordInput.trim());
    setPage(0);
  };

  // 드롭다운은 바로 적용됨. 입력해 둔 검색어가 적용 안 된 채 남지 않도록 함께 적용
  const changeFilter =
    (setFilter: (value: string) => void) =>
    (event: ChangeEvent<HTMLSelectElement>) => {
      setFilter(event.target.value);
      setKeyword(keywordInput.trim());
      setPage(0);
    };

  const hasFilter = Boolean(
    statusFilter || fieldFilter || levelFilter || typeFilter || keyword,
  );
  // 기본 조건(승인 대기만)에서 비어 있으면 검색 결과가 아니라 처리할 신청이 없는 것
  const onlyPending =
    statusFilter === "PENDING" &&
    !fieldFilter &&
    !levelFilter &&
    !typeFilter &&
    !keyword;

  return (
    <ApplyPage>
      <PageHead>
        <PageTitle>
          활용신청 내역
          {summary && (
            <>
              {" "}
              <TitleCount>{summary.totalCount}건</TitleCount>
            </>
          )}
        </PageTitle>
        <PageDescription>
          학생 · 교직원 분야는 개인정보가 들어 있어 관리자가 사용 목적을 보고
          승인하거나 반려합니다. 일정 · 자습 감독 · 동아리 분야는 신청하면 자동으로
          승인됩니다. 승인해도 API 키를 새로 주지 않고, 프로젝트가 이미 받은
          키로 그 분야를 쓸 수 있게 됩니다.
        </PageDescription>
      </PageHead>

      <FilterBar role="search" onSubmit={handleSearch}>
        <SearchInput
          type="search"
          placeholder="프로젝트명 · 신청자로 검색"
          aria-label="프로젝트명 또는 신청자 검색"
          maxLength={30}
          value={keywordInput}
          onChange={(event) => setKeywordInput(event.target.value)}
        />
        <FilterSelectBox>
          <FilterSelect
            aria-label="분야 필터"
            value={fieldFilter}
            onChange={changeFilter(setFieldFilter)}
          >
            <option value="">분야 전체</option>
            {(Object.keys(FIELD_LABELS) as ApplicationField[]).map((field) => (
              <option key={field} value={field}>
                {FIELD_LABELS[field]}
              </option>
            ))}
          </FilterSelect>
        </FilterSelectBox>
        <FilterSelectBox>
          <FilterSelect
            aria-label="구분 필터"
            value={typeFilter}
            onChange={changeFilter(setTypeFilter)}
          >
            <option value="">구분 전체</option>
            {(Object.keys(TYPE_LABELS) as ApplicationType[]).map((type) => (
              <option key={type} value={type}>
                {TYPE_LABELS[type]}
              </option>
            ))}
          </FilterSelect>
        </FilterSelectBox>
        <FilterSelectBox>
          <FilterSelect
            aria-label="상태 필터"
            value={statusFilter}
            onChange={changeFilter(setStatusFilter)}
          >
            <option value="">상태 전체</option>
            {(Object.keys(STATUS_LABELS) as ApplicationStatus[]).map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </FilterSelect>
        </FilterSelectBox>
        <FilterSelectBox>
          <FilterSelect
            aria-label="단계 필터"
            value={levelFilter}
            onChange={changeFilter(setLevelFilter)}
          >
            <option value="">단계 전체</option>
            {(Object.keys(LEVEL_LABELS) as ApplicationLevel[]).map((level) => (
              <option key={level} value={level}>
                {LEVEL_LABELS[level]}
              </option>
            ))}
          </FilterSelect>
        </FilterSelectBox>
        <SearchButton type="submit">검색</SearchButton>
      </FilterBar>

      {/* 목록이 이미 보이는데 다시 불러오기가 실패하면 빈 행 자리가 없으므로 표 위에 알림 */}
      {errorHere && rows.length > 0 && (
        <CellStatus role="alert">
          {errorHere} 지금 보이는 목록은 최신이 아닐 수 있습니다.
          <RetryButton type="button" onClick={retry}>
            다시 시도
          </RetryButton>
        </CellStatus>
      )}

      <TableScroll>
        <ApplicationTable aria-label="활용신청 목록">
          <thead>
            <tr>
              <th scope="col">프로젝트 · 분야</th>
              <th scope="col">단계</th>
              <th scope="col">상태</th>
              <th scope="col">신청자</th>
              <th scope="col">신청일시</th>
              <th scope="col">처리일시</th>
              <th scope="col">구분</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((application) => {
              const title = `${application.projectName} · ${fieldLabel(application.field)}`;
              // 제목 아래 작은 글씨 한 줄. 반려된 신청은 반려 사유, 나머지는 사용 목적
              const note =
                application.status === "REJECTED" && application.rejectReason
                  ? `반려 사유: ${application.rejectReason}`
                  : application.purpose;
              return (
                <LinkRow
                  key={application.id}
                  onClick={followRowLink}
                  onAuxClick={openRowLinkInNewTab}
                >
                  <td title={note ? `${title}\n${note}` : title}>
                    <RowLink href={`/apply/${application.id}`} data-row-link>
                      {title}
                    </RowLink>
                    {note && <RowNote>{note}</RowNote>}
                  </td>
                  <td>
                    <Tag $tone={TIER_TONES[application.tier]}>
                      {application.tier}
                    </Tag>
                  </td>
                  <td>
                    <Tag $tone={STATUS_TONES[application.status]}>
                      {STATUS_LABELS[application.status]}
                    </Tag>
                  </td>
                  <td>{application.applicantName ?? "—"}</td>
                  <td>{application.appliedAt}</td>
                  <td>{application.decidedAt ?? "—"}</td>
                  <td>
                    {application.applicationType
                      ? TYPE_LABELS[application.applicationType]
                      : "—"}
                  </td>
                </LinkRow>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <EmptyCell colSpan={7}>
                  {errorHere ? (
                    <CellStatus role="alert">
                      {errorHere}
                      <RetryButton type="button" onClick={retry}>
                        다시 시도
                      </RetryButton>
                    </CellStatus>
                  ) : current === null ? (
                    "활용신청 목록을 불러오는 중입니다."
                  ) : onlyPending ? (
                    "승인 대기 중인 신청이 없습니다."
                  ) : hasFilter ? (
                    "검색 결과가 없습니다."
                  ) : (
                    "활용신청 내역이 없습니다."
                  )}
                </EmptyCell>
              </tr>
            )}
          </tbody>
        </ApplicationTable>
      </TableScroll>

      <Pager
        page={currentPage + 1}
        pageCount={pageCount}
        total={summary ? `전체 ${summary.totalCount}건` : ""}
        onPageChange={(pageNumber) => setPage(pageNumber - 1)}
      />
    </ApplyPage>
  );
}
