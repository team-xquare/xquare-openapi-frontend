"use client";

import { useEffect, useId, useRef } from "react";
import {
  ModalActions,
  ModalCancelButton,
  ModalDescription,
  ModalDialog,
  ModalTitle,
} from "../notice/page-style";
import { ModalConfirmButton } from "./page-style";

// 세 끼를 모두 비우고 저장할 때 급식 없음으로 저장할지 한 번 더 물음.
// 날짜만 고르고 실수로 저장해도 급식 없음이 조용히 등록되지 않게 함
export function EmptyMealModal({
  date,
  onClose,
  onConfirm,
}: {
  date: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <ModalDialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
    >
      <ModalTitle id={`${id}-title`}>{date} 급식 없음으로 저장할까요?</ModalTitle>
      <ModalDescription id={`${id}-description`}>
        메뉴가 비어 있어 이 날은 &apos;급식 없음&apos;으로 저장됩니다. 메뉴를
        입력하려면 취소를 누르세요.
      </ModalDescription>
      <ModalActions method="dialog">
        {/* 실수로 저장한 경우가 많아 취소에 먼저 포커스를 둠 */}
        <ModalCancelButton type="submit" value="cancel" autoFocus>
          취소
        </ModalCancelButton>
        <ModalConfirmButton
          type="button"
          onClick={() => {
            dialogRef.current?.close();
            onConfirm();
          }}
        >
          급식 없음으로 저장
        </ModalConfirmButton>
      </ModalActions>
    </ModalDialog>
  );
}
