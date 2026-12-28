"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BulkPaste, type BulkCellError } from "@/components/bulk-paste";
import { api } from "@/lib/api";
import { fetchAllPages, MAX_PAGE_SIZE } from "@/lib/api-types";
import { errorMessage, isAbortError } from "@/lib/api-error";
import {
  CLUB_MEMBER_MAX_COUNT,
  CLUB_NAME_MAX_LENGTH,
  CLUB_ROOMS,
  createClub,
  type ClubRequest,
  type ClubResponse,
} from "@/lib/clubs-api";
import { fetchStudents, type StudentResponse } from "@/lib/students-api";
import type { TeacherResponse } from "@/lib/teachers-api";
import { RetryButton } from "../../student/new/page-style";
import { fetchAllClubs, fetchAllTeachers, formatClubRoom } from "../../club-content";
import { formatTeacherChoice } from "../../teacher/teacher-content";

// 줄을 확인하는 데 쓰는 지금 동아리 · 교직원 · 학생 목록
interface ClubBulkData {
  clubs: ClubResponse[];
  teachers: TeacherResponse[];
  // 학번으로 찾음
  students: Map<number, StudentResponse>;
}

const COLUMNS = ["동아리명", "교실", "담당 선생님", "팀장 학번", "구성원 학번"];
const HEADER_LABELS = ["동아리명", "동아리", "이름"];
const NAME = 0;
const ROOM = 1;
const TEACHER = 2;
const LEADER = 3;
const MEMBERS = 4;

// 셀 안 줄바꿈 · 연속 공백은 한 칸으로 맞춰 견줌
const collapse = (value: string) => value.replace(/\s+/g, " ").trim();
// 동아리명은 대소문자만 다르면 같은 이름으로 봄
const nameKey = (value: string) => collapse(value).toLowerCase();

// 2-3 · ROOM_2_3 → ROOM_2_3. 아니면 undefined
const toRoom = (value: string) => {
  const match = value
    .replace(/\s/g, "")
    .match(/^(?:ROOM_)?(\d)[-_](\d)$/i);
  return match
    ? CLUB_ROOMS.find((room) => room === `ROOM_${match[1]}_${match[2]}`)
    : undefined;
};

// 교무실까지 같은 동명이인은 이름으로 구분할 수 없어 등록 화면에서 직접 고르게 함
const cannotTell = (value: string) =>
  `${value} 교직원이 여러 명이라 구분할 수 없습니다. 이 동아리는 동아리 등록 화면에서 직접 골라 주세요.`;

// 칸에 적은 교직원. 선택지 이름 "김철수 (3층 교무실)"이 같으면 그 사람, 아니면 이름으로 찾음.
// 동명이인이면 누군지 몰라 오류로 둠 (자습감독 일괄 등록과 같음)
function findTeacher(teachers: TeacherResponse[], value: string) {
  const byLabel = teachers.filter(
    (teacher) => collapse(formatTeacherChoice(teacher)) === value,
  );
  if (byLabel.length === 1) return { teacher: byLabel[0] };
  if (byLabel.length > 1) return { message: cannotTell(value) };
  const byName = teachers.filter((teacher) => collapse(teacher.name) === value);
  if (byName.length === 1) return { teacher: byName[0] };
  if (byName.length === 0) {
    return { message: `${value}: 교직원 목록에 없는 이름입니다.` };
  }
  const labels = new Set(byName.map(formatTeacherChoice));
  return {
    message:
      labels.size < byName.length
        ? cannotTell(value)
        : `${value} 교직원이 여러 명입니다. ${formatTeacherChoice(byName[0])}처럼 교무실까지 적어 주세요.`,
  };
}

// 학번 목록 칸. 쉼표 · 띄어쓰기 · 줄바꿈으로 나눔
const splitNumbers = (value: string) =>
  value.split(/[\s,，、;/]+/).filter(Boolean);

const studentLabel = (student: StudentResponse) =>
  `${student.studentNumber} ${student.name}`;

