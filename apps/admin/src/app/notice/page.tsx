"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import {
  fetchNoticePage,
  NOTICE_KEYWORD_MAX_LENGTH,
  takeSavedNoticeMessage,
  type NoticeSummary,
} from "../notice-content";
import { errorMessage, isAbortError } from "@/lib/api-error";
import {
  LinkRow,
  RowActions,
  RowActionsCell,
  RowActionsHead,
  RowDeleteButton,
  RowEditLink,
  RowLink,
  followRowLink,
  openRowLinkInNewTab,
} from "@/components/row-link";
import { DeleteNoticeModal } from "./delete-notice-modal";
import { Pager } from "@/components/pager";
import {
  CellStatus,
  EmptyCell,
  NoticePage,
  NoticeSaved,
  NoticeTable,
  PageDescription,
  PageHead,
  PageHeading,
  PageTitle,
  PrimaryLink,
  SearchBar,
  SearchInput,
  SecondaryButton,
  VisuallyHidden,
} from "./page-style";
import { TableScroll } from "../../components/table-scroll/table-scroll-style";

const PAGE_SIZE = 10;

export default function NoticeListPage() {
  const router = useRouter();
  // 마지막으로 받은 목록과 그때의 검색어 · 페이지. 처음 불러오기 전에는 null
  const [loaded, setLoaded] = useState<{
    query: string;
    page: number;
    notices: NoticeSummary[];
    // 검색 조건에 맞는 전체 건수 · 페이지 수 (서버 응답)
    totalCount: number;
    pageCount: number;
  } | null>(null);
  // 실패한 요청의 검색어 · 페이지와 문구
  const [failed, setFailed] = useState<{
    query: string;
    page: number;
    message: string;
  } | null>(null);
  // 바뀌면 목록을 다시 불러옴 (다시 시도 · 삭제 후)
  const [reloadKey, setReloadKey] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<NoticeSummary | null>(null);
  // 등록 · 수정 화면에서 저장하고 돌아왔을 때의 안내
  const [savedMessage, setSavedMessage] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // 다른 화면에서 돌아와 다시 보일 때도 effect가 다시 돌아 최신 목록을 받음
  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    const request = new AbortController();
    // 검색 · 페이지 나누기는 서버가 함. 안내는 취소되지 않은 요청이 끝날 때 꺼냄.
    // 다시 불러올 때(삭제 뒤 · 다시 시도 · 페이지 이동)는 비어 있어 지난 안내가 지워짐
    fetchNoticePage({ keyword: query, page, size: PAGE_SIZE }, request.signal)
      .then((result) => {
        // 그 사이 삭제돼 페이지가 비면 앞 페이지(남은 마지막 페이지까지)를 다시 불러옴
        if (result.notices.length === 0 && page > 1) {
          setPage(Math.min(page - 1, Math.max(1, result.totalPage)));
          return;
        }
        setLoaded({
          query,
          page,
          notices: result.notices,
          totalCount: result.totalCount,
          pageCount: Math.max(1, result.totalPage),
        });
        setFailed(null);
        setSavedMessage(takeSavedNoticeMessage());
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setFailed({
          query,
          page,
          message: errorMessage(error, "공지 목록을 불러오지 못했습니다."),
        });
        setSavedMessage(takeSavedNoticeMessage());
      });
    return () => request.abort();
  }, [router, reloadKey, query, page]);

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 열려 있던 삭제 모달이 돌아왔을 때 배경 없이 남지 않도록 숨겨질 때 닫음
  useLayoutEffect(() => {
    return () => {
      setDeleteTarget(null);
      setSavedMessage("");
    };
  }, []);

  // 지금 검색어 · 페이지의 목록만 보여 줌. 바꾼 뒤 응답이 오기 전에는 불러오는 중으로 둠
  const isCurrent = loaded?.query === query && loaded.page === page;
  const rows = isCurrent ? loaded.notices : [];
  // 같은 검색어 안에서 페이지만 옮길 때는 페이저가 깜빡이지 않도록 지난 응답의 건수를 씀
  const pagerSource = loaded?.query === query ? loaded : null;
  const loadError =
    failed?.query === query && failed.page === page ? failed.message : "";
  const retry = () => {
    setFailed(null);
    setReloadKey((key) => key + 1);
  };

  // 입력할 때마다가 아니라 검색 버튼(또는 Enter)을 눌렀을 때 서버에 다시 요청
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setQuery(keyword.trim());
    setPage(1);
  };

  return (
    <NoticePage>
      <PageHead>
        <PageHeading>
          <PageTitle>공지 관리</PageTitle>
          <PageDescription>
            공지사항을 최신순으로 관리합니다. 검색은 제목과 본문에서 찾고,
            목록에는 본문이 표시되지 않습니다.
          </PageDescription>
        </PageHeading>
        <PrimaryLink href="/notice/new">공지 등록</PrimaryLink>
      </PageHead>

      <SearchBar role="search" onSubmit={handleSearch}>
        <SearchInput
          ref={searchInputRef}
          type="search"
          value={keyword}
          maxLength={NOTICE_KEYWORD_MAX_LENGTH}
          placeholder="제목 · 본문으로 검색"
          aria-label="공지 제목 · 본문 검색"
          onChange={(event) => setKeyword(event.target.value)}
        />
        <SecondaryButton type="submit">검색</SecondaryButton>
      </SearchBar>

      {/* 스크린 리더가 새 안내를 읽도록 자리는 늘 두고 글만 바꿈 */}
      <NoticeSaved role="status">{savedMessage}</NoticeSaved>

      {/* 목록이 이미 보이는데 다시 불러오기(삭제 뒤 · 다시 들어올 때)가 실패하면
          빈 행 자리가 없어 알 수 없으므로 표 위에 알림 */}
      {loadError && rows.length > 0 && (
        <CellStatus role="alert">
          {loadError} 지금 보이는 목록은 최신이 아닐 수 있습니다.
          <SecondaryButton type="button" onClick={retry}>
            다시 시도
          </SecondaryButton>
        </CellStatus>
      )}

      <TableScroll>
        <NoticeTable aria-label="공지 목록">
          <thead>
            <tr>
              <th scope="col">제목</th>
              <th scope="col">작성자</th>
              <th scope="col">최종 수정 일시</th>
              <RowActionsHead scope="col">
                <VisuallyHidden>관리</VisuallyHidden>
              </RowActionsHead>
            </tr>
          </thead>
          <tbody>
            {rows.map((notice) => (
              <LinkRow
                key={notice.id}
                onClick={followRowLink}
                onAuxClick={openRowLinkInNewTab}
              >
                <td title={notice.title}>
                  <RowLink href={`/notice/${notice.id}`} data-row-link>
                    {notice.title}
                  </RowLink>
                </td>
                <td>{notice.author}</td>
                {/* 수정한 적이 없으면 작성 일시가 마지막으로 바뀐 때 */}
                <td>{notice.updatedAt ?? notice.createdAt}</td>
                <RowActionsCell>
                  <RowActions>
                    <RowEditLink
                      href={`/notice/${notice.id}/edit`}
                      aria-label={`${notice.title} 수정`}
                    >
                      수정
                    </RowEditLink>
                    <RowDeleteButton
                      type="button"
                      aria-label={`${notice.title} 삭제`}
                      onClick={() => setDeleteTarget(notice)}
                    >
                      삭제
                    </RowDeleteButton>
                  </RowActions>
                </RowActionsCell>
              </LinkRow>
            ))}
            {rows.length === 0 && (
              <tr>
                <EmptyCell colSpan={4}>
                  {loadError ? (
                    <CellStatus role="alert">
                      {loadError}
                      <SecondaryButton type="button" onClick={retry}>
                        다시 시도
                      </SecondaryButton>
                    </CellStatus>
                  ) : !isCurrent ? (
                    "공지 목록을 불러오는 중입니다."
                  ) : query ? (
                    "검색 결과가 없습니다."
                  ) : (
                    "등록된 공지가 없습니다."
                  )}
                </EmptyCell>
              </tr>
            )}
          </tbody>
        </NoticeTable>
      </TableScroll>

      <Pager
        page={page}
        pageCount={pagerSource?.pageCount ?? 1}
        total={pagerSource ? `전체 ${pagerSource.totalCount}건` : ""}
        onPageChange={setPage}
      />

      {deleteTarget && (
        <DeleteNoticeModal
          notice={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={() => {
            // 지운 행으로 페이지가 비면 앞 페이지로 가서 받음
            if (
              page > 1 &&
              rows.every((notice) => notice.id === deleteTarget.id)
            ) {
              setPage(page - 1);
            } else {
              // 지운 행은 바로 빼고, 그 사이 바뀐 내용까지 맞추도록 목록을 다시 받음
              setLoaded(
                (prev) =>
                  prev && {
                    ...prev,
                    notices: prev.notices.filter(
                      (notice) => notice.id !== deleteTarget.id,
                    ),
                  },
              );
              setReloadKey((key) => key + 1);
            }
            // 지운 행의 삭제 버튼이 사라져 포커스가 갈 곳이 없으므로 검색창으로 옮김
            searchInputRef.current?.focus();
          }}
        />
      )}
    </NoticePage>
  );
}
