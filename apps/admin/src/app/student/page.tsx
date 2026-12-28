"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { errorMessage, isAbortError } from "@/lib/api-error";
import type { PageResponse } from "@/lib/api-types";
import { fetchStudents, type StudentResponse } from "@/lib/students-api";
import { CellStatus } from "@/components/request-status/request-status-style";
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
import { DeleteStudentModal } from "./delete-student-modal";
import { Pager } from "@/components/pager";
import {
  EmptyCell,
  FilterBar,
  Heading,
  Notice,
  PageDescription,
  PageHead,
  PageTitle,
  PrimaryLink,
  RetryButton,
  SearchButton,
  SearchInput,
  StudentPage,
  StudentTable,
} from "./page-style";
import { Select, SelectBox } from "../club/page-style";
import { TableScroll } from "../../components/table-scroll/table-scroll-style";
import { BulkLink, BulkNotice, HeadActions } from "@/components/bulk-paste";

const PAGE_SIZE = 20;
// 서버 size 최대값. 학번 검색은 한 반 전체를 한 번에 받아 번호를 거름
const CLASS_FETCH_SIZE = 100;
// 1~3학년 1~4반 모양의 4자리 숫자면 학번 (2315 → 2학년 3반 15번)
const STUDENT_NUMBER_PATTERN = /^[1-3][1-4]\d{2}$/;

