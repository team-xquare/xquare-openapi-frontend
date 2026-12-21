"use client";

import { useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DetailLink,
  DetailView,
  EMPTY_VALUE,
  useDetail,
} from "@/components/detail-view";
import { fetchTeacher } from "@/lib/teachers-api";
import { DetailRow } from "../../usage-log/[id]/page-style";
import { DeleteTeacherModal } from "../delete-teacher-modal";
import { LeaderTag, NameCell } from "../page-style";
import {
  TEACHER_POSITION_LABELS,
  TEACHER_SUBJECT_LABELS,
  formatHomeroom,
} from "../teacher-content";

export function TeacherDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { data: teacher, status, retry } = useDetail({
    id,
    valid: /^\d+$/.test(id),
    load: fetchTeacher,
    fallbackMessage: "교직원을 불러오지 못했습니다.",
  });

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 열려 있던 삭제 모달이 돌아왔을 때 다시 뜨지 않도록 숨겨질 때 닫음
  useLayoutEffect(() => {
    return () => setDeleteOpen(false);
  }, []);

  return (
    <>
      <DetailView
        title="교직원 상세"
        description={teacher?.name}
        status={status}
        loadingText="교직원을 불러오는 중입니다."
        notFoundText="교직원을 찾을 수 없습니다."
        listHref="/teacher"
        editHref={`/teacher/${id}/edit`}
        onRetry={retry}
        onDelete={() => setDeleteOpen(true)}
      >
        {teacher && (
          <>
            <DetailRow>
              <dt>이름</dt>
              <dd>
                <NameCell>
                  {teacher.name}
                  {teacher.isManager && <LeaderTag>부장</LeaderTag>}
                </NameCell>
              </dd>
            </DetailRow>
            <DetailRow>
              <dt>담당 학년·반</dt>
              <dd>{formatHomeroom(teacher) ?? EMPTY_VALUE}</dd>
            </DetailRow>
            <DetailRow>
              <dt>담당 과목</dt>
              <dd>
                {teacher.subject
                  ? TEACHER_SUBJECT_LABELS[teacher.subject]
                  : EMPTY_VALUE}
              </dd>
            </DetailRow>
            <DetailRow>
              <dt>교무실</dt>
              <dd>{teacher.office || EMPTY_VALUE}</dd>
            </DetailRow>
            <DetailRow>
              <dt>직책</dt>
              <dd>
                {teacher.position
                  ? TEACHER_POSITION_LABELS[teacher.position]
                  : EMPTY_VALUE}
              </dd>
            </DetailRow>
            <DetailRow>
              <dt>담당 동아리</dt>
              <dd>
                {teacher.club ? (
                  <DetailLink href={`/club/${teacher.club.id}`}>
                    {teacher.club.name}
                  </DetailLink>
                ) : (
                  EMPTY_VALUE
                )}
              </dd>
            </DetailRow>
          </>
        )}
      </DetailView>
      {teacher && deleteOpen && (
        <DeleteTeacherModal
          teacher={teacher}
          onClose={() => setDeleteOpen(false)}
          // 뒤로 가기로 지운 대상의 화면에 돌아오지 않도록 기록을 바꿔 끼움
          onDeleted={() => router.replace("/teacher")}
        />
      )}
    </>
  );
}
