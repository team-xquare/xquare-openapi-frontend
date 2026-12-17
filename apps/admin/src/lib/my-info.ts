import { useSyncExternalStore } from "react";
import { api } from "./api";
import { guardedLeave } from "./use-leave-guard";

// GET /users/me 응답
export interface MyInfo {
  id: number;
  username: string;
  name: string;
  studentNumber?: number;
  email: string;
  role: "USER" | "ADMIN" | "SCHEDULE_MANAGER";
}

// 관리자 권한이 없는 계정을 거절하고 403 화면으로 보낼 때 붙이는 이유 (/forbidden?reason=not-admin)
export const NOT_ADMIN_REASON = "not-admin";

export function getAdminHome(role: MyInfo["role"] | undefined) {
  if (role === "ADMIN") return "/";
  if (role === "SCHEDULE_MANAGER") return "/schedule";
  return null;
}

// 지금 토큰의 내 정보. 페이지를 옮길 때마다 다시 부르지 않도록 한 번 받아 두고,
// 이 탭에서 로그인 · 로그아웃하면 비움 (새로고침하면 다시 받음)
let current: MyInfo | null = null;
let pending: Promise<MyInfo> | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// 받아 둔 내 정보. 아직 없거나 서버 렌더링 중이면 null
export function useMyInfo() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}

// 받아 둔 정보가 있으면 그대로 쓰고, 없으면(refresh면 항상) /users/me를 부름
export function loadMyInfo(refresh = false): Promise<MyInfo> {
  if (current && !refresh) return Promise.resolve(current);
  // refresh면 진행 중인 요청을 기다리지 않음. 그 요청은 바뀌기 전 토큰으로 보냈을 수 있음.
  // 새 요청을 pending에 넣으면 이전 요청은 끝날 때 결과를 버리고 이 요청을 따름
  if (pending && !refresh) return pending;

  const request: Promise<MyInfo> = api.get<MyInfo>("/users/me").then(
    (info) => {
      // 기다리는 사이 로그인 · 로그아웃했으면 이전 계정 정보는 버리고 지금 토큰으로 다시 받음
      if (pending !== request) return loadMyInfo();
      pending = null;
      current = info;
      emit();
      return info;
    },
    (error: unknown) => {
      if (pending !== request) return loadMyInfo();
      pending = null;
      throw error;
    },
  );
  pending = request;
  return request;
}

// 다시 확인하는 중인지. 여러 요청이 한꺼번에 403이어도 한 번만 확인함
let rechecking = false;

// 화면을 쓰다 403을 받으면 그사이 권한이 바뀌었을 수 있어 역할을 다시 확인함.
// 역할이 바뀌었으면 받아 둔 정보를 바꿔 AppLayout이 그 역할의 화면(또는 403 화면)으로 보냄.
// 작성 중인 화면이면 나가기 확인을 받은 뒤에 바꿈. 그대로면 화면에 남아 403 문구만 보여 줌
export function recheckRole() {
  const before = current?.role;
  // 내 정보를 받기 전에는 AppLayout이 화면을 그리지 않고 직접 확인하므로 여기서 할 일이 없음
  if (rechecking || !before) return;
  rechecking = true;
  api.get<MyInfo>("/users/me").then(
    (info) => {
      rechecking = false;
      // 그사이 로그인 · 로그아웃했으면 그쪽 확인을 따름
      if (current?.role !== before || info.role === before) return;
      guardedLeave(() => {
        current = info;
        emit();
      });
    },
    () => {
      rechecking = false;
    },
  );
}

// 받아 둔 내 정보를 버림. 로그인한 뒤 새 계정 정보를 받기 전에 부름
export function resetMyInfo() {
  pending = null;
  current = null;
  emit();
}

// 토큰과 받아 둔 내 정보를 함께 지움
export function logout() {
  // 서버 응답은 기다리지 않음. 토큰은 바로 지워짐
  void api.auth.logout();
  resetMyInfo();
}
