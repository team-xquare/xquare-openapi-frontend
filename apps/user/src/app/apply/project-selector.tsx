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
import { Xquare_colors } from "../../styles/colors";
import { addStoredProject, getStoredProjects } from "./project-storage";

interface ProjectSelectorProps {
  value: string;
  onChange: (value: string, hasApiKey: boolean) => void;
}

interface ProjectOptionData {
  name: string;
  description: string;
  hasApiKey: boolean;
}

const PROJECTS: ProjectOptionData[] = [
  { name: "team-xquare", description: "키 있음 · 동아리, 일정", hasApiKey: true },
  { name: "dsm-timetable", description: "키 있음 · 일정", hasApiKey: true },
] as const;

const CreateProjectInput = styled.input<{ mypage?: boolean }>`
  border: 1px solid ${Xquare_colors.slate[400]};
  border-radius: 8px;
  color: ${Xquare_colors.slate[900]};
  font: inherit;
  font-size: ${({ mypage }) => (mypage ? "16px" : "15px")};
  outline: none;
  padding: ${({ mypage }) => (mypage ? "12px 14px" : "12px 16px")};
  width: 100%;

  &:focus {
    border-color: ${Xquare_colors.blue[500]};
  }

  &::placeholder {
    color: ${Xquare_colors.slate[400]};
  }
`;

const CreateProjectDescription = styled.p<{ mypage?: boolean }>`
  color: ${Xquare_colors.gray[600]};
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
  onCreate: (name: string) => void | boolean;
  context?: "apply" | "mypage";
}) {
  const mypage = context === "mypage";
  const Dialog = mypage ? ModalDialog : ContactDialog;
  const Title = mypage ? ModalTitle : ContactTitle;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleCreate = () => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    if (onCreate(trimmedName) === false) {
      setError("프로젝트를 저장하지 못했습니다. 다시 시도해주세요.");
      return;
    }
    dialogRef.current?.close("create");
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
          disabled={!name.trim()}
          onClick={handleCreate}
        >
          만들기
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
}: ProjectSelectorProps) {
  const [open, setOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [projects, setProjects] = useState([...PROJECTS]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const storedProjects = getStoredProjects();
      setProjects((current) => [
        ...current,
        ...storedProjects
          .filter((name) => !current.some((project) => project.name === name))
          .map((name) => ({
            name,
            description: "키 없음 · 분야 신청 필요",
            hasApiKey: false,
          })),
      ]);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <ProjectSelectorWrap>
        <ProjectTrigger
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          <ProjectTriggerName>{value}</ProjectTriggerName>
          <ProjectChevron open={open}>▾</ProjectChevron>
        </ProjectTrigger>
        {open && (
          <ProjectMenu role="listbox" aria-label="프로젝트 목록">
            {projects.map((project) => (
              <ProjectOption
                key={project.name}
                type="button"
                role="option"
                aria-selected={value === project.name}
                selected={value === project.name}
                onClick={() => {
                  onChange(project.name, project.hasApiKey);
                  setOpen(false);
                }}
              >
                <ProjectOptionName>
                  {project.name}
                  {value === project.name && <ProjectCheck>✓</ProjectCheck>}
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
            if (!addStoredProject(name)) return false;
            setProjects((current) =>
              current.some((project) => project.name === name)
                ? current
                : [
                    ...current,
                    {
                      name,
                      description: "키 없음 · 분야 신청 필요",
                      hasApiKey: false,
                    },
                  ],
            );
            onChange(name, false);
            return true;
          }}
        />
      )}
    </>
  );
}