// 한 줄을 읽음. 줄끼리 견줄 값(keys)도 같이 돌려줌
function readClubRow(data: ClubBulkData, cells: string[]) {
  const errors: BulkCellError[] = [];
  const name = collapse(cells[NAME] ?? "");
  const roomCell = collapse(cells[ROOM] ?? "");
  const teacherCell = collapse(cells[TEACHER] ?? "");
  const leaderCell = collapse(cells[LEADER] ?? "");

  // 동아리명: 등록 폼과 같은 규칙에 더해 이미 있는 이름도 막음
  if (!name) errors.push({ column: NAME, message: "동아리명을 입력하세요." });
  else if (name.length > CLUB_NAME_MAX_LENGTH) {
    errors.push({
      column: NAME,
      message: `동아리명은 ${CLUB_NAME_MAX_LENGTH}자까지 쓸 수 있습니다.`,
    });
  } else if (data.clubs.some((club) => nameKey(club.name) === nameKey(name))) {
    errors.push({ column: NAME, message: `${name}: 이미 있는 동아리명입니다.` });
  }

  // 교실: 한 교실은 한 동아리만 씀
  const room = toRoom(roomCell);
  if (!roomCell) errors.push({ column: ROOM, message: "사용 교실을 입력하세요." });
  else if (!room) {
    errors.push({
      column: ROOM,
      message: "교실은 2-3처럼 층-번호로 적어 주세요. (1-1 ~ 5-9)",
    });
  } else {
    const user = data.clubs.find((club) => club.room === room);
    if (user) {
      errors.push({
        column: ROOM,
        message: `${formatClubRoom(room)} 교실은 이미 ${user.name} 동아리가 씁니다.`,
      });
    }
  }

  // 담당 선생님: 비우면 미지정. 한 선생님은 한 동아리만 맡음
  let teacher: TeacherResponse | null = null;
  if (teacherCell) {
    const found = findTeacher(data.teachers, teacherCell);
    if (!found.teacher) {
      errors.push({ column: TEACHER, message: found.message });
    } else {
      const takenBy =
        found.teacher.club ??
        data.clubs.find((club) => club.teacher?.id === found.teacher.id);
      if (takenBy) {
        errors.push({
          column: TEACHER,
          message: `${found.teacher.name} 선생님은 이미 ${takenBy.name} 동아리를 맡고 있습니다.`,
        });
      } else {
        teacher = found.teacher;
      }
    }
  }

  // 학번 하나를 학생으로 바꿈. 못 찾거나 다른 동아리 소속이면 그 칸 오류
  const findStudent = (value: string) => {
    if (!/^\d{4}$/.test(value)) {
      return `${value}: 학번은 2315처럼 네 자리 숫자로 적어 주세요.`;
    }
    const student = data.students.get(Number(value));
    if (!student) return `${value}: 학생 목록에 없는 학번입니다.`;
    // 한 학생은 한 동아리에만 들어갈 수 있음
    if (student.club) {
      return `${studentLabel(student)} 학생은 이미 ${student.club.name} 동아리 소속입니다.`;
    }
    return student;
  };

  // 팀장: 구성원 중 한 명이라 구성원 칸에 없어도 구성원으로 넣음
  let leader: StudentResponse | null = null;
  if (!leaderCell) {
    errors.push({ column: LEADER, message: "팀장 학번을 입력하세요." });
  } else if (splitNumbers(leaderCell).length > 1) {
    errors.push({ column: LEADER, message: "팀장은 한 명만 적어 주세요." });
  } else {
    const found = findStudent(leaderCell);
    if (typeof found === "string") errors.push({ column: LEADER, message: found });
    else leader = found;
  }

  // 구성원: 같은 학번을 두 번 적었으면 한 번만 넣음
  const members: StudentResponse[] = leader ? [leader] : [];
  let memberCount = leaderCell ? 1 : 0;
  for (const value of new Set(splitNumbers(cells[MEMBERS] ?? ""))) {
    if (value === leaderCell) continue;
    memberCount += 1;
    const found = findStudent(value);
    if (typeof found === "string") {
      errors.push({ column: MEMBERS, message: found });
    } else {
      members.push(found);
    }
  }
  // 서버가 구성원을 최대 50명까지만 받음
  if (memberCount > CLUB_MEMBER_MAX_COUNT) {
    errors.push({
      column: MEMBERS,
      message: `구성원은 팀장을 포함해 ${CLUB_MEMBER_MAX_COUNT}명까지입니다. (지금 ${memberCount}명)`,
    });
  }

  const keys = {
    name: name ? nameKey(name) : "",
    room,
    teacherId: teacher?.id,
    students: members.map((member) => ({
      id: member.id,
      label: studentLabel(member),
      column: member === leader ? LEADER : MEMBERS,
    })),
  };
  if (errors.length > 0 || !room || !leader) {
    return { item: null, errors, keys };
  }
  const item: ClubRequest = {
    name,
    // 로고는 붙여 넣을 수 없어 비움. 등록한 뒤 동아리 수정 화면에서 올림
    logo: "",
    room,
    manager: leader.id,
    // 팀장도 구성원이라 같이 보냄
    member: members.map((member) => member.id),
    teacher: teacher?.id ?? null,
  };
  return { item, errors, keys };
}

