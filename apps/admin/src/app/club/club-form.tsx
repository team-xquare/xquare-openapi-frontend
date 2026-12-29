"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { ApiError } from "@xquare/api";
import {
  FormError,
  FormSuccess,
  LoadStatus,
} from "@/components/request-status/request-status-style";
import { SearchSelect } from "@/components/search-select";
import { api } from "@/lib/api";
import { errorMessage, isAbortError, isNotFoundError } from "@/lib/api-error";
import {
  CLUB_LOGO_MAX_BYTES,
  CLUB_LOGO_MAX_LENGTH,
  CLUB_MEMBER_MAX_COUNT,
  CLUB_NAME_MAX_LENGTH,
  CLUB_ROOM_MAX_LENGTH,
  clubLogoSrc,
  createClub,
  deleteClubLogo,
  fetchClub,
  formatClubRoom,
  updateClub,
  uploadClubLogo,
  type ClubRequest,
  type ClubResponse,
  type ClubStudentResponse,
  type ClubTeacherResponse,
} from "@/lib/clubs-api";
import type { StudentResponse } from "@/lib/students-api";
import type { TeacherResponse } from "@/lib/teachers-api";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import {
  fetchAllClubs,
  fetchAllTeachers,
  formatStudentNumber,
  getClubMembers,
  SEARCH_RESULTS_STEP,
  searchStudents,
} from "../club-content";
import { formatTeacherChoice } from "../teacher/teacher-content";
import {
  ActionGroup,
  DangerOutlineButton,
  FieldLabel,
  FormCard,
  FormField,
  NoticePage as ClubPage,
  PageDescription,
  PageHead,
  PageHeading,
  PageTitle,
  PrimaryButton,
  PrimaryLink,
  RequiredMark,
  SecondaryButton,
  TitleInput,
  VisuallyHidden,
} from "../notice/page-style";
import { DeleteClubModal } from "./delete-club-modal";
import {
  AddButton,
  ClubFormActions,
  ClubFormBox,
  ErrorText,
  FileName,
  Hint,
  LeaderBadge,
  LeaderRadio,
  LogoBox,
  LogoField,
  LogoSide,
  MemberEmpty,
  MemberHead,
  MemberPicker,
  MemberSearch,
  MemberSearchInput,
  MemberSearchLabel,
  MemberTable,
  MemberTableBox,
  MoreButton,
  RemoveButton,
  ResultEmpty,
  ResultError,
  ResultItem,
  ResultList,
  ResultMore,
  ResultStatus,
  ResultText,
  SmallButton,
} from "./page-style";

const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

// 동아리 요청의 logo 값은 새로 고른 파일 이름을, 그대로 두면 저장된 값을 다시 보냄.
// 이미지는 저장한 뒤 따로 올림
interface Logo {
  // 동아리 요청에 보내는 값 (새로 고른 파일 이름 또는 저장된 로고)
  fileName: string;
  // 새로 고른 파일. 있으면 저장한 뒤 업로드함
  file?: File;
  // 보여 줄 이미지 주소 (새로 고른 파일의 data URL 또는 서버에 올린 로고)
  previewUrl?: string;
}

interface FormValues {
  name: string;
  // 교실 이름(2-3, 세미나 2-3 등). 예전 값(ROOM_2_3)은 2-3으로 바꿔 채움
  room: string;
  // 담당 선생님 id. 선택 목록 값이라 문자열이고 미지정이면 빈 값
  teacherId: string;
  logo: Logo | null;
  // 팀장을 포함한 구성원
  members: ClubStudentResponse[];
  leaderId: number | null;
}

const getInitialForm = (club?: ClubResponse): FormValues => ({
  name: club?.name ?? "",
  room: club?.room ? formatClubRoom(club.room) : "",
  teacherId: club?.teacher ? String(club.teacher.id) : "",
  logo:
    club?.logo || club?.logoUrl
      ? {
          fileName: club.logo,
          previewUrl: club.logoUrl ? clubLogoSrc(club.logoUrl) : undefined,
        }
      : null,
  members: club ? getClubMembers(club) : [],
  leaderId: club?.manager?.id ?? null,
});

const sameMembers = (a: ClubStudentResponse[], b: ClubStudentResponse[]) =>
  a.length === b.length &&
  a.every((member) => b.some((item) => item.id === member.id));

