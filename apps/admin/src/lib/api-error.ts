import { ApiError } from "@xquare/api";

// 화면을 떠나 직접 취소한 요청. 실패로 보여 주지 않음
export const isAbortError = (error: unknown) =>
  error instanceof Error && error.name === "AbortError";

export const isNotFoundError = (error: unknown) =>
  error instanceof ApiError && error.status === 404;

// 서버 에러는 서버 문구 그대로, 그 밖의 예외는 기본 문구.
// 403은 열어 둔 사이 계정 권한이 바뀐 경우라 서버 문구 대신 그렇게 알림 (역할은 api가 다시 확인함)
export const errorMessage = (error: unknown, fallback: string) =>
  error instanceof ApiError
    ? error.status === 403
      ? "이 작업을 할 권한이 없습니다. 계정 권한이 바뀌었을 수 있습니다."
      : error.message
    : fallback;
