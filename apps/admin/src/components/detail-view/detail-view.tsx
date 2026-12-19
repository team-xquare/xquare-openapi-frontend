"use client";

import type { ReactNode } from "react";
import { LoadButton, RejectButton } from "../../app/apply/[id]/page-style";
import {
  BackLink,
  DetailCard,
  DetailPage,
  EmptyValue,
  PageHead,
  PageTitle,
} from "../../app/usage-log/[id]/page-style";
import {
  DetailActionBar,
  DetailActionGroup,
  DetailDescription,
  EditLink,
} from "./detail-view-style";
import type { DetailStatus } from "./use-detail";

// 값이 없는 항목
export const EMPTY_VALUE = <EmptyValue>—</EmptyValue>;

// 데이터 관리 상세 화면의 공통 틀. 목록으로 · 삭제 · 수정이 늘 같은 자리에 있음.
// 불러오기 전후로 제목이 다시 그려지면 제목에 둔 포커스가 사라지므로 한 틀에서 문구만 바꿈
export function DetailView({
  title,
  description,
  status,
  loadingText,
  notFoundText,
  listHref,
  editHref,
  onRetry,
  onDelete,
  children,
}: {
  title: string;
  // 불러온 대상의 이름
  description: ReactNode;
  status: DetailStatus;
  loadingText: string;
  notFoundText: string;
  listHref: string;
  editHref: string;
  onRetry: () => void;
  onDelete: () => void;
  // 불러온 대상의 DetailRow들
  children: ReactNode;
}) {
  const loaded = status.kind === "loaded";

  return (
    <DetailPage>
      <PageHead>
        <PageTitle>{title}</PageTitle>
        <DetailDescription
          role={
            loaded ? undefined : status.kind === "loading" ? "status" : "alert"
          }
        >
          {status.kind === "loaded"
            ? description
            : status.kind === "loading"
              ? loadingText
              : status.kind === "notFound"
                ? notFoundText
                : status.message}
        </DetailDescription>
      </PageHead>

      {loaded && <DetailCard aria-label={`${title} 정보`}>{children}</DetailCard>}

      <DetailActionBar>
        <BackLink href={listHref}>목록으로</BackLink>
        {status.kind === "error" && (
          <LoadButton type="button" onClick={onRetry}>
            다시 시도
          </LoadButton>
        )}
        {loaded && (
          <DetailActionGroup>
            <RejectButton type="button" onClick={onDelete}>
              삭제
            </RejectButton>
            <EditLink href={editHref}>수정</EditLink>
          </DetailActionGroup>
        )}
      </DetailActionBar>
    </DetailPage>
  );
}
