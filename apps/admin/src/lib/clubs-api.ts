import { api, API_BASE_URL } from "./api";
import type { PageResponse } from "./api-types";
import { withQuery } from "./query";

// 동아리 API (GET · POST /clubs, GET · PATCH · DELETE /clubs/{clubId}, PUT · DELETE /clubs/{clubId}/logo)

// 사용 교실은 자유롭게 적는 이름(2-3, 세미나 2-3 등, 앞뒤 공백을 뺀 1 ~ 20자). 한 교실은 한 동아리만 씀.
// 예전 값(ROOM_2_3)이 남아 있을 수 있어 화면에는 "2-3"으로 바꿔 보여 줌
export const formatClubRoom = (room: string) =>
  room.replace(/^ROOM_(\d+)_(\d+)$/, "$1-$2");

export interface ClubStudentResponse {
  id: number;
  studentNumber: number;
  name: string;
}

export interface ClubTeacherResponse {
  id: number;
  name: string;
}

export interface ClubResponse {
  id: number;
  name: string;
  // 등록 · 수정 때 보낸 로고 값 (업로드한 이미지 주소는 logoUrl)
  logo: string;
  // 업로드한 로고의 서버 상대 경로(/clubs/1/logo). 없으면 null
  logoUrl: string | null;
  room: string | null;
  // 팀장. 없으면 null
  manager: ClubStudentResponse | null;
  member: ClubStudentResponse[];
  // 담당 선생님. 없으면 null
  teacher: ClubTeacherResponse | null;
}

export type ClubSearch = {
  name?: string;
  room?: string;
  // 선생님 이름
  teacher?: string;
  // 0부터
  page?: number;
  // 1 ~ 100
  size?: number;
};

// 등록 · 수정 본문. 구성원 · 팀장 · 담당 선생님은 id로 보냄
export interface ClubRequest {
  name: string;
  logo: string;
  // 앞뒤 공백을 뺀 1 ~ 20자
  room: string;
  // 팀장 학생 id (구성원 중 한 명)
  manager: number;
  // 구성원 학생 id (최대 50명)
  member: number[];
  // 담당 선생님 id. 없으면 null
  teacher: number | null;
}

// 서버 ClubRequest 검증과 같음
export const CLUB_NAME_MAX_LENGTH = 20;
export const CLUB_ROOM_MAX_LENGTH = 20;
export const CLUB_LOGO_MAX_LENGTH = 255;
export const CLUB_MEMBER_MAX_COUNT = 50;
// 서버 로고 업로드 한도 (2MB)
export const CLUB_LOGO_MAX_BYTES = 2 * 1024 * 1024;

// 로고 주소는 서버 상대 경로라 서버 주소를 앞에 붙여야 <img>에서 보임
export const clubLogoSrc = (logoUrl: string) =>
  `${API_BASE_URL.replace(/\/+$/, "")}${logoUrl}`;

const clubPath = (id: number | string) =>
  `/clubs/${encodeURIComponent(String(id))}`;

export const fetchClubs = (search: ClubSearch, signal?: AbortSignal) =>
  api.get<PageResponse<ClubResponse>>(withQuery("/clubs", search), { signal });

export const fetchClub = (id: number | string, signal?: AbortSignal) =>
  api.get<ClubResponse>(clubPath(id), { signal });

// 등록하면 서버가 Location 헤더(/clubs/{id})로 새 동아리 id를 알려 줌. 못 읽으면 null
export async function createClub(
  body: ClubRequest,
  signal?: AbortSignal,
): Promise<number | null> {
  let location: string | null = null;
  await api.post("/clubs", body, {
    signal,
    onResponse: (response) => {
      location = response.headers.get("Location");
    },
  });
  const id = (location as string | null)?.match(/(\d+)\/?$/)?.[1];
  return id ? Number(id) : null;
}

export const updateClub = (
  id: number | string,
  body: ClubRequest,
  signal?: AbortSignal,
) => api.patch(clubPath(id), body, { signal });

export const deleteClub = (id: number | string, signal?: AbortSignal) =>
  api.delete(clubPath(id), { signal });

// 로고 이미지 올리기(PNG · JPEG · WEBP, 2MB 이하). 다시 올리면 바뀜
export const uploadClubLogo = (
  id: number | string,
  file: File,
  signal?: AbortSignal,
) => {
  const form = new FormData();
  form.append("file", file);
  return api.put<{ logoUrl: string }>(`${clubPath(id)}/logo`, form, { signal });
};

export const deleteClubLogo = (id: number | string, signal?: AbortSignal) =>
  api.delete(`${clubPath(id)}/logo`, { signal });
