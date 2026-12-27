"use client";

import { useEffect, useId, useRef } from "react";
import {
  ModalActions,
  ModalApproveButton,
  ModalCancelButton,
  ModalDescription,
  ModalDialog,
  ModalLongText,
  ModalRejectButton,
  ModalSummary,
  ModalTitle,
} from "./page-style";

import type { ApplicationStatus } from "../apply-content";

const TITLES = {
  approve: "이 활용신청을 승인할까요?",
  reject: "이 활용신청을 반려할까요?",
  revert: "결정을 되돌려 승인 대기로 바꿀까요?",
} as const;

const CONFIRM_LABELS = {
  approve: "승인",
  reject: "반려",
  revert: "되돌리기",
} as const;

// 승인하면 바로 API를 쓸 수 있게 되고, 반려 사유는 신청자에게 그대로 보이고,
// 승인을 되돌리면 그 프로젝트가 바로 데이터를 못 쓰게 되므로 누르기 전에 한 번 더 확인함
export function DecideApplicationModal({
  action,
  status,
  projectName,
  fieldName,
  tier,
  purpose,
  reason,
  onClose,
  onConfirm,
}: {
  action: "approve" | "reject" | "revert";
  // 지금 상태. 되돌릴 때 승인을 되돌리는지 반려를 되돌리는지에 따라 설명이 다름
  status: ApplicationStatus;
  projectName: string;
  fieldName: string;
  tier: string;
  purpose: string;
  // 반려할 때 신청자에게 보일 사유
  reason: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();
  // 되돌리면 데이터를 못 쓰게 되는 승인 되돌리기는 반려처럼 빨간 버튼
  const isDanger =
    action === "reject" || (action === "revert" && status === "APPROVED");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const handleConfirm = () => {
    // 먼저 닫아야 함. 모달이 열려 있는 동안에는 바깥 요소에 포커스를 줄 수 없음
    dialogRef.current?.close();
    onConfirm();
  };

  return (
    <ModalDialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
    >
      <ModalTitle id={`${id}-title`}>
        {TITLES[action]}
      </ModalTitle>
      <ModalDescription id={`${id}-description`}>
        {action === "approve"
          ? "승인하면 이 프로젝트가 이 분야 데이터를 바로 쓸 수 있습니다."
          : action === "reject"
            ? "아래 반려 사유가 신청자에게 그대로 보입니다."
            : status === "APPROVED"
              ? `되돌리면 이 프로젝트는 지금부터 ${fieldName} 데이터를 받을 수 없습니다. API 키는 그대로 두고, 신청은 승인 대기로 돌아가 다시 승인하거나 반려할 수 있습니다.`
              : "되돌리면 반려 사유가 지워지고 신청이 승인 대기로 돌아갑니다. 다시 승인하거나 반려할 수 있습니다."}
      </ModalDescription>
      <ModalSummary>
        <dt>프로젝트</dt>
        <dd>{projectName}</dd>
        <dt>분야</dt>
        <dd>{fieldName}</dd>
        {action === "approve" && (
          <>
            <dt>단계</dt>
            <dd>{tier}</dd>
            <dt>사용 목적</dt>
            <ModalLongText>{purpose}</ModalLongText>
          </>
        )}
        {action === "reject" && (
          <>
            <dt>반려 사유</dt>
            <ModalLongText>{reason}</ModalLongText>
          </>
        )}
      </ModalSummary>
      <ModalActions method="dialog">
        {/* 누르면 신청자에게 바로 반영되는 동작이라 취소에 먼저 포커스를 둠 */}
        <ModalCancelButton type="submit" value="cancel" autoFocus>
          취소
        </ModalCancelButton>
        {isDanger ? (
          <ModalRejectButton type="button" onClick={handleConfirm}>
            {CONFIRM_LABELS[action]}
          </ModalRejectButton>
        ) : (
          <ModalApproveButton type="button" onClick={handleConfirm}>
            {CONFIRM_LABELS[action]}
          </ModalApproveButton>
        )}
      </ModalActions>
    </ModalDialog>
  );
}
