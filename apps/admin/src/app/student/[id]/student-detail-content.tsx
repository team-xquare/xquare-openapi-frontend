"use client";

import { useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DetailLink, DetailView, useDetail } from "@/components/detail-view";
import { fetchStudent } from "@/lib/students-api";
import { DetailRow } from "../../usage-log/[id]/page-style";
import { DeleteStudentModal } from "../delete-student-modal";

export function StudentDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { data: student, status, retry } = useDetail({
    id,
    valid: /^\d+$/.test(id),
    load: fetchStudent,
    fallbackMessage: "학생을 불러오지 못했습니다.",
  });

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 열려 있던 삭제 모달이 돌아왔을 때 다시 뜨지 않도록 숨겨질 때 닫음
  useLayoutEffect(() => {
    return () => setDeleteOpen(false);
  }, []);

  return (
    <>
      <DetailView
        title="학생 상세"
        description={student?.name}
        status={status}
        loadingText="학생을 불러오는 중입니다."
        notFoundText="학생을 찾을 수 없습니다."
        listHref="/student"
        editHref={`/student/${id}/edit`}
        onRetry={retry}
        onDelete={() => setDeleteOpen(true)}
      >
        {student && (
          <>
            <DetailRow>
              <dt>학년/반/번호</dt>
              <dd>{student.grade}학년 {student.classNum}반 {student.number}번</dd>
            </DetailRow>
            <DetailRow>
              <dt>학번</dt>
              <dd>{student.studentNumber}</dd>
            </DetailRow>
            <DetailRow>
              <dt>이름</dt>
              <dd>{student.name}</dd>
            </DetailRow>
            <DetailRow>
              <dt>생일</dt>
              <dd>{student.birthDate}</dd>
            </DetailRow>
            <DetailRow>
              <dt>학교 이메일</dt>
              <dd>{student.email}</dd>
            </DetailRow>
            <DetailRow>
              <dt>소속 동아리</dt>
              <dd>
                {student.club ? (
                  <DetailLink href={`/club/${student.club.id}`}>
                    {student.club.name}
                  </DetailLink>
                ) : (
                  "없음"
                )}
              </dd>
            </DetailRow>
          </>
        )}
      </DetailView>
      {student && deleteOpen && (
        <DeleteStudentModal
          student={student}
          onClose={() => setDeleteOpen(false)}
          // 뒤로 가기로 지운 대상의 화면에 돌아오지 않도록 기록을 바꿔 끼움
          onDeleted={() => router.replace("/student")}
        />
      )}
    </>
  );
}
