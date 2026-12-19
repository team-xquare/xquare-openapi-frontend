import { useEffect, useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { errorMessage, isAbortError, isNotFoundError } from "@/lib/api-error";

type State<T> =
  | { id: string; kind: "loaded"; data: T }
  | { id: string; kind: "notFound" }
  | { id: string; kind: "error"; message: string };

export type DetailStatus =
  | { kind: "loading" }
  | { kind: "loaded" }
  | { kind: "notFound" }
  | { kind: "error"; message: string };

// 상세 화면의 데이터 하나를 브라우저에서 불러옴.
// load는 렌더마다 바뀌지 않는 함수여야 하고, 없는 대상이면 404 오류나 null을 줌
export function useDetail<T>({
  id,
  valid,
  load,
  fallbackMessage,
}: {
  id: string;
  // false면 서버에 묻지 않고 없는 대상으로 봄
  valid: boolean;
  load: (id: string, signal: AbortSignal) => Promise<T | null>;
  fallbackMessage: string;
}) {
  const router = useRouter();
  // 어느 id의 결과인지 함께 둠. id가 바뀌면 새로 받을 때까지 불러오는 중
  const [state, setState] = useState<State<T> | null>(null);
  // 바뀌면 다시 불러옴 (다시 시도)
  const [reloadKey, setReloadKey] = useState(0);

  // 다른 화면에서 돌아와 다시 보일 때도 effect가 다시 돌아 최신 값을 받음
  useEffect(() => {
    // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인
    if (!api.auth.isLoggedIn()) {
      router.replace("/login");
      return;
    }
    if (!valid) return;
    const request = new AbortController();
    load(id, request.signal)
      .then((data) => {
        if (request.signal.aborted) return;
        setState(
          data === null ? { id, kind: "notFound" } : { id, kind: "loaded", data },
        );
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || request.signal.aborted) return;
        setState(
          isNotFoundError(error)
            ? { id, kind: "notFound" }
            : {
                id,
                kind: "error",
                message: errorMessage(error, fallbackMessage),
              },
        );
      });
    return () => request.abort();
  }, [router, id, valid, load, fallbackMessage, reloadKey]);

  // 수정하고 돌아왔을 때 고치기 전 값이 잠깐 보이지 않도록 숨겨질 때 비움
  useLayoutEffect(() => {
    return () => setState(null);
  }, []);

  const current = state?.id === id ? state : null;
  const status: DetailStatus = !valid
    ? { kind: "notFound" }
    : (current ?? { kind: "loading" });

  return {
    data: valid && current?.kind === "loaded" ? current.data : null,
    status,
    retry: () => {
      setState(null);
      setReloadKey((key) => key + 1);
    },
  };
}
