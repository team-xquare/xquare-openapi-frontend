"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import {
  ModalActions,
  ModalDescription,
  ModalDialog,
  ModalTitle,
  PrimaryButton,
  SecondaryButton,
} from "./modal-style";

interface ModalProps {
  title: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  descriptionAlign?: "left" | "center";
  onClose: () => void;
  onConfirm?: () => void;
}

export function Modal({
  title,
  description,
  confirmLabel,
  cancelLabel = "취소",
  descriptionAlign = "left",
  onClose,
  onConfirm,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    // showModal이 첫 버튼(확인)에 포커스를 주므로, Enter만 눌러 확인되지 않게 취소로 옮김
    cancelRef.current?.focus();
  }, []);

  return (
    <ModalDialog
      ref={dialogRef}
      onClose={(event) => {
        if (event.currentTarget.returnValue === "confirm") onConfirm?.();
        onClose();
      }}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
    >
      <ModalTitle id={`${id}-title`}>{title}</ModalTitle>
      <ModalDescription id={`${id}-description`} align={descriptionAlign}>
        {description}
      </ModalDescription>
      <ModalActions method="dialog">
        <PrimaryButton type="submit" value="confirm">
          {confirmLabel}
        </PrimaryButton>
        <SecondaryButton ref={cancelRef} type="submit" value="cancel">
          {cancelLabel}
        </SecondaryButton>
      </ModalActions>
    </ModalDialog>
  );
}
