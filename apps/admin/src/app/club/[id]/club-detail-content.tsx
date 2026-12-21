"use client";

import { useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DetailLink,
  DetailView,
  EMPTY_VALUE,
  useDetail,
} from "@/components/detail-view";
import { clubLogoSrc, fetchClub } from "@/lib/clubs-api";
import { formatClubRoom, getClubMembers } from "../../club-content";
import { DetailRow, EmptyValue } from "../../usage-log/[id]/page-style";
import { DeleteClubModal } from "../delete-club-modal";
import { LogoBox } from "../page-style";
import { MemberList } from "./page-style";

export function ClubDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { data: club, status, retry } = useDetail({
    id,
    valid: /^\d+$/.test(id),
    load: fetchClub,
    fallbackMessage: "동아리를 불러오지 못했습니다.",
  });

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 열려 있던 삭제 모달이 돌아왔을 때 다시 뜨지 않도록 숨겨질 때 닫음
  useLayoutEffect(() => {
    return () => setDeleteOpen(false);
  }, []);

  return (
    <>
      <DetailView
        title="동아리 상세"
        description={club?.name}
        status={status}
        loadingText="동아리를 불러오는 중입니다."
        notFoundText="동아리를 찾을 수 없습니다."
        listHref="/club"
        editHref={`/club/${id}/edit`}
        onRetry={retry}
        onDelete={() => setDeleteOpen(true)}
      >
        {club && (
          <>
            <DetailRow>
              <dt>로고</dt>
              <dd>
                <LogoBox>
                  {club.logoUrl ? (
                    // 서버 로고 주소라 next/image 최적화 대상이 아님
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={clubLogoSrc(club.logoUrl)} alt={`${club.name} 로고`} />
                  ) : (
                    "미등록"
                  )}
                </LogoBox>
              </dd>
            </DetailRow>
            <DetailRow>
              <dt>동아리명</dt>
              <dd>{club.name}</dd>
            </DetailRow>
            <DetailRow>
              <dt>사용 교실</dt>
              <dd>{club.room ? formatClubRoom(club.room) : EMPTY_VALUE}</dd>
            </DetailRow>
            <DetailRow>
              <dt>팀장</dt>
              <dd>
                {club.manager ? (
                  <DetailLink href={`/student/${club.manager.id}`}>
                    {club.manager.name}
                  </DetailLink>
                ) : (
                  EMPTY_VALUE
                )}
              </dd>
            </DetailRow>
            <DetailRow>
              <dt>담당 선생님</dt>
              <dd>
                {club.teacher ? (
                  <DetailLink href={`/teacher/${club.teacher.id}`}>
                    {club.teacher.name}
                  </DetailLink>
                ) : (
                  <EmptyValue>미지정</EmptyValue>
                )}
              </dd>
            </DetailRow>
            <DetailRow>
              <dt>구성원</dt>
              <dd>
                {getClubMembers(club).length}명
                <MemberList>
                  {getClubMembers(club).map((member) => (
                    <li key={member.id}>
                      <DetailLink href={`/student/${member.id}`}>
                        {member.studentNumber} {member.name}
                      </DetailLink>
                    </li>
                  ))}
                </MemberList>
              </dd>
            </DetailRow>
          </>
        )}
      </DetailView>
      {club && deleteOpen && (
        <DeleteClubModal
          club={club}
          onClose={() => setDeleteOpen(false)}
          // 뒤로 가기로 지운 대상의 화면에 돌아오지 않도록 기록을 바꿔 끼움
          onDeleted={() => router.replace("/club")}
        />
      )}
    </>
  );
}
