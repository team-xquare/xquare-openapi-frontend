"use client";

import { useEffect, useRef, useState } from "react";
import styled from "@emotion/styled";
import { ApiError } from "@xquare/api";
import { Modal } from "../../components/modal";
import { Tag, type TagTone } from "../../components/tag";
import {
  ModalDescription,
  ModalDialog,
  ModalTitle,
  PrimaryButton,
  SecondaryButton,
} from "../../components/modal/modal-style";
import { Xquare_colors, Xquare_theme } from "../../index";
import {
  PROJECT_NAME_MAX_LENGTH,
  SERVICE_URL_MAX_LENGTH,
  SERVICE_URL_PATTERN,
  fetchProjectDetail,
  updateProject,
} from "./project-api";

interface AddFieldArea {
  field: string;
  status: "approved" | "pending" | "rejected";
}

type AddFieldLevel = "공개" | "교내" | "제한";

const LEVEL_TONES: Record<AddFieldLevel, TagTone> = {
  공개: "public",
  교내: "school",
  제한: "restricted",
};

// 분야와 단계는 서버 ApiKeyField 기준. 신청서 화면이 없는 분야(시간표)는 고를 수 없게 둠
const ADD_FIELD_OPTIONS: Array<{
  field: string;
  label: string;
  level: AddFieldLevel;
  description: string;
  hasApplyPage: boolean;
}> = [
  {
    field: "MEAL",
    label: "급식",
    level: "공개",
    description: "신청하면 바로 사용",
    hasApplyPage: true,
  },
  {
    field: "TIMETABLE",
    label: "시간표",
    level: "공개",
    description: "신청서 화면 준비 중",
    hasApplyPage: false,
  },
  {
    field: "CLUB",
    label: "동아리",
    level: "교내",
    description: "이메일 인증 후 자동 승인",
    hasApplyPage: true,
  },
  {
    field: "SCHEDULE",
    label: "일정",
    level: "교내",
    description: "이메일 인증 후 자동 승인",
    hasApplyPage: true,
  },
  {
    field: "STUDY_SUPERVISOR",
    label: "자습감독",
    level: "교내",
    description: "이메일 인증 후 자동 승인",
    hasApplyPage: true,
  },
  {
    field: "TEACHER",
    label: "교직원",
    level: "제한",
    description: "이메일 인증 후 관리자 승인",
    hasApplyPage: true,
  },
  {
    field: "STUDENT",
    label: "학생",
    level: "제한",
    description: "이메일 인증 후 관리자 승인",
    hasApplyPage: true,
  },
];

