"use client";

import { useEffect, useState } from "react";
import {
  AccountDetails,
  AccountRow,
  ActionButton,
  AddProjectButton,
  ApiKeyCell,
  CardActions,
  DangerButton,
  FieldMeta,
  InfoText,
  MyPageContainer,
  PageHeader,
  PageLead,
  PageNotes,
  PageTitle,
  ProjectCard,
  ProjectCardHeader,
  ProjectMeta,
  ProjectName,
  ProjectNameEdit,
  ProjectArea,
  ProjectList,
  ProjectSectionHeader,
  ProjectStack,
  ProjectTable,
  ProjectTableWrap,
  EmptyProjectNote,
  SectionTitle,
  StatusBadge,
  TableCell,
  TableHeader,
  TableRow,
  TextLink,
} from "./page-style";
import { CreateProjectModal } from "../apply/project-selector";
import {
  addStoredProject,
  getStoredProjects,
  hasStoredProjectList,
  removeStoredProject,
  renameStoredProject,
} from "../apply/project-storage";
import { EmailVerificationModal } from "../apply/email-verification-modal";
import {
  ProjectDeleteModal,
  ProjectNameEditModal,
  ApiKeySuccessModal,
  ReissueConfirmModal,
  RenewConfirmModal,
  RenewSuccessModal,
} from "./mypage-modal";
import { formatExpiry, renewedExpiry } from "./api-key-renew";

type Status = "approved" | "pending" | "rejected";

interface Area {
  name: string;
  description: string;
  status: Status;
  api: string;
  appliedAt: string;
}

interface Project {
  name: string;
  apiKey: string;
  issuedAt: string;
  // 키가 없으면 null. 남은 일수는 그릴 때 오늘 날짜로 계산함
  expiresAt: Date | null;
  areas: Area[];
}

const DEFAULT_PROJECT: Project = {
  name: "team-xquare",
  apiKey: "xq_test_8f3a••••a0c9",
  issuedAt: "2026-10-21 14:32",
  expiresAt: new Date(2026, 11, 20),
  areas: [
    {
      name: "동아리",
      description: "중간 · 조회 API 2개",
      status: "approved",
      api: "GET /clubs · GET /clubs/{clubId}",
      appliedAt: "2026-10-21 14:32",
    },
    {
      name: "일정",
      description: "중간 · 일정 조회 1개",
      status: "approved",
      api: "학교 통합 일정 조회",
      appliedAt: "2026-11-03 09:12",
    },
    {
      name: "학생",
      description: "제한 · 조회 API 2개",
      status: "pending",
      api: "GET /students · GET /students/{studentId}",
      appliedAt: "2026-11-19 16:40",
    },
  ],
};

const STATUS_LABELS: Record<Status, string> = {
  approved: "승인 완료",
  pending: "승인 대기",
  rejected: "반려",
};

