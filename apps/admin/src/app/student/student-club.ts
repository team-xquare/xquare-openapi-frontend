import { MAX_PAGE_SIZE } from "@/lib/api-types";
import {
  CLUB_MEMBER_MAX_COUNT,
  fetchClub,
  formatClubRoom,
  updateClub,
  type ClubRequest,
  type ClubResponse,
} from "@/lib/clubs-api";
import { fetchStudents, type StudentRequest } from "@/lib/students-api";
import { getClubMembers } from "../club-content";

// 학생 API가 소속 동아리를 받지 않아, 동아리 구성원 명단(PATCH /clubs/{clubId})을 고쳐 학생을 옮김.
// 학생 API에서 동아리를 받게 되면 이 파일만 그 방식으로 바꾸면 됨

// 화면에 그대로 보여 줄 이유. 서버 오류가 아니라 저장하기 전에 막힌 경우
export class ClubMoveError extends Error {}

const memberIds = (club: ClubResponse) =>
  getClubMembers(club).map((member) => member.id);

// 구성원만 바꾼 수정 본문. 나머지는 저장된 값을 그대로 다시 보냄.
// 사용 교실 · 팀장은 비워 보낼 수 없어 없으면 고칠 수 없음
function withMembers(club: ClubResponse, member: number[]): ClubRequest {
  if (!club.room || !club.manager) {
    throw new ClubMoveError(
      `${club.name} 동아리에 ${club.room ? "팀장" : "사용 교실"}이 정해지지 않아 구성원을 바꿀 수 없습니다. 동아리 화면에서 먼저 정해 주세요.`,
    );
  }
  return {
    name: club.name,
    logo: club.logo,
    // 예전 값(ROOM_2_3)은 지금 형식(2-3)으로 바꿔 보냄
    room: formatClubRoom(club.room),
    manager: club.manager.id,
    member,
    teacher: club.teacher?.id ?? null,
  };
}

/**
 * 학생을 fromId 동아리에서 toId 동아리로 옮김 (null은 소속 없음).
 * 원래 동아리에서 먼저 빼고 새 동아리에 넣음. 한 학생은 한 동아리에만 들어갈 수 있어
 * 먼저 넣으면 서버가 막거나 두 곳에 걸칠 수 있고, 중간에 멈춰도 소속 없음으로 남는 편이 안전함.
 * 두 동아리 모두 저장 직전에 다시 받아 그사이 바뀐 구성원을 덮어쓰지 않고,
 * 이미 빠졌거나 들어 있으면 그 단계를 건너뛰어 다시 시도해도 겹치지 않음.
 * 원래 동아리에서 빼고 나면 onRemoved를 부름
 */
export async function moveStudentClub({
  studentId,
  fromId,
  toId,
  signal,
  onRemoved,
}: {
  studentId: number;
  fromId: number | null;
  toId: number | null;
  signal?: AbortSignal;
  onRemoved?: () => void;
}) {
  if (fromId === toId) return;

  // 넣을 동아리를 먼저 확인해, 넣지 못할 곳 때문에 원래 동아리에서만 빠지는 일이 없게 함
  const to = toId === null ? null : await fetchClub(toId, signal);
  let toBody: ClubRequest | null = null;
  if (to && !memberIds(to).includes(studentId)) {
    // 서버가 구성원을 최대 50명까지만 받음
    if (memberIds(to).length >= CLUB_MEMBER_MAX_COUNT) {
      throw new ClubMoveError(
        `${to.name} 동아리는 구성원이 이미 ${CLUB_MEMBER_MAX_COUNT}명이라 더 넣을 수 없습니다.`,
      );
    }
    toBody = withMembers(to, [...memberIds(to), studentId]);
  }

  const from = fromId === null ? null : await fetchClub(fromId, signal);
  if (from && memberIds(from).includes(studentId)) {
    if (from.manager?.id === studentId) {
      throw new ClubMoveError(
        `${from.name} 동아리의 팀장이라 옮길 수 없습니다. 동아리 화면에서 다른 팀장을 먼저 정해 주세요.`,
      );
    }
    await updateClub(
      from.id,
      withMembers(
        from,
        memberIds(from).filter((id) => id !== studentId),
      ),
      signal,
    );
    onRemoved?.();
  }

  if (to && toBody) await updateClub(to.id, toBody, signal);
}

// 학생 등록 응답에 새 id가 없어, 학번이 같은 학생을 이름으로 찾아 id를 알아냄. 못 찾으면 null
export async function findStudentId(
  body: StudentRequest,
  signal?: AbortSignal,
) {
  const page = await fetchStudents(
    { name: body.name, size: MAX_PAGE_SIZE },
    signal,
  );
  return (
    page.content.find((student) => student.studentNumber === body.studentNumber)
      ?.id ?? null
  );
}