export function AddFieldModal({
  projectName,
  hasApiKey,
  areas,
  onClose,
  onApply,
}: {
  projectName: string;
  hasApiKey: boolean;
  areas: AddFieldArea[];
  onClose: () => void;
  onApply: (field: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const existingAreas = new Map(areas.map((area) => [area.field, area.status]));
  const isSelectable = (option: (typeof ADD_FIELD_OPTIONS)[number]) => {
    const status = existingAreas.get(option.field);
    return (
      option.hasApplyPage && status !== "approved" && status !== "pending"
    );
  };
  const [selectedField, setSelectedField] = useState<string | undefined>(
    ADD_FIELD_OPTIONS.find(isSelectable)?.field,
  );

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
        추가할 분야를 하나 고르면 그 분야의 신청서로 이동합니다.{" "}
        {hasApiKey
          ? "새 키는 발급되지 않고, 승인되면 지금 키로 바로 호출할 수 있습니다."
          : "이 프로젝트는 아직 키가 없어서, 분야를 신청하면 API 키가 처음 발급됩니다."}
      </ModalDescription>
      <AddFieldOptions>
        {ADD_FIELD_OPTIONS.map((option) => {
          const status = existingAreas.get(option.field);
          const disabled = !isSelectable(option);
          const statusText =
            status === "approved"
              ? "이미 신청함 · 승인 완료"
              : status === "pending"
                ? "이미 신청함 · 승인 대기"
                : status === "rejected"
                  ? "반려 · 다시 신청"
                  : option.description;

          return (
            <AddFieldOption
              key={option.field}
              htmlFor={`add-field-${option.field}`}
              $disabled={disabled}
              selected={selectedField === option.field}
            >
              <AddFieldRadio
                id={`add-field-${option.field}`}
                type="radio"
                name="add-field"
                checked={selectedField === option.field}
                disabled={disabled}
                aria-label={option.label}
                onChange={() => setSelectedField(option.field)}
              />
              <span>
                <strong>{option.label}</strong>
                <small>{statusText}</small>
              </span>
              <AddFieldLevelTag $tone={LEVEL_TONES[option.level]}>
                {option.level}
              </AddFieldLevelTag>
            </AddFieldOption>
          );
        })}
      </AddFieldOptions>
      <ModalButtons>
        <PrimaryButton
          type="button"
          disabled={!selectedField}
          onClick={() => {
            if (selectedField) onApply(selectedField);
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
  projectId,
  projectName,
  serviceUrl: initialServiceUrl,
  otherProjectNames,
  onClose,
  onSaved,
}: {
  projectId: number;
  projectName: string;
  // 내 다른 프로젝트 이름. 목록 · 신청서 선택이 이름 기준이라 겹치지 않게 막음
  otherProjectNames: string[];
  // 목록에서 받은 서비스 URL. 없으면(undefined) 상세를 불러와 채움
  serviceUrl?: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(projectName);
  // null이면 아직 못 불러온 것. 못 불러온 채로 저장하면 서비스 URL이 지워지므로 저장을 막음
  const [serviceUrl, setServiceUrl] = useState<string | null>(
    initialServiceUrl === undefined ? null : (initialServiceUrl ?? ""),
  );
  const [error, setError] = useState("");
  // 상세를 불러오지 못한 오류. 입력할 때 지워지는 검증 오류와 따로 둠
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  // 바뀌면 상세를 다시 불러옴 (다시 불러오기)
  const [reloadKey, setReloadKey] = useState(0);
  const loaded = serviceUrl !== null;

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  useEffect(() => {
    if (loaded) return;
    const controller = new AbortController();
    fetchProjectDetail(projectId, controller.signal)
      .then((detail) => setServiceUrl(detail.serviceUrl ?? ""))
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setLoadError(
          caught instanceof ApiError
            ? caught.message
            : "프로젝트 정보를 불러오지 못했습니다.",
        );
      });
    return () => controller.abort();
  }, [loaded, projectId, reloadKey]);

  const trimmedName = name.trim();
  const trimmedUrl = (serviceUrl ?? "").trim();

  const save = async () => {
    if (!loaded || saving) return;
    if (trimmedName.length > PROJECT_NAME_MAX_LENGTH) {
      setError(
        `프로젝트 이름은 ${PROJECT_NAME_MAX_LENGTH}자 이하로 입력해주세요.`,
      );
      return;
    }
    if (otherProjectNames.some((other) => other.trim() === trimmedName)) {
      setError("같은 이름의 프로젝트가 이미 있습니다. 다른 이름을 입력해주세요.");
      return;
    }
    if (
      trimmedUrl &&
      (trimmedUrl.length > SERVICE_URL_MAX_LENGTH ||
        !SERVICE_URL_PATTERN.test(trimmedUrl))
    ) {
      setError(
        `서비스 URL은 http:// 또는 https://로 시작하는 ${SERVICE_URL_MAX_LENGTH}자 이하 주소로 입력해주세요.`,
      );
      return;
    }
    setSaving(true);
    try {
      // 불러온 뒤 일부러 비운 경우에만 null을 보내 서비스 URL을 지움
      await updateProject(projectId, {
        name: trimmedName,
        serviceUrl: trimmedUrl || null,
      });
      onSaved();
      dialogRef.current?.close();
    } catch (caught: unknown) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "프로젝트를 저장하지 못했습니다.",
      );
      setSaving(false);
    }
  };

  return (
    <ModalDialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(event) => {
        if (saving) event.preventDefault();
      }}
      aria-labelledby="project-edit-title"
    >
      <ModalTitle id="project-edit-title">프로젝트 정보 수정</ModalTitle>
      <ProjectNameInput
        autoFocus
        aria-label="프로젝트 이름"
        maxLength={PROJECT_NAME_MAX_LENGTH}
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setError("");
        }}
      />
      <ProjectNameInput
        aria-label="서비스 URL (선택)"
        placeholder={
          loaded
            ? "서비스 URL (선택, 예: https://example.com)"
            : "서비스 URL을 불러오는 중입니다."
        }
        disabled={!loaded}
        maxLength={SERVICE_URL_MAX_LENGTH}
        value={serviceUrl ?? ""}
        onChange={(event) => {
          setServiceUrl(event.target.value);
          setError("");
        }}
      />
      {(loadError || error) && (
        <ModalError role="alert">{loadError || error}</ModalError>
      )}
      {!loaded && loadError && (
        <SecondaryButton
          type="button"
          onClick={() => {
            setLoadError("");
            setReloadKey((key) => key + 1);
          }}
        >
          다시 불러오기
        </SecondaryButton>
      )}
      <ModalDescription align="left">
        이름과 서비스 URL만 바뀌고 API 키와 신청 분야는 그대로입니다.
      </ModalDescription>
      <ModalButtons>
        <PrimaryButton
          type="button"
          disabled={!trimmedName || !loaded || saving}
          onClick={save}
        >
          {saving ? "저장 중..." : "저장"}
        </PrimaryButton>
        <SecondaryButton
          type="button"
          disabled={saving}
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
  hasApiKey,
  keyPrefix,
  areas,
  onClose,
  onDelete,
}: {
  projectName: string;
  hasApiKey: boolean;
  keyPrefix: string | null;
  areas: string[];
  onClose: () => void;
  onDelete: () => void | boolean | Promise<void | boolean>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
    // Enter만 눌러 바로 삭제되지 않게 취소에 먼저 포커스
    cancelRef.current?.focus();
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
        {hasApiKey && (
          <>
            <br />
            지금 쓰는 키{keyPrefix && `(${keyPrefix})`}는 바로 쓸 수 없게 되고,
            다시 쓰려면 새 프로젝트로 신청해야 합니다.
          </>
        )}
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
          ref={cancelRef}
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

export function FieldCancelModal({
  projectName,
  fieldName,
  onClose,
  onConfirm,
}: {
  projectName: string;
  fieldName: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
    // Enter만 눌러 바로 취소되지 않게 닫기에 먼저 포커스
    closeRef.current?.focus();
  }, []);

  const handleConfirm = async () => {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await onConfirm();
      dialogRef.current?.close();
    } catch (caught: unknown) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "신청을 취소하지 못했습니다.",
      );
      setPending(false);
    }
  };

  return (
    <ModalDialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(event) => {
        if (pending) event.preventDefault();
      }}
      aria-labelledby="field-cancel-title"
    >
      <ModalTitle id="field-cancel-title">
        이 분야 신청을 취소할까요?
      </ModalTitle>
      <ModalDescription align="left">
        {projectName} · {fieldName} 신청이 취소됩니다. 다시 쓰려면 새로 신청해야
        합니다.
      </ModalDescription>
      <DeleteModalButtons>
        <DeleteConfirmButton
          type="button"
          disabled={pending}
          onClick={handleConfirm}
        >
          신청 취소
        </DeleteConfirmButton>
        <SecondaryButton
          ref={closeRef}
          type="button"
          disabled={pending}
          onClick={() => dialogRef.current?.close()}
        >
          닫기
        </SecondaryButton>
      </DeleteModalButtons>
      {error && <ModalError role="alert">{error}</ModalError>}
    </ModalDialog>
  );
}

