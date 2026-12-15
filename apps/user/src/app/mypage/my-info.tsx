"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@xquare/api";
import { api } from "@/lib/api";
import { currentPath, withReturnPath } from "@/lib/return-path";
import { Tag } from "../../components/tag";
import { AccountDetails, AccountRow, ActionButton } from "./page-style";

// GET /users/me 응답 (Swagger MyInfoResponse)
export interface MyInfo {
  id: number;
  username: string;
  name: string;
  studentNumber: number | null;
  email: string;
  role: "USER" | "ADMIN" | "SCHEDULE_MANAGER";
}

const ROLE_LABELS: Record<MyInfo["role"], string> = {
  USER: "사용자",
  ADMIN: "관리자",
  SCHEDULE_MANAGER: "일정 관리자",
};

export type MyInfoState =
  | { kind: "loading" }
  | { kind: "error"; message: string; retry: () => void }
  | { kind: "loaded"; info: MyInfo };

// 로그인한 사용자 정보. 로그인하지 않았으면 로그인 화면으로 보내고, 로그인하면 이 화면으로 돌아오게 함
// redirectToLogin이 false면 보내지 않고 loading으로 둠 (화면이 직접 로그인 안내를 할 때)
export function useMyInfo({ redirectToLogin = true } = {}): MyInfoState {
  const router = useRouter();
  const [info, setInfo] = useState<MyInfo | null>(null);
  const [error, setError] = useState("");
  // 바뀌면 다시 불러옴 (다시 시도)
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      if (redirectToLogin) {
        router.replace(withReturnPath("/login", currentPath()));
      }
      return;
    }
    const request = new AbortController();
    api
      .get<MyInfo>("/users/me", { signal: request.signal })
      .then((loaded) => {
        setInfo(loaded);
        setError("");
      })
      .catch((caught: unknown) => {
        if (request.signal.aborted) return;
        setError(
          caught instanceof ApiError
            ? caught.message
            : "계정 정보를 불러오지 못했습니다.",
        );
      });
    return () => request.abort();
  }, [router, reloadKey, redirectToLogin]);

  if (error) {
    return {
      kind: "error",
      message: error,
      retry: () => {
        setError("");
        setReloadKey((key) => key + 1);
      },
    };
  }
  return info ? { kind: "loaded", info } : { kind: "loading" };
}

// 상단 "이름 · 아이디"
export const myInfoLead = (state: MyInfoState) =>
  state.kind === "loaded" ? `${state.info.name} · ${state.info.username}` : "";

// 계정 정보 표
export function MyInfoDetails({ state }: { state: MyInfoState }) {
  if (state.kind === "error") {
    return (
      <AccountDetails>
        <AccountRow role="alert">
          <dt>계정 정보</dt>
          <dd>
            {state.message}{" "}
            <ActionButton type="button" onClick={state.retry}>
              다시 시도
            </ActionButton>
          </dd>
        </AccountRow>
      </AccountDetails>
    );
  }

  const info = state.kind === "loaded" ? state.info : null;
  const rows = [
    ["아이디", info?.username],
    ["이름", info?.name],
    ["학교 이메일", info?.email],
    ["권한", info && ROLE_LABELS[info.role]],
  ] as const;

  return (
    <AccountDetails aria-busy={!info || undefined}>
      {rows.map(([label, value]) => (
        <AccountRow key={label}>
          <dt>{label}</dt>
          <dd>
            {value === undefined ? (
              "불러오는 중입니다."
            ) : label === "권한" ? (
              <Tag $tone="neutral">{value}</Tag>
            ) : (
              value
            )}
          </dd>
        </AccountRow>
      ))}
    </AccountDetails>
  );
}
