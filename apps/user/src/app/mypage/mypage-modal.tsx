"use client";

import { useEffect, useRef, useState } from "react";
import styled from "@emotion/styled";
import { Modal } from "../../components/modal";
import {
  ModalDescription,
  ModalDialog,
  ModalTitle,
  PrimaryButton,
  SecondaryButton,
} from "../../components/modal/modal-style";
import { Xquare_colors } from "../../index";

type AddFieldCategory =
  | "meal"
  | "teacher"
  | "supervisor"
  | "club"
  | "schedule"
  | "student";

interface AddFieldArea {
  name: string;
  status: "approved" | "pending" | "rejected";
}

const ADD_FIELD_OPTIONS: Array<{
  category: AddFieldCategory;
  label: string;
  description: string;
}> = [
  { category: "meal", label: "급식", description: "공개 · 신청하면 바로 사용" },
  {
    category: "teacher",
    label: "교직원",
    description: "제한 · 이메일 인증 후 관리자 승인",
  },
  {
    category: "supervisor",
    label: "자습감독",
    description: "제한 · 이메일 인증 후 관리자 승인",
  },
  {
    category: "club",
    label: "동아리",
    description: "중간 · 이메일 인증 · 승인 완료",
  },
  {
    category: "schedule",
    label: "일정",
    description: "중간 · 이메일 인증 · 승인 완료",
  },
  {
    category: "student",
    label: "학생",
    description: "제한 · 이메일 인증 후 관리자 승인",
  },
];

export function AddFieldModal({
  projectName,
  areas,
  onClose,
  onApply,
}: {
  projectName: string;
  areas: AddFieldArea[];
  onClose: () => void;
  onApply: (category: AddFieldCategory) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const existingAreas = new Map(areas.map((area) => [area.name, area.status]));
  const firstAvailableCategory = ADD_FIELD_OPTIONS.find((option) => {
    const status = existingAreas.get(option.label);
    return status !== "approved" && status !== "pending";
  })?.category;
  const [selectedCategory, setSelectedCategory] =
    useState<AddFieldCategory | undefined>(firstAvailableCategory);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <ModalDialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="add-field-title"
    >
      <ModalTitle id="add-field-title">{projectName}에 분야 추가</ModalTitle>
      <ModalDescription align="left">
        추가할 분야를 하나 고르면 그 분야의 신청서로 이동합니다. 새 키는
        발급되지 않고, 승인되면 지금 키로 바로 호출할 수 있습니다.
      </ModalDescription>
      <AddFieldOptions>
        {ADD_FIELD_OPTIONS.map((option) => {
          const status = existingAreas.get(option.label);
          const disabled = status === "approved" || status === "pending";
          const statusText = status
            ? status === "approved"
              ? "이미 신청함 · 승인 완료"
              : status === "pending"
                ? "이미 신청함 · 승인 대기"
                : "반려 · 다시 신청"
            : option.description;

          return (
            <AddFieldOption
              key={option.category}
              htmlFor={`add-field-${option.category}`}
              $disabled={disabled}
              selected={selectedCategory === option.category}
            >
              <AddFieldRadio
                id={`add-field-${option.category}`}
                type="radio"
                name="add-field"
                checked={selectedCategory === option.category}
                disabled={disabled}
                aria-label={option.label}
                onChange={() => setSelectedCategory(option.category)}
              />
              <span>
                <strong>{option.label}</strong>
                <small>{statusText}</small>
              </span>
            </AddFieldOption>
          );
        })}
      </AddFieldOptions>
      <ModalButtons>
        <PrimaryButton
          type="button"
          disabled={!selectedCategory}
          onClick={() => {
            if (selectedCategory) onApply(selectedCategory);
          }}
        >
          신청서 작성
        </PrimaryButton>
        <SecondaryButton type="button" onClick={onClose}>
          취소
        </SecondaryButton>
      </ModalButtons>
    </ModalDialog>
  );
}

export function ProjectNameEditModal({
  projectName,
  onClose,
  onSave,
}: {
  projectName: string;
  onClose: () => void;
  onSave: (name: string) => void | boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(projectName);
  const [error, setError] = useState("");

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <ModalDialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="project-edit-title"
    >
      <ModalTitle id="project-edit-title">프로젝트 이름 수정</ModalTitle>
      <ProjectNameInput
        autoFocus
        aria-label="프로젝트 이름"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setError("");
        }}
      />
      {error && <ModalError role="alert">{error}</ModalError>}
      <ModalDescription align="left">
        이름만 바뀌고 API 키와 신청 분야는 그대로입니다.
      </ModalDescription>
      <ModalButtons>
        <PrimaryButton
          type="button"
          disabled={!name.trim()}
          onClick={() => {
            if (onSave(name.trim()) === false) {
              setError("프로젝트 이름을 저장하지 못했습니다.");
              return;
            }
            dialogRef.current?.close();
          }}
        >
          저장
        </PrimaryButton>
        <SecondaryButton
          type="button"
          onClick={() => dialogRef.current?.close()}
        >
          취소
        </SecondaryButton>
      </ModalButtons>
    </ModalDialog>
  );
}

