"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Tag } from "../../components/tag";
import { apiTestHref, withRequiredQuery } from "../api-test-content";
import {
  ActionButton,
  AddProjectButton,
  AreaName,
  CardActions,
  DangerButton,
  FieldMeta,
  InfoText,
  KeyPrefix,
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
  RejectReasonText,
  EmptyProjectNote,
  ExpiredText,
  ExpiringText,
  SectionTitle,
  TableCell,
  TableHeader,
  TableRow,
  TextButton,
  TextLink,
} from "./page-style";
import { MyInfoDetails, myInfoLead, useMyInfo } from "./my-info";
import { CreateProjectModal } from "../apply/project-selector";
import { ApiError } from "@xquare/api";
import { EmailVerificationModal } from "../apply/email-verification-modal";
import {
  FieldCancelModal,
  ProjectDeleteModal,
  ProjectNameEditModal,
  ApiKeySuccessModal,
  ReissueConfirmModal,
  RenewConfirmModal,
  RenewSuccessModal,
  AddFieldModal,
} from "./mypage-modal";
import {
  daysUntil,
  formatExpiry,
  renewErrorMessage,
  renewProjectApiKey,
  reissueProjectApiKey,
} from "./api-key-renew";
import {
  cancelProjectField,
  createProject,
  deleteProject,
  fetchProjects,
  MAX_PROJECTS,
  type Area,
  type Level,
  type Project,
  type Status,
} from "./project-api";

const STATUS_LABELS: Record<Status, string> = {
  approved: "승인 완료",
  pending: "승인 대기",
  rejected: "반려",
};

const LEVEL_LABELS: Record<Level, string> = {
  public: "공개",
  school: "교내",
  restricted: "제한",
};

const FIELD_CATEGORIES: Record<string, string> = {
  CLUB: "club",
  MEAL: "meal",
  SCHEDULE: "schedule",
  STUDENT: "student",
  TEACHER: "teacher",
  STUDY_SUPERVISOR: "supervisor",
  SUPERVISOR: "supervisor",
};

// [API 테스트]가 분야의 목록 API로 요청 칸을 채워 열도록 함. 모르는 분야는 그냥 API 테스트로 감
const FIELD_API_TEST_PATHS: Record<string, string> = {
  CLUB: "/clubs",
  MEAL: "/meals",
  SCHEDULE: "/schedules",
  STUDENT: "/students",
  TEACHER: "/teachers",
  TIMETABLE: "/timetables",
  STUDY_SUPERVISOR: "/study-supervisors",
  SUPERVISOR: "/study-supervisors",
};

const apiTestHrefFor = (field: string) => {
  const path = FIELD_API_TEST_PATHS[field];
  return path ? apiTestHref("GET", withRequiredQuery(path)) : "/api-test";
};

// 신청서가 있는 분야(FIELD_CATEGORIES)만 부름. 시간표처럼 없는 분야는 다시 신청 링크를 두지 않음
const reapplyHref = (project: Project, area: Area) =>
  `/apply/${FIELD_CATEGORIES[area.field]}?reapply=true&project=${encodeURIComponent(project.name)}&projectId=${String(project.projectId ?? "")}&serviceUrl=${encodeURIComponent(project.serviceUrl ?? "")}`;

const toExpiryDate = (value: string) => {
  const dateText = value.split(" (")[0].replace(" ", "T");
  const date = new Date(dateText);
  return Number.isNaN(date.getTime()) ? null : date;
};

// today는 자정에만 바뀌는 상태값. 만료 시각이 지나도 표시는 다음 자정(또는 새로고침) 뒤에 바뀜
const isExpired = (value: string, today: Date) => {
  const date = toExpiryDate(value);
  return date !== null && date.getTime() < today.getTime();
};

// 만료까지 이만큼 남으면 미리 알림
const EXPIRY_WARNING_DAYS = 7;

const isExpiringSoon = (value: string, today: Date) => {
  const date = toExpiryDate(value);
  return (
    date !== null &&
    date.getTime() >= today.getTime() &&
    daysUntil(date, today) <= EXPIRY_WARNING_DAYS
  );
};

const formatProjectExpiry = (value: string, today: Date) => {
  const date = toExpiryDate(value);
  return date ? formatExpiry(date, today) : value;
};

