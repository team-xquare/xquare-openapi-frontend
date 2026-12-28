import { api } from "@/lib/api";

export interface NoticeSummary {
  id: string;
  title: string;
  author: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Notice extends NoticeSummary {
  content: string;
}

// 서버 NoticeRequest 검증 한도와 같음
export const NOTICE_TITLE_MAX_LENGTH = 100;
export const NOTICE_CONTENT_MAX_LENGTH = 4000;

// 공지 API 응답 (GET /notices, GET /notices/{noticeId})
interface NoticeSummaryResponse {
  id: number;
  title: string;
  // 작성자 계정이 지워졌으면 null
  author: string | null;
  // 서울 시각 "2026-09-01T09:00:00"
  createdAt: string;
  // 수정된 적이 없으면 null
  updatedAt: string | null;
}

interface NoticeDetailResponse extends NoticeSummaryResponse {
  content: string;
}

interface NoticeListResponse {
  notices: NoticeSummaryResponse[];
  page: number;
  size: number;
  totalCount: number;
  totalPage: number;
}

// "2026-09-01T09:00:00" → "2026-09-01 09:00"
const formatDateTime = (value: string) => value.slice(0, 16).replace("T", " ");

function toNoticeSummary(response: NoticeSummaryResponse): NoticeSummary {
  return {
    id: String(response.id),
    title: response.title,
    author: response.author ?? "알 수 없음",
    createdAt: formatDateTime(response.createdAt),
    updatedAt: response.updatedAt ? formatDateTime(response.updatedAt) : undefined,
  };
}

// 저장한 뒤 목록에 한 번 보여 줄 안내. 목록 화면이 다시 보일 때 꺼내 씀.
// 목록 요청이 취소돼 꺼내지 못한 안내가 한참 뒤에 다시 보이지 않도록 잠깐만 유효함
const SAVED_MESSAGE_TTL_MS = 5000;
let saved: { message: string; at: number } | null = null;

export function setSavedNoticeMessage(message: string) {
  saved = { message, at: Date.now() };
}

export function takeSavedNoticeMessage() {
  const message =
    saved && Date.now() - saved.at < SAVED_MESSAGE_TTL_MS ? saved.message : "";
  saved = null;
  return message;
}

// 서버가 한 번에 주는 최대 건수
const LIST_FETCH_SIZE = 100;

// 검색어 최대 글자 수 (서버 keyword 검증 한도와 같음)
export const NOTICE_KEYWORD_MAX_LENGTH = 30;

// 공지 목록 한 페이지 (최신순). page는 1부터 셈.
// keyword는 제목 또는 본문에서 찾고, 비어 있으면 거르지 않음
export async function fetchNoticePage(
  { keyword, page, size }: { keyword: string; page: number; size: number },
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    page: String(page - 1),
    size: String(size),
  });
  if (keyword) params.set("keyword", keyword);
  const response = await api.get<NoticeListResponse>(`/notices?${params}`, {
    signal,
  });
  return {
    notices: response.notices.map(toNoticeSummary),
    totalCount: response.totalCount,
    totalPage: response.totalPage,
  };
}

// 홈의 최근 공지 · 공지 현황. 최신순 첫 페이지와 전체 건수, 작성 일시가 month("2026-09")인 건수.
// 최신순이라 그 달보다 오래된 공지가 나올 때까지만 다음 페이지를 받아 셈
export async function fetchNoticeOverview(month: string, signal?: AbortSignal) {
  const fetchPage = (page: number) =>
    api.get<NoticeListResponse>(
      `/notices?page=${page}&size=${LIST_FETCH_SIZE}`,
      { signal },
    );
  const first = await fetchPage(0);
  const notices = first.notices.map(toNoticeSummary);
  let monthCount = 0;
  for (let page = 0, response = first; ; page += 1) {
    const inMonth = response.notices.filter((notice) =>
      notice.createdAt.startsWith(month),
    ).length;
    monthCount += inMonth;
    if (inMonth < response.notices.length || page + 1 >= response.totalPage) {
      return { notices, totalCount: first.totalCount, monthCount };
    }
    response = await fetchPage(page + 1);
  }
}

export async function fetchNotice(id: string, signal?: AbortSignal): Promise<Notice> {
  const response = await api.get<NoticeDetailResponse>(
    `/notices/${encodeURIComponent(id)}`,
    { signal },
  );
  return { ...toNoticeSummary(response), content: response.content };
}