export function ReissueConfirmModal({
  projectName,
  keyPrefix,
  areas,
  onClose,
  onConfirm,
}: {
  projectName: string;
  keyPrefix: string | null;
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
          지금 쓰는 키{keyPrefix && `(${keyPrefix})`}는 바로 쓸 수 없게 되고, 이
          키를 쓰는 서비스의 설정도 바꿔 주세요. 새 키는 재발급일부터 60일
          동안 쓸 수 있고, 다른 프로젝트의 키는 바뀌지 않습니다.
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
  apiKey,
  expiresAt,
  onClose,
}: {
  projectName: string;
  areas: string[];
  apiKey: string;
  expiresAt: string;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const keyRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(apiKey);
      setCopied(true);
      setCopyError("");
    } catch {
      // 복사에 실패하면 키 전체를 선택해 두어 직접 복사할 수 있게 함
      setCopied(false);
      setCopyError(
        "자동 복사에 실패했습니다. 선택된 키를 직접 복사해 주세요.",
      );
      const key = keyRef.current;
      if (key) {
        const range = document.createRange();
        range.selectNodeContents(key);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }
  };

  return (
    <SuccessDialog
      ref={dialogRef}
      onClose={onClose}
      // 옛 키는 이미 폐기돼서 이 창을 놓치면 키를 잃음. 복사하기 전에는 Esc로 닫지 않고 [확인]으로만 닫음.
      // cancel만 막으면 Esc를 두 번 누를 때 브라우저가 그냥 닫으므로 keydown도 막음
      onKeyDown={(event) => {
        if (event.key === "Escape" && !copied) event.preventDefault();
      }}
      onCancel={(event) => {
        if (!copied) event.preventDefault();
      }}
      aria-labelledby="api-key-success-title"
      aria-describedby="api-key-success-warning"
    >
      <h2 id="api-key-success-title">새 API 키가 발급되었습니다</h2>
      <p>
        {projectName} · 신청 분야:{" "}
        {areas.length > 0 ? areas.join(", ") : "없음"} (그대로) · 만료일{" "}
        {expiresAt}
      </p>
      <KeyRow>
        <code ref={keyRef}>{apiKey}</code>
        <CopyButton type="button" onClick={handleCopy}>
          {copied ? "복사됨" : "키 복사"}
        </CopyButton>
      </KeyRow>
      {copyError && <ModalError role="alert">{copyError}</ModalError>}
      <small id="api-key-success-warning">
        이 키는 지금만 전체가 표시되고, 마이페이지에서는 키 앞부분만
        보입니다. 키를 복사한 뒤 [확인]으로 닫아 주세요.
      </small>
      <ConfirmButton type="button" onClick={() => dialogRef.current?.close()}>
        확인
      </ConfirmButton>
    </SuccessDialog>
  );
}

