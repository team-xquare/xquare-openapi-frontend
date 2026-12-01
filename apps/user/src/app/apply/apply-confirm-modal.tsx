"use client";

import { Modal } from "../../components/modal";

interface ApplyConfirmModalProps {
  onClose: () => void;
  onConfirm: () => void;
}

export function ApplyConfirmModal({
  onClose,
  onConfirm,
}: ApplyConfirmModalProps) {
  return (
    <Modal
      title="이 내용으로 신청할까요?"
      description={
        <>
          학생 정보 조회 API · 개발계정
          <br />
          프로젝트에 키가 없으면 신청할 때 바로 발급됩니다.
          <br />
          관리자가 승인하기 전에 호출하면 403 API_KEY_FIELD_FORBIDDEN 오류가
          납니다.
        </>
      }
      confirmLabel="신청하기"
      cancelLabel="다시 확인"
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}