// 등록과 수정이 같은 폼을 씀. club이 있으면 수정 화면
export function ClubForm({ club }: { club?: ClubResponse }) {
  const router = useRouter();
  const id = useId();
  const initial = getInitialForm(club);
  const [name, setName] = useState(initial.name);
  const [room, setRoom] = useState(initial.room);
  const [teacherId, setTeacherId] = useState(initial.teacherId);
  const [logo, setLogo] = useState(initial.logo);
  const [logoError, setLogoError] = useState("");
  // 등록은 됐는데 로고 업로드가 실패했을 때 그 동아리 id. 다시 저장하면 새로 등록하지 않고 이 동아리를 고침
  const [createdId, setCreatedId] = useState<number | null>(null);
  const [members, setMembers] = useState(initial.members);
  const [leaderId, setLeaderId] = useState(initial.leaderId);
  const [memberQuery, setMemberQuery] = useState("");
  const [searchedQuery, setSearchedQuery] = useState("");
  // 검색 결과. 검색 중이면 null
  const [results, setResults] = useState<StudentResponse[] | null>(null);
  // 보이는 결과 말고도 찾은 학생이 더 있는지. 있으면 `더 보기`를 보여 줌
  const [hasMoreResults, setHasMoreResults] = useState(false);
  // `더 보기`로 결과를 더 받아 오는 중
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  // `저장하고 계속 등록`으로 방금 등록한 동아리 안내
  const [saved, setSaved] = useState("");
  const [nameError, setNameError] = useState("");
  const [roomError, setRoomError] = useState("");
  const [membersError, setMembersError] = useState("");
  // 다른 동아리가 쓰는 교실 · 선생님을 목록에서 빼는 데 씀. 불러오기 전에는 null
  const [clubs, setClubs] = useState<ClubResponse[] | null>(null);
  const [clubsError, setClubsError] = useState("");
  const [teachers, setTeachers] = useState<TeacherResponse[] | null>(null);
  const [teachersError, setTeachersError] = useState("");
  // 바뀌면 동아리 · 교직원 목록을 다시 받음 (계속 등록한 뒤 방금 쓴 교실 · 선생님을 빼려고)
  const [reloadKey, setReloadKey] = useState(0);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const roomRef = useRef<HTMLInputElement>(null);
  const memberSearchRef = useRef<HTMLInputElement>(null);
  const firstLeaderRef = useRef<HTMLInputElement>(null);
  // 진행 중인 저장 요청. 화면을 떠나면 취소해서 다른 화면을 목록으로 덮어쓰지 않게 함
  const requestRef = useRef<AbortController | null>(null);
  // 진행 중인 학생 검색. 다시 검색하거나 화면을 떠나면 취소함
  const searchRef = useRef<AbortController | null>(null);

  // 다른 화면에서 돌아와 다시 보일 때도 다시 받아 그사이 배정된 교실 · 선생님을 반영함
  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    const request = new AbortController();
    const isCancelled = (loadError: unknown) =>
      isAbortError(loadError) || request.signal.aborted;
    fetchAllClubs(request.signal)
      .then((list) => {
        setClubs(list);
        setClubsError("");
      })
      .catch((loadError: unknown) => {
        if (isCancelled(loadError)) return;
        setClubsError(errorMessage(loadError, "동아리 목록을 불러오지 못했습니다."));
      });
    // 실패해도 담당 선생님을 바꾸지 않으면 저장할 수 있어 필드 아래에만 알림
    fetchAllTeachers(request.signal)
      .then((list) => {
        setTeachers(list);
        setTeachersError("");
      })
      .catch((loadError: unknown) => {
        if (isCancelled(loadError)) return;
        setTeachersError(errorMessage(loadError, "교직원 목록을 불러오지 못했습니다."));
      });
    return () => request.abort();
  }, [router, reloadKey]);

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 다시 들어오면 처음 값으로 보이도록 숨겨질 때 초기화
  useLayoutEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
      searchRef.current?.abort();
      searchRef.current = null;
      const reset = getInitialForm(club);
      setName(reset.name);
      setRoom(reset.room);
      setTeacherId(reset.teacherId);
      setLogo(reset.logo);
      setLogoError("");
      setCreatedId(null);
      setMembers(reset.members);
      setLeaderId(reset.leaderId);
      setMemberQuery("");
      setSearchedQuery("");
      setResults(null);
      setSearchError("");
      setIsDeleteOpen(false);
      setSubmitting(false);
      setError("");
      setNameError("");
      setRoomError("");
      setMembersError("");
      setSaved("");
    };
  }, [club]);

  // 한 교실 · 한 선생님은 한 동아리만 맡음. 다른 동아리가 쓰는 교실은 적으면 바로 알리고,
  // 선생님은 목록에서 뺌. 지금 고른 선생님은 그사이 다른 동아리에 배정됐어도 선택이 풀려 보이지 않게 남김
  // 등록 뒤 로고만 실패해 다시 저장하는 경우 방금 만든 동아리도 자기 자신으로 봄
  const ownId = club?.id ?? createdId;
  const otherClubs = (clubs ?? []).filter((item) => item.id !== ownId);
  // 서버처럼 앞뒤 공백을 빼고 비교함. "2-3"과 "세미나 2-3"은 다른 교실
  // 옛 값(ROOM_2_3)을 그대로 적어도 "2-3"으로 바꿔 비교 · 저장함
  const trimmedRoom = formatClubRoom(room.trim());
  const roomOwner = trimmedRoom
    ? otherClubs.find(
        (item) => !!item.room && formatClubRoom(item.room) === trimmedRoom,
      )
    : undefined;
  const roomTakenError = roomOwner
    ? `이미 ${roomOwner.name} 동아리가 쓰는 교실입니다.`
    : "";
  const isTakenTeacher = (teacher: TeacherResponse) =>
    (!!teacher.club && teacher.club.id !== club?.id) ||
    otherClubs.some((item) => item.teacher?.id === teacher.id);
  // 교직원 목록을 못 받았으면 지금 담당 선생님만 남겨 그대로 저장하거나 지정을 풀 수 있게 함
  const teacherOptions: (ClubTeacherResponse & { label?: string })[] = teachers
    ? teachers
        .filter(
          (teacher) =>
            String(teacher.id) === teacherId || !isTakenTeacher(teacher),
        )
        .map((teacher) => ({
          id: teacher.id,
          name: teacher.name,
          label: formatTeacherChoice(teacher),
        }))
    : club?.teacher
      ? [club.teacher]
      : [];

  const isFull = members.length >= CLUB_MEMBER_MAX_COUNT;

  // 앞뒤 공백만 바꾼 것은 바뀐 내용으로 보지 않음
  const isChanged =
    name.trim() !== initial.name ||
    trimmedRoom !== initial.room ||
    teacherId !== initial.teacherId ||
    !!logo?.file ||
    (logo === null) !== (initial.logo === null) ||
    logo?.fileName !== initial.logo?.fileName ||
    leaderId !== initial.leaderId ||
    !sameMembers(members, initial.members);
  // 비어 있는 칸은 버튼을 막지 않고 누를 때 문구로 알림. 수정 화면의 `바뀐 것 없음`만 버튼을 막음
  const canSave = (!club || isChanged) && !submitting;
  const hasLeader = members.some((member) => member.id === leaderId);

  const { leaveModal, confirmLeave, leave, markSaved } = useLeaveGuard(
    isChanged,
    "/club",
  );
  const goToList = () => leave("/club");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSave) return;
    // 어느 버튼으로 제출했는지로 `저장하고 계속 등록`을 알아봄. 수정 화면에는 그 버튼이 없음
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const keepGoing = !club && submitter?.dataset.continue === "true";
    const nextMembersError =
      members.length === 0
        ? "구성원을 한 명 이상 추가하세요."
        : !hasLeader
          ? "팀장을 지정하세요."
          : "";
    // 앞뒤 공백 때문에 잘리지 않도록 입력칸이 아니라 공백을 뺀 뒤 길이를 확인함
    const nextRoomError =
      trimmedRoom === ""
        ? "사용 교실을 입력하세요."
        : trimmedRoom.length > CLUB_ROOM_MAX_LENGTH
          ? `사용 교실은 ${CLUB_ROOM_MAX_LENGTH}자까지 적을 수 있습니다.`
          : "";
    if (
      name.trim() === "" ||
      nextRoomError ||
      roomTakenError ||
      nextMembersError
    ) {
      setNameError(name.trim() === "" ? "동아리명을 입력하세요." : "");
      setRoomError(nextRoomError);
      setMembersError(nextMembersError);
      if (name.trim() === "") nameRef.current?.focus();
      else if (nextRoomError || roomTakenError) roomRef.current?.focus();
      else if (members.length === 0) memberSearchRef.current?.focus();
      else firstLeaderRef.current?.focus();
      return;
    }
    if (leaderId === null) return;

    const request = new AbortController();
    requestRef.current = request;
    setSubmitting(true);
    setError("");
    // 서버가 막았던 교실 오류는 다시 보내면 새 응답으로 판단함
    setRoomError("");
    setSaved("");
    const body: ClubRequest = {
      // 앞뒤 공백은 바뀐 내용으로 보지 않으므로 빼고 보냄
      name: name.trim(),
      // 서버가 logo 문자열을 비울 수 없게 받아서, 이미지를 지워도 수정할 때는 저장된 값을 그대로 보냄
      logo: logo?.fileName ?? club?.logo ?? "",
      room: trimmedRoom,
      manager: leaderId,
      // 팀장도 구성원이라 같이 보냄
      member: members.map((member) => member.id),
      teacher: teacherId ? Number(teacherId) : null,
    };
    try {
      let savedId = club?.id ?? createdId;
      if (savedId !== null) {
        await updateClub(savedId, body, request.signal);
      } else {
        savedId = await createClub(body, request.signal);
        setCreatedId(savedId);
      }
      // 등록은 됐지만 응답에서 새 번호를 읽지 못해 로고를 올리지 못함.
      // 다시 저장하면 동아리가 하나 더 생기므로 다시 시도하게 두지 않고 폼을 비움
      const logoSkipped = Boolean(logo?.file) && savedId === null;
      // 동아리를 저장한 뒤에 로고를 올리거나 지움. 실패해도 동아리는 이미 저장됐음을 알림
      try {
        if (logo?.file && savedId !== null) {
          await uploadClubLogo(savedId, logo.file, request.signal);
        } else if (club?.logoUrl && logo === null) {
          await deleteClubLogo(club.id, request.signal);
        }
      } catch (logoFailure) {
        if (isAbortError(logoFailure) || request.signal.aborted) return;
        setError(
          `동아리는 저장했지만 로고는 처리하지 못했습니다. ${errorMessage(logoFailure, "다시 시도해 주세요.")} 저장을 다시 누르면 로고만 다시 시도합니다.`,
        );
        return;
      }
      if (!request.signal.aborted) {
        requestRef.current = null;
        if (keepGoing || logoSkipped) {
          // 폼을 비우고 이어서 등록. 저장 중에 막혀 있던 칸을 먼저 풀어야 포커스가 감
          searchRef.current?.abort();
          searchRef.current = null;
          // 목록을 다시 받기 전에도 방금 쓴 교실 · 선생님을 선택지에서 빼도록 저장한 동아리를 넣음
          const savedTeacher = teacherOptions.find(
            (option) => String(option.id) === teacherId,
          );
          flushSync(() => {
            setClubs((prev) =>
              prev && [
                ...prev,
                {
                  // 다시 받으면 서버가 정한 값으로 바뀜. 등록 화면에는 비교할 동아리가 없어 값은 상관없음
                  id: -1,
                  name: body.name,
                  logo: body.logo,
                  logoUrl: null,
                  room: body.room,
                  manager: members.find((m) => m.id === leaderId) ?? null,
                  member: members,
                  teacher: savedTeacher
                    ? { id: savedTeacher.id, name: savedTeacher.name }
                    : null,
                },
              ],
            );
            setName("");
            setRoom("");
            setTeacherId("");
            setLogo(null);
            setLogoError("");
            setCreatedId(null);
            setMembers([]);
            setLeaderId(null);
            setMemberQuery("");
            setSearchedQuery("");
            setResults(null);
            setSearchError("");
            setSubmitting(false);
            setSaved(`${body.name} 동아리 등록됨`);
            if (logoSkipped) {
              setError(
                `${body.name} 동아리는 등록했지만 로고는 올리지 못했습니다. 동아리 목록에서 ${body.name}을(를) 열어 로고를 올려 주세요.`,
              );
            }
          });
          setReloadKey((key) => key + 1);
          nameRef.current?.focus();
          markSaved();
        } else {
          // 목록으로 가는 동안 저장을 한 번 더 누르지 않도록 잠금을 풀지 않음
          goToList();
        }
      }
    } catch (saveError) {
      if (isAbortError(saveError) || request.signal.aborted) return;
      // 그사이 다른 동아리가 같은 교실을 씀. 교실 칸에 알리고 동아리 목록을 다시 받아 어느 동아리인지 보여 줌
      if (
        saveError instanceof ApiError &&
        saveError.code === "ROOM_ALREADY_IN_USE"
      ) {
        requestRef.current = null;
        flushSync(() => {
          setSubmitting(false);
          setRoomError("이미 다른 동아리가 쓰는 교실입니다.");
        });
        roomRef.current?.focus();
        setReloadKey((key) => key + 1);
        return;
      }
      setError(errorMessage(saveError, "동아리를 저장하지 못했습니다."));
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setSubmitting(false);
      }
    }
  };

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // 같은 파일을 다시 골라도 change가 일어나도록 비움
    event.target.value = "";
    if (!file) return;

    if (!LOGO_TYPES.includes(file.type)) {
      setLogoError("PNG, JPG, WEBP 파일만 올릴 수 있습니다.");
      return;
    }
    if (file.size > CLUB_LOGO_MAX_BYTES) {
      setLogoError("로고 파일은 2MB 이하만 올릴 수 있습니다.");
      return;
    }
    // 파일 이름을 로고 값으로 보내므로 서버 길이 한도를 넘으면 받지 않음
    if (file.name.length > CLUB_LOGO_MAX_LENGTH) {
      setLogoError(`파일 이름은 ${CLUB_LOGO_MAX_LENGTH}자까지 쓸 수 있습니다.`);
      return;
    }

    // 미리보기는 data URL로 만들어 따로 해제할 주소가 남지 않게 함
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      setLogo({ fileName: file.name, file, previewUrl: reader.result });
      setLogoError("");
    };
    reader.readAsDataURL(file);
  };

  // append(`더 보기`)는 같은 검색어로 더 많이 받아 오며, 그동안 · 실패해도 지금 결과를 그대로 둠
  const searchMembers = async (keyword: string, append = false) => {
    searchRef.current?.abort();
    searchRef.current = null;
    setSearchedQuery(keyword);
    setSearchError("");
    setLoadingMore(append);
    if (!append) {
      setResults(null);
      setHasMoreResults(false);
    }
    if (!keyword) return;

    const limit = (append ? (results?.length ?? 0) : 0) + SEARCH_RESULTS_STEP;
    const request = new AbortController();
    searchRef.current = request;
    try {
      const found = await searchStudents(keyword, limit, request.signal);
      if (!request.signal.aborted) {
        setResults(found.students);
        setHasMoreResults(found.hasMore);
      }
    } catch (searchFailure) {
      if (isAbortError(searchFailure) || request.signal.aborted) return;
      setSearchError(errorMessage(searchFailure, "학생을 검색하지 못했습니다."));
    } finally {
      if (searchRef.current === request) {
        searchRef.current = null;
        setLoadingMore(false);
      }
    }
  };

  // 폼 안에 폼을 둘 수 없어 Enter를 직접 받아 학생 검색만 함
  const handleMemberQueryKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
    searchMembers(memberQuery.trim());
  };

  const addMember = (student: StudentResponse) => {
    if (isFull) return;
    setMembers((prev) => [
      ...prev,
      {
        id: student.id,
        studentNumber: student.studentNumber,
        name: student.name,
      },
    ]);
    // 처음 추가한 학생은 바로 팀장으로 지정
    if (members.length === 0) setLeaderId(student.id);
    setMembersError("");
  };

  const removeMember = (member: ClubStudentResponse) => {
    setMembers((prev) => prev.filter((item) => item.id !== member.id));
    if (leaderId === member.id) setLeaderId(null);
  };

  const renderResult = (student: StudentResponse) => {
    const isAdded = members.some((member) => member.id === student.id);
    // 한 학생은 한 동아리에만 들어갈 수 있음
    const isInOtherClub = !!student.club && student.club.id !== club?.id;
    const affiliation = isAdded
      ? "이미 추가됨"
      : student.club
        ? `${student.club.name} 소속`
        : "소속 없음";

    return (
      <ResultItem key={student.id}>
        <ResultText data-added={isAdded ? "" : undefined}>
          <strong>{student.name}</strong>
          <span>
            {formatStudentNumber(student.studentNumber)} · {affiliation}
          </span>
        </ResultText>
        {isAdded ? (
          <ResultStatus>추가됨</ResultStatus>
        ) : isInOtherClub ? (
          <ResultStatus>추가 불가</ResultStatus>
        ) : isFull ? (
          // 서버가 구성원을 최대 50명까지만 받음
          <ResultStatus>최대 {CLUB_MEMBER_MAX_COUNT}명</ResultStatus>
        ) : (
          <AddButton
            type="button"
            aria-label={`${student.name} 구성원으로 추가`}
            disabled={submitting}
            onClick={() => addMember(student)}
          >
            + 추가
          </AddButton>
        )}
      </ResultItem>
    );
  };

  return (
    <ClubPage>
      <PageHead>
        <PageHeading>
          <PageTitle>{club ? "동아리 수정" : "동아리 등록"}</PageTitle>
          <PageDescription>
            {club
              ? [
                  club.name,
                  initial.room,
                  `구성원 ${initial.members.length}명`,
                ]
                  .filter(Boolean)
                  .join(" · ")
              : "새 동아리를 만들고 구성원을 추가합니다."}
          </PageDescription>
        </PageHeading>
      </PageHead>

      <ClubFormBox onSubmit={handleSubmit} noValidate>
        <FormCard>
          <FormField>
            <FieldLabel htmlFor={`${id}-name`}>
              동아리명<RequiredMark aria-hidden="true">*</RequiredMark>
            </FieldLabel>
            <TitleInput
              ref={nameRef}
              id={`${id}-name`}
              value={name}
              placeholder="동아리명을 입력하세요"
              maxLength={CLUB_NAME_MAX_LENGTH}
              aria-required="true"
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? `${id}-name-error` : undefined}
              disabled={submitting}
              onChange={(event) => {
                setName(event.target.value);
                setNameError("");
              }}
            />
            {nameError && (
              <ErrorText id={`${id}-name-error`} role="alert">
                {nameError}
              </ErrorText>
            )}
          </FormField>

          <FormField role="group" aria-labelledby={`${id}-logo-label`}>
            <FieldLabel as="span" id={`${id}-logo-label`}>
              로고
            </FieldLabel>
            <LogoField>
              <LogoBox>
                {logo?.previewUrl ? (
                  // 고른 파일의 data URL이거나 서버 로고 주소라 next/image 최적화 대상이 아님
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo.previewUrl} alt={`${name || "동아리"} 로고`} />
                ) : logo ? (
                  "로고"
                ) : (
                  "미등록"
                )}
              </LogoBox>
              <LogoSide>
                <SmallButton
                  type="button"
                  disabled={submitting}
                  onClick={() => logoInputRef.current?.click()}
                >
                  {logo ? "이미지 변경" : "이미지 업로드"}
                </SmallButton>
                {/* 파일 선택 창은 위 버튼으로 엶 */}
                <input
                  ref={logoInputRef}
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                  aria-label="동아리 로고 이미지 파일"
                  hidden
                  onChange={handleLogoChange}
                />
                {logo && (
                  <SmallButton
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      setLogo(null);
                      setLogoError("");
                    }}
                  >
                    이미지 삭제
                  </SmallButton>
                )}
                <Hint>PNG·JPG·WEBP, 2MB 이하</Hint>
                {logo && <FileName>{logo.fileName}</FileName>}
                {logoError && <ErrorText role="alert">{logoError}</ErrorText>}
              </LogoSide>
            </LogoField>
          </FormField>

          <FormField>
            <FieldLabel htmlFor={`${id}-room`}>
              사용 교실<RequiredMark aria-hidden="true">*</RequiredMark>
            </FieldLabel>
            <TitleInput
              ref={roomRef}
              id={`${id}-room`}
              value={room}
              placeholder="교실 이름을 입력하세요"
              aria-required="true"
              disabled={submitting}
              aria-invalid={roomTakenError || roomError ? true : undefined}
              aria-describedby={
                roomTakenError || roomError
                  ? `${id}-room-hint ${id}-room-error`
                  : `${id}-room-hint`
              }
              onChange={(event) => {
                setRoom(event.target.value);
                setRoomError("");
              }}
            />
            <Hint id={`${id}-room-hint`}>
              교실 이름을 적습니다. 예: 2-3, 세미나 2-3, 인공지능 1실
            </Hint>
            {(roomTakenError || roomError) && (
              <ErrorText id={`${id}-room-error`} role="alert">
                {roomTakenError || roomError}
              </ErrorText>
            )}
            {clubsError && <ErrorText role="alert">{clubsError}</ErrorText>}
          </FormField>

          <FormField>
            <FieldLabel htmlFor={`${id}-teacher`}>담당 선생님</FieldLabel>
            <SearchSelect
              id={`${id}-teacher`}
              value={teacherId}
              options={teacherOptions.map((option) => ({
                value: String(option.id),
                label: option.label ?? option.name,
              }))}
              placeholder="교직원 이름 검색"
              status={
                teachers === null
                  ? teachersError || "교직원 목록을 불러오는 중입니다."
                  : undefined
              }
              disabled={submitting}
              aria-describedby={`${id}-teacher-hint`}
              onChange={setTeacherId}
            />
            <Hint id={`${id}-teacher-hint`}>
              선택하지 않아도 됩니다. 지정하면 교직원 관리의 담당 동아리에
              반영되며, 이미 다른 동아리를 맡은 교직원은 목록에 나오지 않습니다.
            </Hint>
            {teachersError && <ErrorText role="alert">{teachersError}</ErrorText>}
          </FormField>

          <FormField role="group" aria-labelledby={`${id}-member-label`}>
            <FieldLabel as="span" id={`${id}-member-label`}>
              구성원 · 팀장<RequiredMark aria-hidden="true">*</RequiredMark>
            </FieldLabel>
            <MemberPicker>
              <MemberSearchLabel htmlFor={`${id}-member-search`}>
                검색으로 추가하기
              </MemberSearchLabel>
              <MemberSearch>
                <MemberSearchInput
                  ref={memberSearchRef}
                  id={`${id}-member-search`}
                  type="search"
                  value={memberQuery}
                  placeholder="이름이나 학번 (예: 홍길동, 2101)"
                  aria-invalid={
                    membersError && members.length === 0 ? true : undefined
                  }
                  aria-describedby={
                    membersError ? `${id}-members-error` : undefined
                  }
                  disabled={submitting}
                  onChange={(event) => setMemberQuery(event.target.value)}
                  onKeyDown={handleMemberQueryKeyDown}
                />
                <SecondaryButton
                  type="button"
                  disabled={submitting}
                  onClick={() => searchMembers(memberQuery.trim())}
                >
                  학생 검색
                </SecondaryButton>
              </MemberSearch>

              {searchedQuery && (
                <ResultList aria-label="학생 검색 결과" aria-live="polite">
                  {results === null ? (
                    searchError ? (
                      <ResultError>{searchError}</ResultError>
                    ) : (
                      <ResultEmpty>학생을 검색하는 중입니다.</ResultEmpty>
                    )
                  ) : results.length === 0 ? (
                    <ResultEmpty>검색 결과가 없습니다.</ResultEmpty>
                  ) : (
                    <>
                      {results.map(renderResult)}
                      {/* 더 보기에 실패해도 받아 둔 결과는 그대로 두고 아래에 알림 */}
                      {searchError && <ResultError>{searchError}</ResultError>}
                      {hasMoreResults && (
                        <ResultMore>
                          <MoreButton
                            type="button"
                            disabled={submitting || loadingMore}
                            onClick={() => searchMembers(searchedQuery, true)}
                          >
                            {loadingMore ? "불러오는 중…" : "검색 결과 더 보기"}
                          </MoreButton>
                        </ResultMore>
                      )}
                    </>
                  )}
                </ResultList>
              )}

              <MemberHead>
                <strong>구성원 {members.length}명</strong>
                <span>팀장은 구성원 중에서만 지정할 수 있습니다</span>
              </MemberHead>
              <MemberTableBox>
                <MemberTable aria-label="구성원 목록">
                  <thead>
                    <tr>
                      <th scope="col">팀장</th>
                      <th scope="col">이름</th>
                      <th scope="col">학년/반/번호</th>
                      <th scope="col">
                        <VisuallyHidden>표시</VisuallyHidden>
                      </th>
                      <th scope="col">
                        <VisuallyHidden>관리</VisuallyHidden>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((member) => {
                      const isLeader = member.id === leaderId;

                      return (
                        <tr
                          key={member.id}
                          data-leader={isLeader ? "" : undefined}
                        >
                          <td>
                            <LeaderRadio
                              ref={
                                member.id === members[0]?.id
                                  ? firstLeaderRef
                                  : undefined
                              }
                              type="radio"
                              name={`${id}-leader`}
                              checked={isLeader}
                              disabled={submitting}
                              aria-label={`${member.name} 팀장으로 지정`}
                              aria-describedby={
                                membersError ? `${id}-members-error` : undefined
                              }
                              onChange={() => {
                                setLeaderId(member.id);
                                setMembersError("");
                              }}
                            />
                          </td>
                          <td>{member.name}</td>
                          <td>{formatStudentNumber(member.studentNumber)}</td>
                          <td>{isLeader && <LeaderBadge>팀장</LeaderBadge>}</td>
                          <td>
                            <RemoveButton
                              type="button"
                              aria-label={`${member.name} 구성원에서 제거`}
                              disabled={submitting}
                              onClick={() => removeMember(member)}
                            >
                              제거
                            </RemoveButton>
                          </td>
                        </tr>
                      );
                    })}
                    {members.length === 0 && (
                      <tr>
                        <MemberEmpty colSpan={5}>
                          위 검색창에서 이름이나 학번으로 학생을 찾아 추가하세요.
                        </MemberEmpty>
                      </tr>
                    )}
                  </tbody>
                </MemberTable>
              </MemberTableBox>
            </MemberPicker>
            {membersError && (
              <ErrorText id={`${id}-members-error`} role="alert">
                {membersError}
              </ErrorText>
            )}
            <Hint>
              이름이나 학번으로 검색한 뒤 결과의 추가 버튼을 눌러 구성원에
              넣고, 그중 한 명을 팀장으로 지정합니다. 한 학생은 한 동아리에만
              들어갈 수 있어 다른 동아리 소속 학생은 추가할 수 없습니다.
            </Hint>
          </FormField>

          {club && !isChanged && !submitting && (
            <Hint id={`${id}-unchanged`}>바꾼 내용이 없어 저장할 수 없습니다.</Hint>
          )}
        </FormCard>

        {error && <FormError role="alert">{error}</FormError>}
        {saved && <FormSuccess role="status">{saved}</FormSuccess>}

        <ClubFormActions>
          {club && (
            <DangerOutlineButton
              type="button"
              disabled={submitting}
              onClick={() => setIsDeleteOpen(true)}
            >
              삭제
            </DangerOutlineButton>
          )}
          <ActionGroup>
            <SecondaryButton
              type="button"
              disabled={submitting}
              onClick={() => confirmLeave(goToList)}
            >
              취소
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              disabled={!canSave}
              aria-describedby={
                club && !isChanged && !submitting ? `${id}-unchanged` : undefined
              }
            >
              {submitting ? "저장 중…" : "저장"}
            </PrimaryButton>
            {!club && (
              <SecondaryButton
                type="submit"
                data-continue="true"
                disabled={submitting}
              >
                저장하고 계속 등록
              </SecondaryButton>
            )}
          </ActionGroup>
        </ClubFormActions>
      </ClubFormBox>

      {club && isDeleteOpen && (
        <DeleteClubModal
          club={club}
          onClose={() => setIsDeleteOpen(false)}
          onDeleted={goToList}
        />
      )}
      {leaveModal}
    </ClubPage>
  );
}

