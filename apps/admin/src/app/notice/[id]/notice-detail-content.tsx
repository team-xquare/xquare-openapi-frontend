"use client";

import { useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DetailView, EMPTY_VALUE, useDetail } from "@/components/detail-view";
import { fetchNotice } from "../../notice-content";
import { DetailRow } from "../../usage-log/[id]/page-style";
import { DeleteNoticeModal } from "../delete-notice-modal";
import { NoticeBody } from "./page-style";

export function NoticeDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { data: notice, status, retry } = useDetail({
    id,
    valid: /^\d+$/.test(id),
    load: fetchNotice,
    fallbackMessage: "공지를 불러오지 못했습니다.",
  });

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 열려 있던 삭제 모달이 돌아왔을 때 다시 뜨지 않도록 숨겨질 때 닫음
  useLayoutEffect(() => {
    return () => setDeleteOpen(false);
  }, []);

  return (
    <>
      <DetailView
        title="공지 상세"
        description={notice?.title}
        status={status}
        loadingText="공지를 불러오는 중입니다."
        notFoundText="공지를 찾을 수 없습니다."
        listHref="/notice"
        editHref={`/notice/${id}/edit`}
        onRetry={retry}
        onDelete={() => setDeleteOpen(true)}
      >
        {notice && (
          <>
            <DetailRow>
              <dt>제목</dt>
              <dd>{notice.title}</dd>
            </DetailRow>
            <DetailRow>
              <dt>작성자</dt>
              <dd>{notice.author}</dd>
            </DetailRow>
            <DetailRow>
              <dt>작성 일시</dt>
              <dd>{notice.createdAt}</dd>
            </DetailRow>
            <DetailRow>
              <dt>최종 수정 일시</dt>
              <dd>{notice.updatedAt ?? EMPTY_VALUE}</dd>
            </DetailRow>
            <DetailRow>
              <dt>본문</dt>
              <dd><NoticeBody>{notice.content}</NoticeBody></dd>
            </DetailRow>
          </>
        )}
      </DetailView>
      {notice && deleteOpen && (
        <DeleteNoticeModal
          notice={notice}
          onClose={() => setDeleteOpen(false)}
          // 뒤로 가기로 지운 대상의 화면에 돌아오지 않도록 기록을 바꿔 끼움
          onDeleted={() => router.replace("/notice")}
        />
      )}
    </>
  );
}