// 붙여 넣은 줄끼리 동아리명 · 교실 · 담당 선생님 · 학생이 겹치는지 견줌.
// 서버는 한 줄씩 받아 두 번째 줄에서야 막으므로 미리 알림
function checkClubRows(data: ClubBulkData, rows: string[][]) {
  const seen = new Map<string, number>();
  return rows.map((cells, index) => {
    const { keys } = readClubRow(data, cells);
    const errors: BulkCellError[] = [];
    // 처음 본 값이면 줄 번호를 기억하고, 앞에 있었으면 그 줄 번호를 돌려줌
    const firstLine = (key: string) => {
      const first = seen.get(key);
      if (first === undefined) seen.set(key, index + 1);
      return first;
    };
    const nameLine = keys.name ? firstLine(`name:${keys.name}`) : undefined;
    if (nameLine) {
      errors.push({
        column: NAME,
        message: `미리보기 ${nameLine}번 줄과 동아리명이 같습니다.`,
      });
    }
    const roomLine = keys.room ? firstLine(`room:${keys.room}`) : undefined;
    if (roomLine) {
      errors.push({
        column: ROOM,
        message: `미리보기 ${roomLine}번 줄과 교실이 같습니다.`,
      });
    }
    const teacherLine =
      keys.teacherId !== undefined
        ? firstLine(`teacher:${keys.teacherId}`)
        : undefined;
    if (teacherLine) {
      errors.push({
        column: TEACHER,
        message: `미리보기 ${teacherLine}번 줄과 담당 선생님이 같습니다.`,
      });
    }
    for (const student of keys.students) {
      const line = firstLine(`student:${student.id}`);
      if (line) {
        errors.push({
          column: student.column,
          message: `${student.label} 학생은 미리보기 ${line}번 줄에도 있습니다. 한 동아리에만 넣어 주세요.`,
        });
      }
    }
    return errors;
  });
}

const fetchAllStudents = (signal?: AbortSignal) =>
  fetchAllPages((page) =>
    fetchStudents({ page, size: MAX_PAGE_SIZE }, signal),
  );

export function ClubBulkForm() {
  const router = useRouter();
  // 처음 불러오기 전에는 null
  const [data, setData] = useState<ClubBulkData | null>(null);
  const [loadError, setLoadError] = useState("");
  // 바뀌면 다시 불러옴 (다시 시도)
  const [reloadKey, setReloadKey] = useState(0);

  // 다른 화면에서 돌아와 다시 보일 때도 다시 받아 그사이 등록된 동아리를 반영함
  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    const request = new AbortController();
    Promise.all([
      fetchAllClubs(request.signal),
      fetchAllTeachers(request.signal),
      fetchAllStudents(request.signal),
    ])
      .then(([clubs, teachers, students]) => {
        setData({
          clubs,
          teachers,
          students: new Map(
            students.map((student) => [student.studentNumber, student]),
          ),
        });
        setLoadError("");
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        const detail = errorMessage(error, "");
        setLoadError(
          detail
            ? `확인에 쓸 동아리 · 교직원 · 학생 목록을 불러오지 못했습니다. ${detail}`
            : "확인에 쓸 동아리 · 교직원 · 학생 목록을 불러오지 못했습니다.",
        );
      });
    return () => request.abort();
  }, [router, reloadKey]);

  // 목록이 바뀔 때만 다시 확인함
  const parseRow = useCallback(
    (cells: string[]) => {
      if (!data) return { item: null, errors: [] };
      const { item, errors } = readClubRow(data, cells);
      return { item, errors };
    },
    [data],
  );
  const checkRows = useCallback(
    (rows: string[][]) => (data ? checkClubRows(data, rows) : []),
    [data],
  );

  return (
    <BulkPaste
      title="동아리 일괄 등록"
      description="엑셀에서 동아리 목록을 복사해 붙여 넣으면 위에서부터 한 개씩 등록합니다."
      listPath="/club"
      unit="개"
      columns={COLUMNS}
      headerLabels={HEADER_LABELS}
      notes={
        <>
          교실은 2-3처럼 적습니다. 담당 선생님은 이름으로 적고, 비우면
          미지정입니다. 구성원은 학번을 쉼표나 띄어쓰기로 나눠 적고, 팀장은
          구성원 칸에 없어도 넣습니다. 로고는 등록한 뒤 수정 화면에서 올립니다.
          <br />한 개씩 등록하므로 중간에 실패하면 거기서 멈추고, 이미 등록한
          줄은 위 칸에서 뺍니다.
        </>
      }
      placeholder={
        "DMS\t2-1\t홍길동\t2315\t2301, 2302, 2303\nInfo\t2-2\t\t2210\t2211 2212"
      }
      status={
        data === null &&
        (loadError ? (
          <>
            {loadError}{" "}
            <RetryButton
              type="button"
              onClick={() => {
                setLoadError("");
                setReloadKey((key) => key + 1);
              }}
            >
              다시 시도
            </RetryButton>
          </>
        ) : (
          "확인에 쓸 동아리 · 교직원 · 학생 목록을 불러오는 중입니다."
        ))
      }
      parseRow={parseRow}
      checkRows={checkRows}
      submitEach={createClub}
      // 등록된 동아리 · 교실 · 학생을 다시 받아 남은 줄을 새 목록으로 확인함
      onStopped={() => setReloadKey((key) => key + 1)}
      failMessage="동아리를 등록하지 못했습니다."
    />
  );
}
