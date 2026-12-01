"use client";

import { useEffect, useRef, useState } from "react";
import {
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
import { createProject, fetchProjects } from "../mypage/project-api";

interface ProjectSelectorProps {
  value: string;
  onChange: (
    value: string,
    hasApiKey: boolean,
    projectId?: number,
    serviceUrl?: string,
  ) => void;
}

interface ProjectOptionData {
  name: string;
  description: string;
  hasApiKey: boolean;
  projectId?: number;
  serviceUrl?: string;
}

const PROJECTS: ProjectOptionData[] = [
  {
    name: "team-xquare",
    description: "키 있음 · 동아리, 일정",
    hasApiKey: true,
  },
  { name: "dsm-timetable", description: "키 있음 · 일정", hasApiKey: true },
] as const;

const CreateProjectInput = styled.input`
  border: 1px solid ${Xquare_colors.slate[400]};
  border-radius: 8px;
  color: ${Xquare_colors.slate[900]};
  font: inherit;
  font-size: 16px;
  outline: none;
  padding: 12px 14px;
  width: 100%;

  &:focus {
    border-color: ${Xquare_colors.blue[500]};
  }

  &::placeholder {
    color: ${Xquare_colors.slate[400]};
  }
`;

const CreateProjectDescription = styled.p`
  color: ${Xquare_colors.gray[600]};
  font-size: 14px;
  line-height: 1.45;
  margin: 12px 0 0;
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
}: {
  onClose: () => void;
  onCreate: (name: string) => void | boolean | Promise<void | boolean>;
}) {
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
    } catch {
      setError(
        "프로젝트를 만들지 못했습니다. 입력값을 확인하고 다시 시도해주세요.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <ModalDialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="create-project-title"
    >
      <ModalTitle id="create-project-title">새 프로젝트 만들기</ModalTitle>
      <CreateProjectInput
        autoFocus
        aria-label="프로젝트 이름"
        placeholder="프로젝트 이름 (예: dsm-dorm)"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setError("");
        }}
      />
      {error && (
        <CreateProjectDescription role="alert">
          {error}
        </CreateProjectDescription>
      )}
      <CreateProjectDescription>
        이름을 정하면 빈 프로젝트가 만들어집니다. 만든 뒤 [분야 추가]로 쓸
        분야를 신청하면 이 프로젝트의 API 키가 바로 발급됩니다.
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
    </ModalDialog>
  );
}

export function ProjectSelector({ value, onChange }: ProjectSelectorProps) {
  const [open, setOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const [projects, setProjects] = useState<ProjectOptionData[]>(() => [
    ...PROJECTS,
    ...getStoredProjects()
      .filter((name) => !PROJECTS.some((project) => project.name === name))
      .map((name) => ({
        name,
        description: "키 없음 · 분야 신청 필요",
        hasApiKey: false,
      })),
  ]);

  useEffect(() => {
    valueRef.current = value;
    onChangeRef.current = onChange;
  }, [onChange, value]);

  useEffect(() => {
    const controller = new AbortController();

    fetchProjects(controller.signal)
      .then((remoteProjects) => {
        const remoteByName = new Map(
          remoteProjects.map((project) => [project.name, project]),
        );
        setProjects((current) =>
          current.map((project) => {
            const remoteProject = remoteByName.get(project.name);
            if (!remoteProject) return project;
            const hasApiKey = Boolean(remoteProject.apiKey);
            return {
              ...project,
              projectId: remoteProject.projectId,
              serviceUrl: remoteProject.serviceUrl,
              description: hasApiKey
                ? "키 있음 · 신청 분야 사용 가능"
                : "키 없음 · 분야 신청 필요",
              hasApiKey,
            };
          }),
        );
        const selectedProject = remoteProjects.find(
          (project) => project.name === valueRef.current,
        );
        if (selectedProject) {
          onChangeRef.current(
            selectedProject.name,
            Boolean(selectedProject.apiKey),
            selectedProject.projectId,
            selectedProject.serviceUrl,
          );
        }
      })
      .catch(() => {
        // Keep the local fallback list when the project API is unavailable.
      });

    return () => controller.abort();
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
                  onChange(
                    project.name,
                    project.hasApiKey,
                    project.projectId,
                    project.serviceUrl,
                  );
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
            return createProject({ name }).then((created) => {
              addStoredProject(name);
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
