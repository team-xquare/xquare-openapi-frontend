"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { errorMessage, isAbortError, isNotFoundError } from "@/lib/api-error";
import { fetchSchedule } from "@/lib/schedules-api";
import {
  ActionGroup,
  LoadButton,
  RejectButton,
} from "../../apply/[id]/page-style";
import {
  toListMonth,
  toSchedule,
  toScheduleHref,
  toScheduleView,
  withScheduleView,
  type Schedule,
} from "../../schedule-content";
import {
  BackLink,
  DetailCard,
  DetailPage,
  DetailRow,
  EmptyValue,
  PageHead,
  PageTitle,
} from "../../usage-log/[id]/page-style";
import { DeleteScheduleModal } from "../delete-schedule-modal";
import {
  EditLink,
  ScheduleActionBar,
  ScheduleDescription,
} from "./page-style";

type State =
  | { id: string; kind: "loaded"; schedule: Schedule }
  | { id: string; kind: "notFound" }
  | { id: string; kind: "error"; message: string };

export function ScheduleDetailContent({ id }: { id: string }) {
  // 숫자가 아닌 id는 서버에 묻지 않고 없는 일정으로 봄
  const validId = /^\d+$/.test(id);
  const router = useRouter();
  // 캘린더에서 왔으면 목록으로 · 수정에도 이어서 남김
  const searchParams = useSearchParams();
  const view = toScheduleView(searchParams.get("view"));
  // 달을 걸친 일정을 시작한 달이 아닌 달에서 열었으면 그 달
  const monthParam = searchParams.get("month");
  // 어느 id의 결과인지 함께 둠. id가 바뀌면 새로 받을 때까지 불러오는 중
  const [state, setState] = useState<State | null>(null);
  // 바뀌면 다시 불러옴 (다시 시도)
  const [reloadKey, setReloadKey] = useState(0);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    if (!validId) return;
    const request = new AbortController();
    fetchSchedule(id, request.signal)
      .then((loaded) =>
        setState({ id, kind: "loaded", schedule: toSchedule(loaded) }),
      )
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setState(
          isNotFoundError(error)
            ? { id, kind: "notFound" }
            : {
                id,
                kind: "error",
                message: errorMessage(error, "일정을 불러오지 못했습니다."),
              },
        );
      });
    return () => request.abort();
  }, [router, id, validId, reloadKey]);

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로 숨겨질 때 정리함.
  // 수정하고 돌아왔을 때 고치기 전 값이 잠깐 보이거나, 삭제 모달이 배경 없이 남지 않게 함
  useLayoutEffect(() => {
    return () => {
      setState(null);
      setIsDeleteOpen(false);
    };
  }, []);

  const current: State | null = !validId
    ? { id, kind: "notFound" }
    : state?.id === id
      ? state
      : null;

  if (!current || current.kind !== "loaded") {
    return (
      <DetailPage>
        <PageHead>
          <PageTitle>일정 상세</PageTitle>
          <ScheduleDescription role={current ? "alert" : "status"}>
            {!current
              ? "일정을 불러오는 중입니다."
              : current.kind === "notFound"
                ? "일정을 찾을 수 없습니다."
                : current.message}
          </ScheduleDescription>
        </PageHead>
        <ScheduleActionBar>
          <BackLink href={withScheduleView("/schedule", view)}>목록으로</BackLink>
          {current?.kind === "error" && (
            <LoadButton
              type="button"
              onClick={() => {
                setState(null);
                setReloadKey((key) => key + 1);
              }}
            >
              다시 시도
            </LoadButton>
          )}
        </ScheduleActionBar>
      </DetailPage>
    );
  }

  const { schedule } = current;
  const listHref = withScheduleView(
    `/schedule?month=${toListMonth(monthParam, schedule.date, schedule.endDate)}`,
    view,
  );

  return (
    <DetailPage>
      <PageHead>
        <PageTitle>일정 상세</PageTitle>
        <ScheduleDescription>{schedule.title}</ScheduleDescription>
      </PageHead>

      <DetailCard aria-label="일정 상세 정보">
        <DetailRow>
          <dt>날짜</dt>
          <dd>
            {schedule.endDate > schedule.date
              ? `${schedule.date} ~ ${schedule.endDate}`
              : schedule.date}
          </dd>
        </DetailRow>
        <DetailRow>
          <dt>제목</dt>
          <dd>{schedule.title}</dd>
        </DetailRow>
        <DetailRow>
          <dt>설명</dt>
          <dd>{schedule.description ?? <EmptyValue>—</EmptyValue>}</dd>
        </DetailRow>
        <DetailRow>
          <dt>출처</dt>
          <dd>
            {schedule.source === "NEIS"
              ? "나이스 (이 화면에서 수정·삭제할 수 없습니다)"
              : "학교 입력"}
          </dd>
        </DetailRow>
      </DetailCard>

      <ScheduleActionBar>
        <BackLink href={listHref}>목록으로</BackLink>
        {/* 나이스 일정은 서버가 수정 · 삭제를 막으므로 보기만 함 */}
        {schedule.source === "SCHOOL" && (
          <ActionGroup>
            <RejectButton type="button" onClick={() => setIsDeleteOpen(true)}>
              삭제
            </RejectButton>
            <EditLink
              href={toScheduleHref(schedule, view, monthParam, "/edit")}
            >
              수정
            </EditLink>
          </ActionGroup>
        )}
      </ScheduleActionBar>

      {isDeleteOpen && (
        <DeleteScheduleModal
          schedule={schedule}
          onClose={() => setIsDeleteOpen(false)}
          // 뒤로 가기로 지운 일정에 돌아오지 않게 이 기록을 목록으로 바꿈
          onDeleted={() => router.replace(listHref)}
        />
      )}
    </DetailPage>
  );
}