export default function MyPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<string | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [reissueProject, setReissueProject] = useState<Project | null>(null);
  const [reissueVerificationProject, setReissueVerificationProject] =
    useState<Project | null>(null);
  const [reissuedProject, setReissuedProject] = useState<Project | null>(null);
  const [renewProject, setRenewProject] = useState<Project | null>(null);
  const [renewVerificationProject, setRenewVerificationProject] =
    useState<Project | null>(null);
  const [renewedProject, setRenewedProject] = useState<Project | null>(null);
  // 남은 일수 계산 기준. 화면을 열어 둔 채 날짜가 바뀌면 자정에 다시 계산함
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    const nextMidnight = new Date(today);
    nextMidnight.setHours(24, 0, 0, 0);
    const timer = window.setTimeout(
      () => setToday(new Date()),
      nextMidnight.getTime() - Date.now(),
    );
    return () => window.clearTimeout(timer);
  }, [today]);

  // 이메일 인증을 마치면 그 프로젝트 키의 만료일만 오늘부터 60일로 바꿈 (키 값 · 발급일은 그대로).
  // 지금 프로젝트는 목업이라 서버 id와 인증 토큰이 없어 화면에서만 바꾸고,
  // 마이페이지 연동(OPN-126) 때 renewProjectApiKey 응답의 expiresAt으로 바꿈
  const renewKey = (target: Project) => {
    const renewed = { ...target, expiresAt: renewedExpiry() };
    setProjects((current) =>
      current.map((project) =>
        project.name === target.name ? renewed : project,
      ),
    );
    setRenewedProject(renewed);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const storedProjects = getStoredProjects();
      const hasStoredProjects = hasStoredProjectList();
      const projectNames = hasStoredProjects
        ? storedProjects
        : [DEFAULT_PROJECT.name];
      if (!hasStoredProjects) addStoredProject(DEFAULT_PROJECT.name);
      setProjects(
        projectNames.map((name) =>
          name === DEFAULT_PROJECT.name
            ? { ...DEFAULT_PROJECT }
            : { name, apiKey: "", issuedAt: "", expiresAt: null, areas: [] },
        ),
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <MyPageContainer>
      <PageHeader>
        <PageTitle>마이페이지</PageTitle>
        <PageLead>전재준 · jaejun0210</PageLead>
      </PageHeader>

      <section aria-labelledby="account-title">
        <SectionTitle id="account-title">계정 정보</SectionTitle>
        <AccountDetails>
          <AccountRow>
            <dt>아이디</dt>
            <dd>jaejun0210</dd>
          </AccountRow>
          <AccountRow>
            <dt>이름</dt>
            <dd>전재준</dd>
          </AccountRow>
          <AccountRow>
            <dt>학교 이메일</dt>
            <dd>jaejun0210@dsm.hs.kr</dd>
          </AccountRow>
          <AccountRow>
            <dt>권한</dt>
            <dd>USER</dd>
          </AccountRow>
        </AccountDetails>
      </section>

      <ProjectArea>
        <section aria-labelledby="projects-title">
          <ProjectStack>
            <ProjectSectionHeader>
              <SectionTitle id="projects-title">
                내 프로젝트 {projects.length}개
              </SectionTitle>
              <CardActions>
                <AddProjectButton
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                >
                  + 프로젝트 만들기
                </AddProjectButton>
              </CardActions>
            </ProjectSectionHeader>

            {projects.length === 0 && (
              <EmptyProjectNote>
                아직 프로젝트가 없습니다. 위의 [+ 프로젝트 만들기]로 프로젝트를
                먼저 만들고, 프로젝트에서 [분야 추가]로 쓸 분야를 신청하세요.
                분야가 처음 승인되면 그 프로젝트의 API 키가 발급됩니다.
              </EmptyProjectNote>
            )}

            <ProjectList>
              {projects.map((project) => (
                <ProjectCard key={project.name}>
                  <ProjectCardHeader>
                    <ProjectName>
                      {project.name}{" "}
                      <ProjectNameEdit
                        href="#"
                        onClick={(event) => {
                          event.preventDefault();
                          setEditingProject(project.name);
                        }}
                      >
                        이름 수정
                      </ProjectNameEdit>
                    </ProjectName>
                    <CardActions>
                      <ActionButton type="button">분야 추가</ActionButton>
                      {project.apiKey && (
                        <>
                          <ActionButton
                            type="button"
                            onClick={() => setRenewProject(project)}
                          >
                            키 갱신
                          </ActionButton>
                          <ActionButton
                            type="button"
                            onClick={() => setReissueProject(project)}
                          >
                            키 재발급
                          </ActionButton>
                        </>
                      )}
                      <DangerButton
                        type="button"
                        onClick={() => setDeletingProject(project)}
                      >
                        프로젝트 삭제
                      </DangerButton>
                    </CardActions>
                  </ProjectCardHeader>

                  <ProjectMeta>
                    <FieldMeta>
                      <dt>API 키</dt>
                      <dd>
                        {project.apiKey ? (
                          <ApiKeyCell>{project.apiKey}</ApiKeyCell>
                        ) : (
                          "아직 없음 — 분야가 처음 승인되면 발급됩니다"
                        )}
                      </dd>
                    </FieldMeta>
                    {project.apiKey && (
                      <>
                        <FieldMeta>
                          <dt>발급일</dt>
                          <dd>{project.issuedAt}</dd>
                        </FieldMeta>
                        <FieldMeta>
                          <dt>만료일</dt>
                          <dd>
                            {project.expiresAt &&
                              formatExpiry(project.expiresAt, today)}
                          </dd>
                        </FieldMeta>
                      </>
                    )}
                  </ProjectMeta>

                  {project.areas.length > 0 && (
                    <ProjectTableWrap>
                      <ProjectTable>
                        <thead>
                          <TableRow>
                            <TableHeader>분야</TableHeader>
                            <TableHeader>상태</TableHeader>
                            <TableHeader>호출할 수 있는 API</TableHeader>
                            <TableHeader>신청일시</TableHeader>
                            <TableHeader>관리</TableHeader>
                          </TableRow>
                        </thead>
                        <tbody>
                          {project.areas.map((area) => (
                            <TableRow key={area.name}>
                              <TableCell>
                                <strong>{area.name}</strong>
                                <InfoText
                                  $rejected={area.status === "rejected"}
                                >
                                  {area.status === "rejected"
                                    ? "반려 · 사용 목적 보완 필요"
                                    : area.description}
                                </InfoText>
                              </TableCell>
                              <TableCell>
                                <StatusBadge $status={area.status}>
                                  {STATUS_LABELS[area.status]}
                                </StatusBadge>
                              </TableCell>
                              <TableCell>
                                <code>{area.api}</code>
                              </TableCell>
                              <TableCell>{area.appliedAt}</TableCell>
                              <TableCell>
                                {area.status === "approved" ? (
                                  <TextLink href="/api-test">
                                    API 테스트
                                  </TextLink>
                                ) : area.status === "pending" ? (
                                  <TextLink href="#">신청 취소</TextLink>
                                ) : (
                                  <TextLink href="#">다시 신청</TextLink>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </tbody>
                      </ProjectTable>
                    </ProjectTableWrap>
                  )}
                  {project.areas.length === 0 && (
                    <EmptyProjectNote>
                      아직 신청한 분야가 없습니다. 오른쪽 위 [분야 추가]로 이
                      프로젝트에서 쓸 분야를 신청하세요.
                    </EmptyProjectNote>
                  )}
                </ProjectCard>
              ))}
            </ProjectList>
          </ProjectStack>
        </section>

        {isCreateOpen && (
          <CreateProjectModal
            onClose={() => setIsCreateOpen(false)}
            onCreate={(name) => {
              if (projects.some((project) => project.name === name)) {
                return false;
              }
              if (!addStoredProject(name)) return false;
              setProjects((current) => [
                { name, apiKey: "", issuedAt: "", expiresAt: null, areas: [] },
                ...current,
              ]);
              return true;
            }}
          />
        )}

        {editingProject && (
          <ProjectNameEditModal
            projectName={editingProject}
            onClose={() => setEditingProject(null)}
            onSave={(name) => {
              if (!renameStoredProject(editingProject, name)) return false;
              setProjects((current) =>
                current.map((project) =>
                  project.name === editingProject
                    ? { ...project, name }
                    : project,
                ),
              );
              return true;
            }}
          />
        )}

        {deletingProject && (
          <ProjectDeleteModal
            projectName={deletingProject.name}
            apiKey={deletingProject.apiKey}
            areas={deletingProject.areas.map((area) => area.name)}
            onClose={() => setDeletingProject(null)}
            onDelete={() => {
              if (!removeStoredProject(deletingProject.name)) return false;
              setProjects((current) =>
                current.filter(
                  (project) => project.name !== deletingProject.name,
                ),
              );
              setDeletingProject(null);
              return true;
            }}
          />
        )}

        {reissueProject && (
          <ReissueConfirmModal
            projectName={reissueProject.name}
            apiKey={reissueProject.apiKey}
            areas={reissueProject.areas.map((area) => area.name)}
            onClose={() => setReissueProject(null)}
            onConfirm={() => {
              setReissueVerificationProject(reissueProject);
              setReissueProject(null);
            }}
          />
        )}

        {reissueVerificationProject && (
          <EmailVerificationModal
            category="restricted"
            mode="reissue"
            projectName={reissueVerificationProject.name}
            onClose={() => setReissueVerificationProject(null)}
            onVerify={() => {
              setReissuedProject(reissueVerificationProject);
              setReissueVerificationProject(null);
            }}
          />
        )}

        {reissuedProject && (
          <ApiKeySuccessModal
            projectName={reissuedProject.name}
            areas={reissuedProject.areas.map((area) => area.name)}
            onClose={() => setReissuedProject(null)}
          />
        )}

        {renewProject && (
          <RenewConfirmModal
            projectName={renewProject.name}
            expiresAt={
              renewProject.expiresAt
                ? formatExpiry(renewProject.expiresAt, today)
                : ""
            }
            onClose={() => setRenewProject(null)}
            onConfirm={() => {
              setRenewVerificationProject(renewProject);
              setRenewProject(null);
            }}
          />
        )}

        {renewVerificationProject && (
          <EmailVerificationModal
            category="restricted"
            mode="renew"
            projectName={renewVerificationProject.name}
            onClose={() => setRenewVerificationProject(null)}
            onVerify={() => renewKey(renewVerificationProject)}
          />
        )}

        {renewedProject && (
          <RenewSuccessModal
            projectName={renewedProject.name}
            apiKey={renewedProject.apiKey}
            expiresAt={
              renewedProject.expiresAt
                ? formatExpiry(renewedProject.expiresAt, today)
                : ""
            }
            onClose={() => setRenewedProject(null)}
          />
        )}

        {projects.length > 0 && (
          <PageNotes>
            <InfoText $noMargin>
              API 키는 프로젝트마다 하나이며, 발급할 때 한 번만 전체가
              표시됩니다. 유효기간은 60일입니다. 프로젝트의 [키 갱신]을 누르고
              학교 이메일 인증을 하면 그 프로젝트 키의 만료일이 오늘부터 60일로
              늘어나고, 키 값은 그대로입니다. 이미 만료된 키도 갱신할 수
              있습니다. 재발급하면 그 프로젝트의 키 값만 바뀝니다.
            </InfoText>
            <InfoText $noMargin>
              프로젝트마다 [분야 추가]로 다른 분야를 신청할 수 있습니다. 중간
              분야는 바로 쓸 수 있고, 제한 분야는 관리자가 승인한 뒤에 쓸 수
              있습니다. 반려되면 사유를 확인하고 다시 신청하세요.
            </InfoText>
          </PageNotes>
        )}
      </ProjectArea>
    </MyPageContainer>
  );
}
