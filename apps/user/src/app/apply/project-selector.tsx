"use client";

import { useEffect, useRef, useState } from "react";
import {
  ContactDialog,
  ContactTitle,
  ModalDialog,
  ModalTitle,
  PrimaryButton,
  SecondaryButton,
} from "../../components/modal/modal-style";
import {
  ProjectCheck,
  ProjectChevron,
  ProjectMenu,
  ProjectOption,
  ProjectOptionDescription,
  ProjectOptionName,
  ProjectSelectorWrap,
  ProjectTrigger,
  ProjectTriggerName,
} from "./project-selector-style";
import styled from "@emotion/styled";
import { Xquare_theme } from "../../styles/colors";
import {
  createProject,
  fetchProjects,
  MAX_PROJECTS,
} from "../mypage/project-api";
import { api } from "@/lib/api";
import { ApiError } from "@xquare/api";

interface ProjectSelectorProps {
  value: string;
  onChange: (
    value: string,
    hasApiKey: boolean,
    projectId?: number,
    serviceUrl?: string,
  ) => void;
  // 로그아웃 상태에서 목록을 열려고 하면 목록 대신 부름 (로그인 안내)
  onLoginRequired?: () => void;
}

interface ProjectOptionData {
  name: string;
  description: string;
  hasApiKey: boolean;
  projectId?: number;
  serviceUrl?: string;
}

const CreateProjectInput = styled.input<{ mypage?: boolean }>`
  border: 1px solid ${Xquare_theme.borderStrong};
  border-radius: 8px;
  color: ${Xquare_theme.text};
  font: inherit;
  font-size: ${({ mypage }) => (mypage ? "16px" : "15px")};
  outline: none;
  padding: ${({ mypage }) => (mypage ? "12px 14px" : "12px 16px")};
  width: 100%;

  &:focus {
    border-color: ${Xquare_theme.primary};
  }

  /* 테두리 색만으로는 잘 안 보여 두께를 더함 */
  &:focus-visible {
    box-shadow: 0 0 0 1px ${Xquare_theme.primary};
  }

  &::placeholder {
    color: ${Xquare_theme.textGray};
  }
`;

const CreateProjectDescription = styled.p<{ mypage?: boolean }>`
  color: ${Xquare_theme.textGray};
  font-size: ${({ mypage }) => (mypage ? "14px" : "16px")};
  line-height: ${({ mypage }) => (mypage ? "1.45" : "1.5")};
  margin: ${({ mypage }) => (mypage ? "12px 0 0" : "16px 0 0")};
  text-align: left;
`;

const CreateProjectActions = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-start;
  margin-top: 24px;