// 수정 화면. 동아리를 불러온 뒤 같은 폼을 띄움
export function ClubEditForm({ id }: { id: string }) {
  const router = useRouter();
  // 서버 id는 숫자라 그 밖의 주소는 서버에 묻지 않고 없는 동아리로 봄
  const isValidId = /^\d+$/.test(id);
  // version은 다시 불러온 내용이 바뀌었을 때만 올려 폼을 새로 그림
  const [loaded, setLoaded] = useState<{
    club: ClubResponse;
    version: number;
  } | null>(null);
  const [loadError, setLoadError] = useState<{
    message: string;
    notFound: boolean;
  } | null>(null);
  // 바뀌면 동아리를 다시 불러옴 (다시 시도)
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    if (!isValidId) return;
    const request = new AbortController();
    fetchClub(id, request.signal)
      .then((club) => {
        // 같은 동아리를 다시 불러와도 입력 중인 폼이 초기화되지 않도록 내용이 같으면 그대로 둠
        setLoaded((prev) =>
          prev && JSON.stringify(prev.club) === JSON.stringify(club)
            ? prev
            : { club, version: (prev?.version ?? 0) + 1 },
        );
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setLoadError({
          message: errorMessage(error, "동아리를 불러오지 못했습니다."),
          notFound: isNotFoundError(error),
        });
      });
    return () => request.abort();
  }, [id, isValidId, router, reloadKey]);

  // 저장하고 목록으로 가도 이 화면은 숨겨진 채 상태가 남음. 돌아왔을 때 다시 불러오기 전에
  // 이전 내용으로 저장해 서버의 새 내용을 덮어쓰지 않도록, 숨겨질 때 불러온 동아리를 비움
  useLayoutEffect(() => {
    return () => setLoaded(null);
  }, []);

  const status = isValidId
    ? loadError
    : { message: "동아리를 찾을 수 없습니다.", notFound: true };

  if (loaded && !status) {
    return <ClubForm key={loaded.version} club={loaded.club} />;
  }

  return (
    <ClubPage>
      <PageHead>
        <PageHeading>
          <PageTitle>동아리 수정</PageTitle>
        </PageHeading>
      </PageHead>
      {status ? (
        <LoadStatus role="alert">
          <p>{status.message}</p>
          <ActionGroup>
            {/* 없는 동아리(404)는 다시 불러와도 같으므로 목록으로만 보냄 */}
            {!status.notFound && (
              <SecondaryButton
                type="button"
                onClick={() => {
                  setLoadError(null);
                  setReloadKey((key) => key + 1);
                }}
              >
                다시 시도
              </SecondaryButton>
            )}
            <PrimaryLink href="/club">목록으로</PrimaryLink>
          </ActionGroup>
        </LoadStatus>
      ) : (
        <LoadStatus role="status">
          <p>동아리를 불러오는 중입니다.</p>
        </LoadStatus>
      )}
    </ClubPage>
  );
}