export function ProjectDeleteModal({
  projectName,
  apiKey,
  areas,
  onClose,
  onDelete,
}: {
  projectName: string;
  apiKey: string;
  areas: string[];
  onClose: () => void;
  onDelete: () => void | boolean | Promise<void | boolean>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <ModalDialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="project-delete-title"
    >
      <ModalTitle id="project-delete-title">프로젝트를 삭제할까요?</ModalTitle>
      <ModalDescription align="left">
        {projectName} 프로젝트와 API 키, 신청 분야(
        {areas.length > 0 ? areas.join(", ") : "없음"})가 모두 삭제됩니다.
        <br />
        지금 쓰는 키({apiKey || "아직 발급되지 않음"})는 바로 쓸 수 없게 되고,
        다시 쓰려면 새 프로젝트로 신청해야 합니다.
      </ModalDescription>
      <DeleteModalButtons>
        <DeleteConfirmButton
          type="button"
          disabled={isDeleting}
          onClick={async () => {
            if (isDeleting) return;
            setIsDeleting(true);
            try {
              const result = await onDelete();
              if (result === false) {
                setError("프로젝트를 삭제하지 못했습니다.");
                return;
              }
              dialogRef.current?.close();
            } catch {
              setError("프로젝트를 삭제하지 못했습니다.");
            } finally {
              setIsDeleting(false);
            }
          }}
        >
          {isDeleting ? "삭제 중..." : "삭제"}
        </DeleteConfirmButton>
        <SecondaryButton
          type="button"
          onClick={() => dialogRef.current?.close()}
        >
          취소
        </SecondaryButton>
      </DeleteModalButtons>
      {error && <ModalError role="alert">{error}</ModalError>}
    </ModalDialog>
  );
}

const API_KEY = "xq_test_d41e07b9c3a2f5168e2b";

export function ReissueConfirmModal({
  projectName,
  apiKey,
  areas,
  onClose,
  onConfirm,
}: {
  projectName: string;
  apiKey: string;
  areas: string[];
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      title={`${projectName} 키를 재발급할까요?`}
      description={
        <>
          재발급하면 {projectName}의 키 값만 바뀌고, 이 프로젝트의 신청 분야 (
          {areas.length > 0 ? areas.join(", ") : "없음"})는 그대로 유지됩니다.
          <br />
          지금 쓰는 키({apiKey})는 바로 쓸 수 없게 되고, 이 키를 쓰는 서비스의
          설정도 바꿔 주세요. 새 키는 재발급일부터 60일 동안 쓸 수 있고, 다른
          프로젝트의 키는 바뀌지 않습니다.
          <br />
          재발급을 누르면 학교 이메일로 인증 코드를 보냅니다.
        </>
      }
      confirmLabel="재발급"
      cancelLabel="취소"
      descriptionAlign="left"
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}

export function ApiKeySuccessModal({
  projectName,
  areas,
  onClose,
}: {
  projectName: string;
  areas: string[];
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + 60);
  const formattedExpiryDate = [
    expiryDate.getFullYear(),
    String(expiryDate.getMonth() + 1).padStart(2, "0"),
    String(expiryDate.getDate()).padStart(2, "0"),
  ].join("-");

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(API_KEY);
    setCopied(true);
  };

  return (
    <SuccessDialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="api-key-success-title"
    >
      <h2 id="api-key-success-title">새 API 키가 발급되었습니다</h2>
      <p>
        {projectName} · 신청 분야:{" "}
        {areas.length > 0 ? areas.join(", ") : "없음"} (그대로) · 만료일
        {formattedExpiryDate} (오늘부터 60일)
      </p>
      <KeyRow>
        <code>{API_KEY}</code>
        <CopyButton type="button" onClick={handleCopy}>
          {copied ? "복사됨" : "키 복사"}
        </CopyButton>
      </KeyRow>
      <small>
        이 키는 지금만 전체가 표시됩니다. 복사해 안전한 곳에 보관해 주세요.
      </small>
      <ConfirmButton type="button" onClick={() => dialogRef.current?.close()}>
        확인
      </ConfirmButton>
    </SuccessDialog>
  );
}

