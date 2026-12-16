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

// 승인하면 바로 API를 쓸 수 있게 되고, 반려 사유는 신청자에게 그대로 보이므로
// 누르기 전에 한 번 더 확인함
export function DecideApplicationModal({
  action,
  projectName,
  fieldName,
  tier,
  purpose,
  reason,
  onClose,
  onConfirm,
}: {
  action: "approve" | "reject";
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
  const isApprove = action === "approve";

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
        {isApprove ? "이 활용신청을 승인할까요?" : "이 활용신청을 반려할까요?"}
      </ModalTitle>
      <ModalDescription id={`${id}-description`}>
        {isApprove
          ? "승인하면 이 프로젝트에서 해당 분야 API를 바로 호출할 수 있습니다."
          : "아래 반려 사유가 신청자에게 그대로 보입니다."}
      </ModalDescription>
      <ModalSummary>
        <dt>프로젝트</dt>
        <dd>{projectName}</dd>
        <dt>분야</dt>
        <dd>{fieldName}</dd>
        {isApprove ? (
          <>
            <dt>단계</dt>
            <dd>{tier}</dd>
            <dt>사용 목적</dt>
            <ModalLongText>{purpose}</ModalLongText>
          </>
        ) : (
          <>
            <dt>반려 사유</dt>
            <ModalLongText>{reason}</ModalLongText>
          </>
        )}
      </ModalSummary>
      <ModalActions method="dialog">
        {/* 승인 · 반려는 되돌릴 수 없는 동작이라 취소에 먼저 포커스를 둠 */}
        <ModalCancelButton type="submit" value="cancel" autoFocus>
          취소
        </ModalCancelButton>
        {isApprove ? (
          <ModalApproveButton type="button" onClick={handleConfirm}>
            승인
          </ModalApproveButton>
        ) : (
          <ModalRejectButton type="button" onClick={handleConfirm}>
            반려
          </ModalRejectButton>
        )}
      </ModalActions>
    </ModalDialog>
  );
}
