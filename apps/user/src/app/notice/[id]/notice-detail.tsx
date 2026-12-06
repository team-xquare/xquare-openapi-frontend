"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  fetchNotice,
  isAbortError,
  toErrorStatus,
  type Notice,
} from "../../notice-content";
import type { ErrorStatus } from "../../error-content";
import { ErrorView } from "../../error-view";
import { PageWelcome } from "../../endpoint-listing";
import { EndpointPage, PageDivider } from "../../all/page-style";
import {
  NoticeBackLink,
  NoticeBody,
  NoticeDetailContainer,
  NoticeMeta,
  NoticeTitle,
} from "./page-style";

export function NoticeDetail({ id }: { id: string }) {
  const [data, setData] = useState<Notice | null>(null);
  const [errorStatus, setErrorStatus] = useState<ErrorStatus | null>(null);
  // 바뀌면 공지를 다시 불러옴 (다시 시도)
  const [reloadKey, setReloadKey] = useState(0);

  // 로그인 토큰이 필요한 API라 렌더 중이 아니라 effect에서 불러옴
  useEffect(() => {
    const request = new AbortController();
    fetchNotice(id, request.signal)
      .then((notice) => {
        // 화면 상태가 남아 있어서, 전에 실패했다가(로그인 전 401 등) 다시 받으면 오류 화면을 지움
        setErrorStatus(null);
        setData(notice);
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setErrorStatus(toErrorStatus(error));
      });
    return () => request.abort();
  }, [id, reloadKey]);

  if (errorStatus) {
    return (
      <ErrorView
        status={errorStatus}
        onRetry={() => {
          setErrorStatus(null);
          setReloadKey((key) => key + 1);
        }}
      />
    );
  }

  return (
    <NoticeDetailFrame>
      {data ? (
        <NoticeArticle notice={data} />
      ) : (
        <NoticeMeta role="status">공지사항을 불러오는 중입니다.</NoticeMeta>
      )}
    </NoticeDetailFrame>
  );
}

function NoticeDetailFrame({ children }: { children: ReactNode }) {
  return (
    <EndpointPage>
      <PageWelcome />
      <PageDivider />
      {children}
    </EndpointPage>
  );
}

function NoticeArticle({ notice }: { notice: Notice }) {
  return (
    <NoticeDetailContainer>
      <NoticeBackLink href="/notice">← 공지사항 목록</NoticeBackLink>
      <NoticeTitle>{notice.title}</NoticeTitle>
      <NoticeMeta>
        {notice.author} · {notice.createdAt} 작성
        {notice.updatedAt && ` · ${notice.updatedAt} 수정`}
      </NoticeMeta>
      <NoticeBody>{notice.content}</NoticeBody>
    </NoticeDetailContainer>
  );
}
