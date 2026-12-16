import { ApiError } from "@xquare/api";
import { failureMessage } from "../error-content";
import { api } from "../../lib/api";

export interface ApiKeyRenewResult {
  issuedAt: string;
  expiresAt: string;
}

// 키 값과 발급일은 그대로 두고 만료일만 오늘부터 60일로 늘림. 이미 만료된 키도 갱신됨
export const renewProjectApiKey = (
  projectId: number,
  emailVerifiedToken: string,
) =>
  api.post<ApiKeyRenewResult>(`/projects/${projectId}/api-key/renew`, {
    emailVerifiedToken,
  });

export interface ApiKeyReissueResult extends ApiKeyRenewResult {
  // 키 원문. 이 응답에서만 볼 수 있음
  apiKey: string;
}

// 키 값을 새로 발급하고 기존 키는 바로 폐기됨
export const reissueProjectApiKey = (
  projectId: number,
  emailVerifiedToken: string,
) =>
  api.post<ApiKeyReissueResult>(`/projects/${projectId}/api-key/reissue`, {
    emailVerifiedToken,
  });

export const renewErrorMessage = (
  error: unknown,
  action: "갱신" | "재발급" = "갱신",
) => {
  if (!(error instanceof ApiError)) {
    return `키를 ${action}하지 못했습니다. 잠시 후 다시 시도해주세요.`;
  }
  switch (error.code) {
    case "EMAIL_NOT_VERIFIED":
      return "이메일 인증이 만료되었습니다. 다시 인증해 주세요.";
    case "PROJECT_NOT_FOUND":
      return "프로젝트를 찾을 수 없습니다. 이미 삭제된 프로젝트일 수 있습니다.";
    case "API_KEY_NOT_ISSUED":
      return "아직 API 키가 발급되지 않은 프로젝트입니다. 분야를 처음 신청하면 키가 발급됩니다.";
    default:
      return failureMessage(
        error,
        `키를 ${action}하지 못했습니다. 잠시 후 다시 시도해주세요.`,
      );
  }
};

const toDateText = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

// 날짜 기준 남은 일수. 당일이면 0, 지났으면 음수
export const daysUntil = (expiresAt: Date, now = new Date()) => {
  const dayMs = 24 * 60 * 60 * 1000;
  const startOfDay = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return Math.round((startOfDay(expiresAt) - startOfDay(now)) / dayMs);
};

// 만료일을 "2026-12-20 (60일 남음)"처럼 보여 줌. 당일이면 "오늘 만료", 지났으면 "만료됨"
export const formatExpiry = (expiresAt: Date, now = new Date()) => {
  const daysLeft = daysUntil(expiresAt, now);
  const left =
    daysLeft < 0
      ? "만료됨"
      : daysLeft === 0
        ? "오늘 만료"
        : `${daysLeft}일 남음`;
  return `${toDateText(expiresAt)} (${left})`;
};