`;

export function CreateProjectModal({
  onClose,
  onCreate,
  context = "apply",
}: {
  onClose: () => void;
  onCreate: (name: string) => void | boolean | Promise<void | boolean>;
  context?: "apply" | "mypage";
}) {
  const mypage = context === "mypage";
  const Dialog = mypage ? ModalDialog : ContactDialog;
  const Title = mypage ? ModalTitle : ContactTitle;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreate = async () => {
    const trimmedName = name.trim();
    if (!trimmedName || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await onCreate(trimmedName);
      if (result === false) {
        setError(
          "프로젝트를 만들지 못했습니다. 이미 있는 이름인지 확인해주세요.",
        );
        return;
      }
      dialogRef.current?.close("create");
    } catch (caught: unknown) {
      const code = caught instanceof ApiError ? caught.code : "";
      if (code === "PROJECT_LIMIT_EXCEEDED") {
        setError(
          `프로젝트는 ${MAX_PROJECTS}개까지 만들 수 있습니다. 쓰지 않는 프로젝트를 ${mypage ? "" : "마이페이지에서 "}삭제한 뒤 다시 만들어주세요.`,
        );
      } else if (code === "PROJECT_NAME_DUPLICATED") {
        setError(
          "프로젝트를 만들지 못했습니다. 이미 있는 이름인지 확인해주세요.",
        );
      } else {
        setError(
          "프로젝트를 만들지 못했습니다. 입력값을 확인하고 다시 시도해주세요.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <Dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="create-project-title"
    >
      <Title id="create-project-title">새 프로젝트 만들기</Title>
      <CreateProjectInput
        mypage={mypage}
        autoFocus
        aria-label="프로젝트 이름"
        placeholder="프로젝트 이름 (예: dsm-dorm)"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setError("");
        }}
        onKeyDown={(event) => {
          // 신청서 form 안에 렌더되므로 Enter가 신청 제출로 번지지 않게 막는다.
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            handleCreate();
          }
        }}
      />
      {error && (
        <CreateProjectDescription role="alert" mypage={mypage}>
          {error}
        </CreateProjectDescription>
      )}
      <CreateProjectDescription mypage={mypage}>
        {mypage
          ? "이름을 정하면 빈 프로젝트가 만들어집니다. 만든 뒤 [분야 추가]로 쓸 분야를 신청하면 이 프로젝트의 API 키가 바로 발급됩니다."
          : "이름을 정하면 빈 프로젝트가 만들어지고, 이 신청서의 프로젝트로 바로 선택됩니다. 이 분야를 신청하면 이 프로젝트의 첫 API 키가 발급됩니다."}
      </CreateProjectDescription>
      <CreateProjectActions>
        <PrimaryButton
          type="button"
          disabled={!name.trim() || isSubmitting}
          onClick={handleCreate}
        >
          {isSubmitting ? "만드는 중..." : "만들기"}
        </PrimaryButton>
        <SecondaryButton
          type="button"
          onClick={() => dialogRef.current?.close("cancel")}
        >
          취소
        </SecondaryButton>
      </CreateProjectActions>
    </Dialog>
  );
}

export function ProjectSelector({
  value,
  onChange,
  onLoginRequired,
}: ProjectSelectorProps) {
  const [open, setOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const [projects, setProjects] = useState<ProjectOptionData[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    valueRef.current = value;
    onChangeRef.current = onChange;
  }, [onChange, value]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    // 로그아웃 상태면 목록 API가 401만 주므로 부르지 않음
    if (!api.auth.isLoggedIn()) return;
    const controller = new AbortController();

    fetchProjects(controller.signal)
      .then((remoteProjects) => {
        setLoadError(false);
        setProjects(
          remoteProjects.map((project) => ({
            name: project.name,
            description: project.apiKey
              ? "키 있음 · 신청 분야 사용 가능"
              : "키 없음 · 분야 신청 필요",
            hasApiKey: Boolean(project.apiKey),
            projectId: project.projectId,
            serviceUrl: project.serviceUrl ?? undefined,
          })),
        );
        const selectedProject = remoteProjects.find(
          (project) => project.name === valueRef.current,
        );
        if (selectedProject) {
          onChangeRef.current(
            selectedProject.name,
            Boolean(selectedProject.apiKey),
            selectedProject.projectId,
            selectedProject.serviceUrl ?? undefined,
          );
        }
      })
      .catch(() => {
        setLoadError(true);
        setProjects([]);
      });

    return () => controller.abort();
  }, [reloadKey]);

  // 방향키 · Home · End로 목록 항목 사이를 옮겨 다님
  const moveFocus = (key: string) => {
    const options = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    );
    if (options.length === 0) return;
    const last = options.length - 1;
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    let next = key === "End" ? last : 0;
    if (key === "ArrowDown" && index >= 0 && index < last) next = index + 1;
    if (key === "ArrowUp") next = index > 0 ? index - 1 : last;
    options[next].focus();
  };

  // 항목을 고르면 포커스를 다시 선택 버튼으로 돌려 문서 맨 앞으로 튀지 않게 함
  const closeMenu = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <>
      <ProjectSelectorWrap ref={wrapRef}>
        <ProjectTrigger
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          onClick={() => {
            if (onLoginRequired && !api.auth.isLoggedIn()) {
              onLoginRequired();
              return;
            }
            setOpen((current) => !current);
          }}
          onKeyDown={(event) => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            if (onLoginRequired && !api.auth.isLoggedIn()) return;
            event.preventDefault();
            setOpen(true);
            // 목록이 그려진 뒤 첫 항목(위 방향키면 마지막 항목)으로 옮김
            const key = event.key === "ArrowDown" ? "Home" : "End";
            requestAnimationFrame(() => moveFocus(key));
          }}
        >
          <ProjectTriggerName>{value || "프로젝트를 선택해 주세요"}</ProjectTriggerName>
          <ProjectChevron open={open} aria-hidden="true">
            ▾
          </ProjectChevron>
        </ProjectTrigger>
        {open && (
          <ProjectMenu
            ref={menuRef}
            role="group"
            aria-label="프로젝트 목록"
            onKeyDown={(event) => {
              if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
                return;
              }
              event.preventDefault();
              moveFocus(event.key);
            }}
          >
            {loadError && (
              <ProjectOption
                type="button"
                onClick={() => {
                  setLoadError(false);
                  setReloadKey((key) => key + 1);
                  // 누른 항목이 사라지므로 포커스를 선택 버튼으로 돌림
                  triggerRef.current?.focus();
                }}
              >
                <ProjectOptionName>프로젝트를 불러오지 못했습니다.</ProjectOptionName>
                <ProjectOptionDescription>
                  다시 시도하려면 여기를 눌러주세요.
                </ProjectOptionDescription>
              </ProjectOption>
            )}
            {projects.map((project) => (
              <ProjectOption
                key={project.name}
                type="button"
                aria-current={value === project.name ? "true" : undefined}
                selected={value === project.name}
                onClick={() => {
                  onChange(
                    project.name,
                    project.hasApiKey,
                    project.projectId,
                    project.serviceUrl,
                  );
                  closeMenu();
                }}
              >
                <ProjectOptionName>
                  {project.name}
                  {value === project.name && (
                    <ProjectCheck aria-hidden="true">✓</ProjectCheck>
                  )}
                </ProjectOptionName>
                <ProjectOptionDescription>
                  {project.description}
                </ProjectOptionDescription>
              </ProjectOption>
            ))}
            <ProjectOption
              type="button"
              onClick={() => {
                setOpen(false);
                setIsCreateOpen(true);
              }}
            >
              <ProjectOptionName>+ 새 프로젝트 만들기</ProjectOptionName>
              <ProjectOptionDescription>
                이름을 정하면 신청할 때 새 키가 발급됩니다
              </ProjectOptionDescription>
            </ProjectOption>
          </ProjectMenu>
        )}
      </ProjectSelectorWrap>
      {isCreateOpen && (
        <CreateProjectModal
          onClose={() => setIsCreateOpen(false)}
          onCreate={(name) => {
            if (projects.some((project) => project.name === name)) return false;
            return createProject({ name }).then((created) => {
              setProjects((current) =>
                current.some((project) => project.name === name)
                  ? current
                  : [
                      ...current,
                      {
                        name,
                        description: "키 없음 · 분야 신청 필요",
                        hasApiKey: false,
                        projectId: created.projectId,
                        serviceUrl: created.serviceUrl,
                      },
                    ],
              );
              onChange(name, false, created.projectId, created.serviceUrl);
            });
          }}
        />
      )}
    </>
  );
}
