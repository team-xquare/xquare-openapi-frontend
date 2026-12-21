"use client";

import { useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DetailLink, DetailView, useDetail } from "@/components/detail-view";
import {
  FLOORS,
  fetchSupervision,
  getWeekday,
  isValidDate,
} from "../../supervisor-content";
import { DetailRow, EmptyValue } from "../../usage-log/[id]/page-style";
import { DeleteSupervisionModal } from "../delete-supervision-modal";

export function SupervisionDetailContent({ date }: { date: string }) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const valid = isValidDate(date);
  const { data: supervision, status, retry } = useDetail({
    id: date,
    valid,
    load: fetchSupervision,
    fallbackMessage: "자습감독 배정을 불러오지 못했습니다.",
  });

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 열려 있던 삭제 모달이 돌아왔을 때 다시 뜨지 않도록 숨겨질 때 닫음
  useLayoutEffect(() => {
    return () => setDeleteOpen(false);
  }, []);

  return (
    <>
      <DetailView
        title="자습감독 상세"
        description={supervision && `${date} · ${getWeekday(date)}요일`}
        status={status}
        loadingText="자습감독 배정을 불러오는 중입니다."
        notFoundText={
          valid
            ? `${date}에 등록된 배정이 없습니다.`
            : "주소의 날짜가 올바르지 않습니다."
        }
        listHref="/supervisor"
        editHref={`/supervisor/${date}/edit`}
        onRetry={retry}
        onDelete={() => setDeleteOpen(true)}
      >
        {supervision && (
          <>
            <DetailRow>
              <dt>날짜</dt>
              <dd>
                {date} ({getWeekday(date)})
              </dd>
            </DetailRow>
            {FLOORS.map((floor) => {
              const teacher = supervision.teachers[floor];
              return (
                <DetailRow key={floor}>
                  <dt>{floor}층</dt>
                  <dd>
                    {teacher ? (
                      <DetailLink href={`/teacher/${teacher.id}`}>
                        {teacher.name}
                      </DetailLink>
                    ) : (
                      <EmptyValue>미배정</EmptyValue>
                    )}
                  </dd>
                </DetailRow>
              );
            })}
          </>
        )}
      </DetailView>
      {supervision && deleteOpen && (
        <DeleteSupervisionModal
          supervision={supervision}
          onClose={() => setDeleteOpen(false)}
          // 뒤로 가기로 지운 대상의 화면에 돌아오지 않도록 기록을 바꿔 끼움
          onDeleted={() => router.replace("/supervisor")}
        />
      )}
    </>
  );
}
