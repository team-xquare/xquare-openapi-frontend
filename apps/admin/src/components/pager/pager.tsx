"use client";

import type { ReactNode } from "react";
import { PageButton, PageList, PagerBox, PagerTotal } from "./pager-style";

// 현재 페이지 앞뒤로 보여 줄 번호 수
const PAGE_BUTTON_RANGE = 2;

// admin 목록 공통 페이저. 처음 · 이전 · 번호(현재 앞뒤 2개) · 다음 · 끝
// page는 1부터 셈
export function Pager({
  page,
  pageCount,
  total,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  // 왼쪽의 전체 건수 문구
  total: ReactNode;
  onPageChange: (page: number) => void;
}) {
  const lastPage = Math.max(1, pageCount);
  // 목록이 줄어 page가 범위를 벗어나도 있는 페이지 안에서 그림
  const current = Math.min(Math.max(1, page), lastPage);
  const firstButton = Math.max(1, current - PAGE_BUTTON_RANGE);
  const lastButton = Math.min(lastPage, current + PAGE_BUTTON_RANGE);
  const isFirst = current === 1;
  const isLast = current === lastPage;

  return (
    <PagerBox>
      <PagerTotal role="status">{total}</PagerTotal>
      <PageList aria-label="페이지">
        <PageButton
          type="button"
          disabled={isFirst}
          onClick={() => onPageChange(1)}
        >
          처음
        </PageButton>
        <PageButton
          type="button"
          disabled={isFirst}
          onClick={() => onPageChange(current - 1)}
        >
          이전
        </PageButton>
        {Array.from(
          { length: lastButton - firstButton + 1 },
          (_, index) => firstButton + index,
        ).map((pageNumber) => (
          <PageButton
            key={pageNumber}
            type="button"
            aria-label={`${pageNumber}페이지`}
            aria-current={pageNumber === current ? "page" : undefined}
            onClick={() => onPageChange(pageNumber)}
          >
            {pageNumber}
          </PageButton>
        ))}
        <PageButton
          type="button"
          disabled={isLast}
          onClick={() => onPageChange(current + 1)}
        >
          다음
        </PageButton>
        <PageButton
          type="button"
          disabled={isLast}
          onClick={() => onPageChange(lastPage)}
        >
          끝
        </PageButton>
      </PageList>
    </PagerBox>
  );
}