export default function MyPage() {
  const myInfo = useMyInfo();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [cancelTarget, setCancelTarget] = useState<{
    projectId: number;
    projectName: string;
    area: Area;
  } | null>(null);
  const [reissueProject, setReissueProject] = useState<Project | null>(null);
  const [reissueVerificationProject, setReissueVerificationProject] =
    useState<Project | null>(null);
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

  const [reissuedKey, setReissuedKey] = useState<{
    project: Project;
    apiKey: string;
    expiresAt: string;
  } | null>(null);
  const [addFieldProject, setAddFieldProject] = useState<Project | null>(null);
  const router = useRouter();
  // 재발급 요청 순번. 더 나중에 시작한 재발급이 먼저 반영됐다면 늦게 온 이전 응답(폐기된 키)은 무시함
  const reissueSeqRef = useRef(0);
  const appliedReissueSeqRef = useRef(0);
  // 만들어서 5개가 차면 버튼이 꺼져 포커스가 사라지므로, 창이 닫힌 뒤 제한 안내로 옮김
  const limitNoteRef = useRef<HTMLParagraphElement>(null);
  const focusLimitNoteRef = useRef(false);
  const atProjectLimit =
    !isLoading && !loadError && projects.length >= MAX_PROJECTS;

  useEffect(() => {
    if (isCreateOpen || !focusLimitNoteRef.current) return;
    focusLimitNoteRef.current = false;
    limitNoteRef.current?.focus();
  }, [isCreateOpen, atProjectLimit]);

  const loadProjects = useCallback(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setLoadError(false);

    fetchProjects(controller.signal)
      .then((projects) => {
        setProjects(projects);
        setLoadError(false);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setLoadError(true);
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadProjects(), 0);
    return () => window.clearTimeout(timer);
  }, [loadProjects]);

  // 이메일 인증을 마치면 서버가 그 프로젝트 키의 만료일만 새로 정함 (키 값 · 발급일은 그대로)
  const renewKey = async (target: Project, emailVerifiedToken: string) => {
    if (target.projectId === undefined) {
      throw new Error(
        "프로젝트 정보를 찾지 못했습니다. 새로고침한 뒤 다시 시도해 주세요.",
      );
    }
    try {
      const result = await renewProjectApiKey(
        target.projectId,
        emailVerifiedToken,
      );
      setRenewedProject({ ...target, expiresAt: result.expiresAt });
      void loadProjects();
    } catch (error) {
      throw error instanceof ApiError
        ? new ApiError(error.status, error.code, renewErrorMessage(error))
        : new Error(renewErrorMessage(error));
    }
  };

  // 재발급 응답의 키 원문은 이 state에만 두고, 확인 모달을 닫으면 지움
  const reissueKey = async (target: Project, emailVerifiedToken: string) => {
    if (target.projectId === undefined) {
      throw new Error(
        "프로젝트 정보를 찾지 못했습니다. 새로고침한 뒤 다시 시도해 주세요.",
      );
    }
    const requestSeq = ++reissueSeqRef.current;
    try {
      const result = await reissueProjectApiKey(
        target.projectId,
        emailVerifiedToken,
      );
      if (requestSeq < appliedReissueSeqRef.current) return;
      appliedReissueSeqRef.current = requestSeq;
      setReissuedKey({
        project: target,
        apiKey: result.apiKey,
        expiresAt: result.expiresAt,
      });
      void loadProjects();
    } catch (error) {
      throw error instanceof ApiError
        ? new ApiError(
            error.status,
            error.code,
            renewErrorMessage(error, "재발급"),
          )
        : new Error(renewErrorMessage(error, "재발급"));
    }
  };

  return (
    <MyPageContainer>
      <PageHeader>
        <PageTitle>마이페이지</PageTitle>
        <PageLead>{myInfoLead(myInfo)}</PageLead>
      </PageHeader>

      <section aria-labelledby="account-title">
        <SectionTitle id="account-title">계정 정보</SectionTitle>
        <MyInfoDetails state={myInfo} />
      </section>

      <ProjectArea>
        <section aria-labelledby="projects-title">
          <ProjectStack>
            <ProjectSectionHeader>
              <SectionTitle id="projects-title">
                내 프로젝트
                {isLoading ? "" : ` ${projects.length}/${MAX_PROJECTS}개`}
              </SectionTitle>
              <CardActions>
                <AddProjectButton
                  type="button"
                  disabled={isLoading || loadError || atProjectLimit}
                  aria-describedby={
                    atProjectLimit ? "project-limit-note" : undefined
                  }
                  onClick={() => setIsCreateOpen(true)}
                >
                  + 프로젝트 만들기
                </AddProjectButton>
              </CardActions>
            </ProjectSectionHeader>

            {atProjectLimit && (
              <EmptyProjectNote
                id="project-limit-note"
                ref={limitNoteRef}
                tabIndex={-1}
              >
                프로젝트는 {MAX_PROJECTS}개까지 만들 수 있습니다. 새로 만들려면
                쓰지 않는 프로젝트를 먼저 삭제해주세요.
              </EmptyProjectNote>
            )}

            {isLoading && (
              <EmptyProjectNote>프로젝트를 불러오는 중입니다.</EmptyProjectNote>
            )}

            {!isLoading && loadError && (
              <EmptyProjectNote>
                프로젝트를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.
                <ActionButton type="button" onClick={() => void loadProjects()}>
                  다시 불러오기
                </ActionButton>
              </EmptyProjectNote>
            )}

            {!isLoading && !loadError && projects.length === 0 && (
              <EmptyProjectNote>
                아직 프로젝트가 없습니다. 위의 [+ 프로젝트 만들기]로 프로젝트를
                먼저 만들고, 프로젝트에서 [분야 추가]로 쓸 분야를 신청하세요.
                분야를 처음 신청하면 그 프로젝트의 API 키가 바로 발급됩니다.
              </EmptyProjectNote>
            )}

            <ProjectList>
              {projects.map((project) => (
                <ProjectCard key={project.name}>
                  <ProjectCardHeader>
                    <ProjectName>
                      {project.name}
                      {project.projectId !== undefined && (
                        <ProjectNameEdit
                          type="button"
                          onClick={() => setEditingProject(project)}
                        >
                          수정
                        </ProjectNameEdit>
                      )}
                    </ProjectName>
                    <CardActions>
                      <ActionButton
                        type="button"
                        onClick={() => setAddFieldProject(project)}
                      >
                        분야 추가
                      </ActionButton>
                      {project.keyIssued && (
                        <>
                          <ActionButton
                            type="button"
                            disabled={myInfo.kind !== "loaded"}
                            title={
                              myInfo.kind === "loaded"
                                ? undefined
                                : "계정 정보를 불러온 뒤 쓸 수 있습니다."
                            }
                            onClick={() => setRenewProject(project)}
                          >
                            키 갱신
                          </ActionButton>
                          <ActionButton
                            type="button"
                            disabled={myInfo.kind !== "loaded"}
                            title={
                              myInfo.kind === "loaded"
                                ? undefined
                                : "계정 정보를 불러온 뒤 쓸 수 있습니다."
                            }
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
                        {project.keyIssued ? (
                          <>
                            {project.keyPrefix ? (
                              <KeyPrefix>{project.keyPrefix}</KeyPrefix>
                            ) : (
                              "발급됨"
                            )}{" "}
                            · 키 전체는 발급 · 재발급할 때만 보입니다
                            (잃어버리면 키 재발급)
                          </>
                        ) : (
                          "아직 없음 — 분야를 처음 신청하면 발급됩니다"
                        )}
                      </dd>
                    </FieldMeta>
                    {project.keyIssued && (
                      <>
                        <FieldMeta>
                          <dt>발급일</dt>
                          <dd>{project.issuedAt}</dd>
                        </FieldMeta>
                        <FieldMeta>
                          <dt>만료일</dt>
                          <dd>
                            {isExpired(project.expiresAt, today) ? (
                              <>
                                <ExpiredText>
                                  {formatProjectExpiry(project.expiresAt, today)}
                                </ExpiredText>
                                <InfoText $rejected>
                                  키가 만료됐어요. 키 갱신을 눌러 다시 쓸 수
                                  있어요
                                </InfoText>
                              </>
                            ) : isExpiringSoon(project.expiresAt, today) ? (
                              <>
                                <ExpiringText>
                                  {formatProjectExpiry(project.expiresAt, today)}
                                </ExpiringText>
                                <InfoText>
                                  곧 만료돼요. 키 갱신을 누르면 오늘부터 60일로
                                  늘어나요
                                </InfoText>
                              </>
                            ) : (
                              project.expiresAt &&
                              formatProjectExpiry(project.expiresAt, today)
                            )}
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
                                <AreaName>
                                  <strong>{area.name}</strong>
                                  {area.level && (
                                    <Tag $tone={area.level}>
                                      {LEVEL_LABELS[area.level]}
                                    </Tag>
                                  )}
                                </AreaName>
                                {area.status === "rejected" &&
                                area.rejectReason ? (
                                  <RejectReasonText
                                    $rejected
                                    title={area.rejectReason}
                                  >
                                    반려 사유: {area.rejectReason}
                                  </RejectReasonText>
                                ) : (
                                  <InfoText
                                    $rejected={area.status === "rejected"}
                                  >
                                    {area.status === "rejected"
                                      ? "반려 · 사용 목적 보완 필요"
                                      : area.description}
                                  </InfoText>
                                )}
                              </TableCell>
                              <TableCell>
                                {/* 승인됐어도 키가 만료되면 호출할 수 없음. 갱신은 카드 위 [키 갱신]으로 */}
                                {area.status === "approved" &&
                                isExpired(project.expiresAt, today) ? (
                                  <Tag $tone="rejected">키 만료</Tag>
                                ) : (
                                  <Tag $tone={area.status}>
                                    {STATUS_LABELS[area.status]}
                                  </Tag>
                                )}
                              </TableCell>
                              <TableCell>
                                <code>{area.api}</code>
                              </TableCell>
                              <TableCell>{area.appliedAt}</TableCell>
                              <TableCell>
                                {area.status === "approved" ? (
                                  // 키가 만료되면 호출할 수 없어 API 테스트 링크를 숨김
                                  !isExpired(project.expiresAt, today) && (
                                    <TextLink href={apiTestHrefFor(area.field)}>
                                      API 테스트
                                    </TextLink>
                                  )
                                ) : area.status === "pending" ? (
                                  <TextButton
                                    type="button"
                                    disabled={project.projectId === undefined}
                                    onClick={() => {
                                      if (project.projectId === undefined)
                                        return;
                                      setCancelTarget({
                                        projectId: project.projectId,
                                        projectName: project.name,
                                        area,
                                      });
                                    }}
                                  >
                                    신청 취소
                                  </TextButton>
                                ) : FIELD_CATEGORIES[area.field] ? (
                                  <TextLink
                                    href={reapplyHref(project, area)}
                                  >
                                    다시 신청
                                  </TextLink>
                                ) : null}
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
            context="mypage"
            onClose={() => setIsCreateOpen(false)}
            onCreate={async (name) => {
              const created = await createProject({ name });
              focusLimitNoteRef.current = projects.length + 1 >= MAX_PROJECTS;
              setProjects((current) => [
                {
                  projectId: created.projectId,
                  name: created.name,
                  serviceUrl: created.serviceUrl,
                  keyIssued: false,
                  keyPrefix: null,
                  issuedAt: created.issuedAt ?? "",
                  expiresAt: created.expiresAt ?? "",
                  areas: [],
                },
                ...current,
              ]);
            }}
          />
        )}

        {addFieldProject && (
          <AddFieldModal
            projectName={addFieldProject.name}
            hasApiKey={addFieldProject.keyIssued}
            areas={addFieldProject.areas.map((area) => ({
              field: area.field,
              status: area.status,
            }))}
            onClose={() => setAddFieldProject(null)}
            onApply={(field) => {
              setAddFieldProject(null);
              const category = FIELD_CATEGORIES[field];
              if (!category) return;
              const rejected = addFieldProject.areas.find(
                (area) => area.field === field && area.status === "rejected",
              );
              if (rejected) {
                router.push(reapplyHref(addFieldProject, rejected));
                return;
              }
              router.push(
                `/apply/${category}?project=${encodeURIComponent(addFieldProject.name)}&projectId=${String(addFieldProject.projectId ?? "")}&serviceUrl=${encodeURIComponent(addFieldProject.serviceUrl ?? "")}`,
              );
            }}
          />
        )}

        {editingProject?.projectId !== undefined && (
          <ProjectNameEditModal
            projectId={editingProject.projectId}
            projectName={editingProject.name}
            serviceUrl={editingProject.serviceUrl}
            otherProjectNames={projects
              .filter(
                (project) => project.projectId !== editingProject.projectId,
              )
              .map((project) => project.name)}
            onClose={() => setEditingProject(null)}
            onSaved={() => void loadProjects()}
          />
        )}

        {cancelTarget && (
          <FieldCancelModal
            projectName={cancelTarget.projectName}
            fieldName={cancelTarget.area.name}
            onClose={() => setCancelTarget(null)}
            onConfirm={async () => {
              try {
                await cancelProjectField(
                  cancelTarget.projectId,
                  cancelTarget.area.field,
                );
              } catch (caught: unknown) {
                // 이미 대기 상태가 아니거나 없는 분야면 목록이 오래된 것이니 새로 불러오고 닫음
                if (
                  caught instanceof ApiError &&
                  (caught.status === 409 || caught.status === 404)
                ) {
                  void loadProjects();
                  setCancelTarget(null);
                  return;
                }
                throw caught;
              }
              void loadProjects();
            }}
          />
        )}

        {deletingProject && (
          <ProjectDeleteModal
            projectName={deletingProject.name}
            hasApiKey={deletingProject.keyIssued}
            keyPrefix={deletingProject.keyPrefix}
            areas={deletingProject.areas.map((area) => area.name)}
            onClose={() => setDeletingProject(null)}
            onDelete={async () => {
              if (deletingProject.projectId === undefined) {
                setProjects((current) =>
                  current.filter(
                    (project) => project.name !== deletingProject.name,
                  ),
                );
                setDeletingProject(null);
                return;
              }

              await deleteProject(deletingProject.projectId);
              setProjects((current) =>
                current.filter(
                  (project) => project.projectId !== deletingProject.projectId,
                ),
              );
              setDeletingProject(null);
            }}
          />
        )}

        {reissueProject && (
          <ReissueConfirmModal
            projectName={reissueProject.name}
            keyPrefix={reissueProject.keyPrefix}
            onClose={() => setReissueProject(null)}
            areas={reissueProject.areas.map((area) => area.name)}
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
            email={myInfo.kind === "loaded" ? myInfo.info.email : ""}
            onClose={() => setReissueVerificationProject(null)}
            onVerify={(emailVerifiedToken) =>
              reissueKey(reissueVerificationProject, emailVerifiedToken)
            }
          />
        )}

        {reissuedKey && (
          <ApiKeySuccessModal
            projectName={reissuedKey.project.name}
            areas={reissuedKey.project.areas.map((area) => area.name)}
            apiKey={reissuedKey.apiKey}
            expiresAt={formatProjectExpiry(reissuedKey.expiresAt, today)}
            onClose={() => setReissuedKey(null)}
          />
        )}

        {renewProject && (
          <RenewConfirmModal
            projectName={renewProject.name}
            keyPrefix={renewProject.keyPrefix}
            expiresAt={
              renewProject.expiresAt
                ? formatProjectExpiry(renewProject.expiresAt, today)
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
            email={myInfo.kind === "loaded" ? myInfo.info.email : ""}
            onClose={() => setRenewVerificationProject(null)}
            onVerify={(emailVerifiedToken) =>
              renewKey(renewVerificationProject, emailVerifiedToken)
            }
          />
        )}

        {renewedProject && (
          <RenewSuccessModal
            projectName={renewedProject.name}
            expiresAt={
              renewedProject.expiresAt
                ? formatProjectExpiry(renewedProject.expiresAt, today)
                : ""
            }
            onClose={() => setRenewedProject(null)}
          />
        )}

        {projects.length > 0 && (
          <PageNotes>
            <InfoText $noMargin>
              API 키는 프로젝트마다 하나이고, 발급할 때 한 번만 전체가
              보입니다. 유효기간은 60일이며, [키 갱신]으로 학교 이메일을
              인증하면 키 값은 그대로 두고 오늘부터 60일로 늘어납니다.
              [키 재발급]은 새 키로 바꾸고 지금 키는 바로 쓸 수 없게 합니다.
            </InfoText>
            <InfoText $noMargin>
              교내 분야는 이메일 인증 후 자동 승인되고, 제한 분야는 관리자
              승인 뒤에 쓸 수 있습니다. 반려되면 사유를 확인하고 다시
              신청하세요.
            </InfoText>
          </PageNotes>
        )}
      </ProjectArea>
    </MyPageContainer>
  );
}