export default function StudentListPage() {
  const router = useRouter();
  // 지금 페이지의 학생 목록. 처음 불러오기 전에는 null
  const [list, setList] = useState<PageResponse<StudentResponse> | null>(null);
  const [loadError, setLoadError] = useState("");
  // 바뀌면 목록을 다시 불러옴 (다시 시도 · 검색 · 삭제 후)
  const [reloadKey, setReloadKey] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [grade, setGrade] = useState("all");
  const [classNumber, setClassNumber] = useState("all");
  const [query, setQuery] = useState({
    keyword: "",
    grade: "all",
    classNumber: "all",
  });
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<StudentResponse | null>(
    null,
  );
  const searchInputRef = useRef<HTMLInputElement>(null);

  // 학생이 많아 검색 · 페이지 나누기는 서버에 맡김.
  // 다른 화면에서 돌아와 다시 보일 때도 effect가 다시 돌아 최신 목록을 받음
  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    const request = new AbortController();
    // 서버는 학번으로 찾지 못해 학년 · 반만 보내고 번호는 받은 결과에서 거름
    const studentNumber = STUDENT_NUMBER_PATTERN.test(query.keyword)
      ? Number(query.keyword)
      : null;
    fetchStudents(
      studentNumber === null
        ? {
            name: query.keyword,
            grade: query.grade === "all" ? undefined : Number(query.grade),
            classNum:
              query.classNumber === "all"
                ? undefined
                : Number(query.classNumber),
            page: page - 1,
            size: PAGE_SIZE,
          }
        : {
            grade: Math.floor(studentNumber / 1000),
            classNum: Math.floor(studentNumber / 100) % 10,
            page: 0,
            size: CLASS_FETCH_SIZE,
          },
      request.signal,
    )
      .then((fetched) => {
        const response =
          studentNumber === null
            ? fetched
            : (() => {
                const content = fetched.content.filter(
                  (student) => student.number === studentNumber % 100,
                );
                return {
                  ...fetched,
                  content,
                  totalCount: content.length,
                  totalPage: 1,
                };
              })();
        // 삭제로 마지막 페이지가 비면 그 앞 페이지를 다시 받음
        if (response.content.length === 0 && page > 1) {
          setPage(Math.max(1, Math.min(page - 1, response.totalPage)));
          return;
        }
        setList(response);
        setLoadError("");
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setLoadError(errorMessage(error, "학생 목록을 불러오지 못했습니다."));
      });
    return () => request.abort();
  }, [router, reloadKey, query, page]);

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 돌아왔을 때 전에 연 삭제 모달이 그대로 뜨지 않도록 숨겨질 때 닫음 (삭제 요청은 모달이 취소함)
  useLayoutEffect(() => {
    return () => setDeleteTarget(null);
  }, []);

  // 불러오지 못했으면 지난 목록 대신 실패 문구를 보여 줌
  const rows = loadError ? [] : (list?.content ?? []);
  const pageCount = Math.max(1, list?.totalPage ?? 1);
  const currentPage = Math.min(page, pageCount);
  const isFiltered =
    query.keyword !== "" ||
    query.grade !== "all" ||
    query.classNumber !== "all";

  const removeStudent = (student: StudentResponse) => {
    setDeleteTarget(student);
  };

  return (
    <StudentPage>
      <PageHead>
        <Heading>
          <PageTitle>학생 관리</PageTitle>
          <PageDescription>학생 정보를 관리합니다.</PageDescription>
        </Heading>
        <HeadActions>
          <BulkLink href="/student/bulk">일괄 등록</BulkLink>
          <PrimaryLink href="/student/new">학생 등록</PrimaryLink>
        </HeadActions>
      </PageHead>
      <BulkNotice listPath="/student" />

      <FilterBar
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery({ keyword: keyword.trim(), grade, classNumber });
          setPage(1);
          // 같은 조건으로 다시 검색해도 새로 받음
          setReloadKey((key) => key + 1);
        }}
      >
        <SearchInput
          ref={searchInputRef}
          type="search"
          value={keyword}
          placeholder="이름 또는 학번(4자리)"
          aria-label="학생 이름 또는 학번 검색"
          onChange={(event) => setKeyword(event.target.value)}
        />
        <SelectBox width={196}>
          <Select
            aria-label="학년 필터"
            value={grade}
            onChange={(event) => setGrade(event.target.value)}
          >
            <option value="all">학년 전체</option>
            <option value="1">1학년</option>
            <option value="2">2학년</option>
            <option value="3">3학년</option>
          </Select>
        </SelectBox>
        <SelectBox width={196}>
          <Select
            aria-label="반 필터"
            value={classNumber}
            onChange={(event) => setClassNumber(event.target.value)}
          >
            <option value="all">반 전체</option>
            <option value="1">1반</option>
            <option value="2">2반</option>
            <option value="3">3반</option>
            <option value="4">4반</option>
          </Select>
        </SelectBox>
        <SearchButton type="submit">검색</SearchButton>
      </FilterBar>

      <Notice>
        생일은 개인정보라 목록에 표시하지 않고 상세 · 수정 화면에서만 보입니다.
        소속 동아리는 학생 등록 · 수정 화면이나 동아리 관리에서 바꿉니다.
      </Notice>

      <TableScroll>
        <StudentTable aria-label="학생 목록">
          <thead>
            <tr>
              <th>학년/반/번호</th>
              <th>이름</th>
              <th>학교 이메일</th>
              <th>소속 동아리</th>
              <RowActionsHead>관리</RowActionsHead>
            </tr>
          </thead>
          <tbody>
            {rows.map((student) => (
              <LinkRow
                key={student.id}
                onClick={followRowLink}
                onAuxClick={openRowLinkInNewTab}
              >
                <td>
                  <RowLink href={`/student/${student.id}`} data-row-link>
                    {student.grade}학년 {student.classNum}반 {student.number}번
                  </RowLink>
                </td>
                <td>{student.name}</td>
                <td>{student.email}</td>
                <td>{student.club?.name ?? "없음"}</td>
                <RowActionsCell>
                  <RowActions>
                    <RowEditLink
                      href={`/student/${student.id}/edit`}
                      aria-label={`${student.name} 수정`}
                    >
                      수정
                    </RowEditLink>
                    <RowDeleteButton
                      type="button"
                      aria-label={`${student.name} 삭제`}
                      onClick={() => removeStudent(student)}
                    >
                      삭제
                    </RowDeleteButton>
                  </RowActions>
                </RowActionsCell>
              </LinkRow>
            ))}
            {rows.length === 0 && (
              <tr>
                <EmptyCell colSpan={5}>
                  {loadError ? (
                    <CellStatus role="alert">
                      {loadError}
                      <RetryButton
                        type="button"
                        onClick={() => {
                          setLoadError("");
                          setReloadKey((key) => key + 1);
                        }}
                      >
                        다시 시도
                      </RetryButton>
                    </CellStatus>
                  ) : list === null ? (
                    "학생 목록을 불러오는 중입니다."
                  ) : isFiltered ? (
                    "검색 결과가 없습니다."
                  ) : (
                    "등록된 학생이 없습니다."
                  )}
                </EmptyCell>
              </tr>
            )}
          </tbody>
        </StudentTable>
      </TableScroll>

      <Pager
        page={currentPage}
        pageCount={pageCount}
        total={`전체 ${list?.totalCount ?? 0}명`}
        onPageChange={setPage}
      />

      {deleteTarget && (
        <DeleteStudentModal
          student={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={() => {
            // 지운 행은 바로 빼고, 다음 페이지 학생으로 빈 자리를 채우도록 목록을 다시 받음
            setList(
              (prev) =>
                prev && {
                  ...prev,
                  content: prev.content.filter(
                    (student) => student.id !== deleteTarget.id,
                  ),
                  totalCount: Math.max(0, prev.totalCount - 1),
                },
            );
            setReloadKey((key) => key + 1);
            // 지운 행의 삭제 버튼이 사라져 포커스가 갈 곳이 없으므로 검색창으로 옮김
            searchInputRef.current?.focus();
          }}
        />
      )}
    </StudentPage>
  );
}