export function RenewConfirmModal({
  projectName,
  keyPrefix,
  expiresAt,
  onClose,
  onConfirm,
}: {
  projectName: string;
  keyPrefix: string | null;
  expiresAt: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      title={`${projectName} 키를 갱신할까요?`}
      description={
        <>
          갱신하면 {projectName} 키{keyPrefix && `(${keyPrefix})`}의
          만료일(지금 {expiresAt})이 오늘부터 60일로 늘어납니다. 키 값과 신청
          분야는 그대로라 서비스 설정을 바꾸지 않아도 되고, 다른 프로젝트의
          키는 바뀌지 않습니다.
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
  expiresAt,
  onClose,
}: {
  projectName: string;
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
        {projectName} 키의 만료일이 {expiresAt}로 늘어났습니다. 키 값은
        그대로라 지금 쓰는 서비스에서 계속 쓸 수 있습니다.
      </p>
      <ConfirmButton type="button" onClick={() => dialogRef.current?.close()}>
        확인
      </ConfirmButton>
    </SuccessDialog>
  );
}

const SuccessDialog = styled.dialog`
  background: ${Xquare_theme.bg};
  border: 0;
  border-radius: 14px;
  box-shadow: 0 0 0 1px ${Xquare_theme.edge};
  color: ${Xquare_theme.text};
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
    color: ${Xquare_theme.textGray};
    font-size: 13px;
    margin: 0 0 14px;
  }

  small {
    color: ${Xquare_theme.dangerLabel};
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
    color: ${Xquare_theme.onCode};
    font-size: 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    user-select: all;
  }
`;

const CopyButton = styled.button`
  background: ${Xquare_theme.primary};
  border: 0;
  border-radius: 6px;
  color: ${Xquare_theme.onAccent};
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
  background: ${Xquare_theme.dangerFill};
  border-color: ${Xquare_theme.dangerFill};
  font-size: 15px;
  font-weight: 600;
  min-height: 44px;
  padding: 10px 24px;
`;

const ProjectNameInput = styled.input`
  border: 1px solid ${Xquare_theme.borderStrong};
  border-radius: 8px;
  box-sizing: border-box;
  color: ${Xquare_theme.text};
  font: inherit;
  font-size: 16px;
  outline: none;
  padding: 12px 14px;
  width: 100%;

  &:focus {
    border-color: ${Xquare_theme.primary};
  }

  /* 테두리 색만으로는 잘 안 보여 두께를 더함 */
  &:focus-visible {
    box-shadow: 0 0 0 1px ${Xquare_theme.primary};
  }
`;

const ModalButtons = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 30px;
`;

const ModalError = styled.p`
  color: ${Xquare_theme.danger};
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
  background: ${Xquare_theme.bg};
  border: 1px solid
    ${(props) =>
      props.selected ? Xquare_theme.primary : Xquare_theme.borderStrong};
  border-radius: 8px;
  color: ${Xquare_theme.text};
  cursor: pointer;
  display: flex;
  gap: 10px;
  min-height: 48px;
  padding: 8px 12px;
  text-align: left;

  ${(props) => props.$disabled && `
    background: ${Xquare_theme.surface};
    color: ${Xquare_theme.textQuiet};
    cursor: not-allowed;
    opacity: 0.72;
  `}

  span {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  small {
    color: ${Xquare_theme.textGray};
    font-size: 12px;
  }
`;

const AddFieldLevelTag = styled(Tag)`
  margin-left: auto;
`;

const AddFieldRadio = styled.input`
  accent-color: ${Xquare_theme.primary};
  flex: 0 0 auto;
`;

const ConfirmButton = styled.button`
  background: ${Xquare_theme.primary};
  border: 0;
  border-radius: 8px;
  color: ${Xquare_theme.onAccent};
  cursor: pointer;
  font-weight: 600;
  min-height: 44px;
  padding: 10px 24px;
`;
