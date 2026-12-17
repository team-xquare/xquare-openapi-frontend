"use client";

import { useEffect, useId, useRef } from "react";
import {
  ModalActions,
  ModalCancelButton,
  PreviewBody,
  PreviewDialog,
  PreviewLabel,
  PreviewMeta,
  PreviewTitle,
} from "./page-style";

// 저장하기 전에 사용자 공지 상세 화면과 같은 모양으로 보여 줌
export function NoticePreviewModal({
  title,
  meta,
  content,
  onClose,
}: {
  title: string;
  meta: string;
  content: string;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <PreviewDialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={`${id}-label ${id}-title`}
    >
      <PreviewLabel id={`${id}-label`}>미리보기</PreviewLabel>
      <PreviewTitle id={`${id}-title`}>{title}</PreviewTitle>
      {meta && <PreviewMeta>{meta}</PreviewMeta>}
      <PreviewBody>{content}</PreviewBody>
      <ModalActions method="dialog">
        <ModalCancelButton type="submit" autoFocus>
          닫기
        </ModalCancelButton>
      </ModalActions>
    </PreviewDialog>
  );
}