export function RenewConfirmModal({
  projectName,
  expiresAt,
  onClose,
  onConfirm,
}: {
  projectName: string;
  expiresAt: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      title={`${projectName} 키를 갱신할까요?`}
      description={
        <>
          갱신하면 {projectName} 키의 만료일(지금 {expiresAt})이 오늘부터
          60일로 늘어납니다. 키 값과 신청 분야는 그대로라 서비스 설정을 바꾸지
          않아도 되고, 다른 프로젝트의 키는 바뀌지 않습니다.
          <br />
          갱신을 누르면 학교 이메일로 인증 코드를 보냅니다.
        </>
      }
      confirmLabel="갱신"
      cancelLabel="취소"
      descriptionAlign="left"
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}

export function RenewSuccessModal({
  projectName,
  apiKey,
  expiresAt,
  onClose,
}: {
  projectName: string;
  apiKey: string;
  expiresAt: string;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <SuccessDialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="api-key-renew-title"
    >
      <h2 id="api-key-renew-title">키를 갱신했습니다</h2>
      <p>
        {projectName} 키({apiKey})의 만료일이 {expiresAt}로 늘어났습니다. 키
        값은 그대로라 지금 쓰는 서비스에서 계속 쓸 수 있습니다.
      </p>
      <ConfirmButton type="button" onClick={() => dialogRef.current?.close()}>
        확인
      </ConfirmButton>
    </SuccessDialog>
  );
}

const SuccessDialog = styled.dialog`
  border: 0;
  border-radius: 14px;
  color: ${Xquare_colors.slate[900]};
  margin: auto;
  padding: 32px;
  text-align: left;
  width: 430px;
  &::backdrop {
    background: ${Xquare_colors.black}80;
  }

  h2 {
    font-size: 21px;
    margin: 0 0 12px;
  }

  p {
    color: ${Xquare_colors.gray[600]};
    font-size: 13px;
    margin: 0 0 14px;
  }

  small {
    color: ${Xquare_colors.red[500]};
    display: block;
    font-size: 11px;
    margin: 10px 0 22px;
  }
`;

const KeyRow = styled.div`
  align-items: center;
  background: ${Xquare_colors.gray[700]};
  border-radius: 6px;
  display: flex;
  gap: 12px;
  justify-content: space-between;
  padding: 12px 14px;

  code {
    color: ${Xquare_colors.white};
    font-size: 12px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const CopyButton = styled.button`
  background: ${Xquare_colors.blue[500]};
  border: 0;
  border-radius: 6px;
  color: ${Xquare_colors.white};
  cursor: pointer;
  font-weight: 700;
  padding: 10px 16px;
  white-space: nowrap;
`;

const DeleteModalButtons = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 30px;
`;

const DeleteConfirmButton = styled(PrimaryButton)`
  background: ${Xquare_colors.red[500]};
  border-color: ${Xquare_colors.red[500]};
  font-size: 15px;
  font-weight: 600;
  min-height: 44px;
  padding: 10px 24px;
`;

const ProjectNameInput = styled.input`
  border: 1px solid ${Xquare_colors.slate[400]};
  border-radius: 8px;
  box-sizing: border-box;
  color: ${Xquare_colors.slate[900]};
  font: inherit;
  font-size: 16px;
  outline: none;
  padding: 12px 14px;
  width: 100%;

  &:focus {
    border-color: ${Xquare_colors.blue[500]};
  }
`;

const ModalButtons = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 30px;
`;

const ModalError = styled.p`
  color: ${Xquare_colors.red[600]};
  font-size: 14px;
  margin: 12px 0 0;
`;

const AddFieldOptions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 20px;
`;

const AddFieldOption = styled.label<{ selected: boolean; $disabled: boolean }>`
  align-items: center;
  background: ${Xquare_colors.white};
  border: 1px solid
    ${(props) =>
      props.selected ? Xquare_colors.blue[500] : Xquare_colors.slate[400]};
  border-radius: 8px;
  color: ${Xquare_colors.slate[900]};
  cursor: pointer;
  display: flex;
  gap: 10px;
  min-height: 48px;
  padding: 8px 12px;
  text-align: left;

  ${(props) => props.$disabled && `
    background: ${Xquare_colors.slate[50]};
    color: ${Xquare_colors.gray[500]};
    cursor: not-allowed;
    opacity: 0.72;
  `}

  span {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  small {
    color: ${Xquare_colors.gray[600]};
    font-size: 12px;
  }
`;

const AddFieldRadio = styled.input`
  accent-color: ${Xquare_colors.blue[500]};
  flex: 0 0 auto;
`;

const ConfirmButton = styled.button`
  background: ${Xquare_colors.blue[500]};
  border: 0;
  border-radius: 8px;
  color: ${Xquare_colors.white};
  cursor: pointer;
  font-weight: 600;
  min-height: 44px;
  padding: 10px 24px;
`;
