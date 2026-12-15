"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@xquare/api";
import { api } from "@/lib/api";
import {
  getAdminHome,
  loadMyInfo,
  logout,
  NOT_ADMIN_REASON,
  resetMyInfo,
  type MyInfo,
} from "@/lib/my-info";
import { AuthLayout } from "../../components/auth-layout/auth-layout";
import {
  LoginButton,
  LoginError,
  LoginField,
  LoginForm,
  LoginInput,
  LoginLabel,
  LoginNote,
  LoginTitle,
} from "./page-style";

export default function AdminLoginPage() {
  const router = useRouter();
  const id = useId();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // 진행 중인 로그인 요청. 화면을 떠나면 취소해서 다른 화면을 홈으로 덮어쓰지 않게 함
  const attemptRef = useRef<AbortController | null>(null);
  // 이미 로그인돼 있는지 확인하는 중. 그동안 폼을 그리지 않아 잠깐 보였다 사라지지 않게 함
  const [checking, setChecking] = useState(true);
  // 로그인을 시작했으면 확인 결과로 다른 화면에 보내지 않음
  const submittedRef = useRef(false);

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로,
  // 다시 들어오면 빈 폼이 되도록 숨겨질 때 입력값을 비움
  useLayoutEffect(() => {
    return () => {
      attemptRef.current?.abort();
      attemptRef.current = null;
      setUsername("");
      setPassword("");
      setError("");
      setSubmitting(false);
      setChecking(true);
      submittedRef.current = false;
    };
  }, []);

  // 이미 관리자로 로그인돼 있으면 폼 대신 자기 첫 화면으로 보냄
  useEffect(() => {
    let cancelled = false;
    // 토큰이 없으면 바로 폼을 보여 줌. 상태는 다음 틱에 바꿔 effect 안에서 바로 바꾸지 않음
    const check = api.auth.isLoggedIn()
      ? loadMyInfo().then((info) => getAdminHome(info.role))
      : Promise.resolve(null);
    check.then(
      (home) => {
        if (cancelled) return;
        if (home && !submittedRef.current) router.replace(home);
        else setChecking(false);
      },
      () => {
        if (!cancelled) setChecking(false);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [router]);

  const canSubmit = username.trim() !== "" && password !== "" && !submitting;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    submittedRef.current = true;

    const attempt = new AbortController();
    attemptRef.current = attempt;
    setSubmitting(true);
    setError("");
    try {
      await api.auth.login(
        { username: username.trim(), password },
        { signal: attempt.signal },
      );
      // 이전에 받아 둔 계정 정보를 버리고 새로 로그인한 계정의 권한을 확인함
      resetMyInfo();
      let info: MyInfo;
      try {
        info = await loadMyInfo();
      } catch (infoError) {
        // 권한을 확인하지 못했으면 로그인하지 않은 것으로 되돌림
        if (!attempt.signal.aborted) logout();
        throw infoError;
      }
      if (attempt.signal.aborted) return;
      const home = getAdminHome(info.role);
      if (!home) {
        // 권한 없음 화면에서 다른 계정으로 다시 로그인할 수 있게 토큰을 지움
        logout();
        router.push(`/forbidden?reason=${NOT_ADMIN_REASON}`);
        return;
      }
      router.push(home);
    } catch (loginError) {
      if (attempt.signal.aborted) return;
      setError(
        loginError instanceof ApiError
          ? loginError.message
          : "로그인하지 못했습니다. 잠시 후 다시 시도해주세요.",
      );
    } finally {
      if (attemptRef.current === attempt) {
        attemptRef.current = null;
        setSubmitting(false);
      }
    }
  };

  if (checking) {
    return (
      <AuthLayout>
        <LoginNote role="status">로그인 상태를 확인하는 중입니다.</LoginNote>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <LoginForm
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-note`}
        onSubmit={handleSubmit}
      >
        <LoginTitle id={`${id}-title`}>관리자 로그인</LoginTitle>

        <LoginField>
          <LoginLabel htmlFor={`${id}-username`}>아이디</LoginLabel>
          <LoginInput
            id={`${id}-username`}
            value={username}
            placeholder="아이디를 입력하세요"
            autoComplete="username"
            required
            disabled={submitting}
            onChange={(event) => {
              setUsername(event.target.value);
              setError("");
            }}
          />
        </LoginField>

        <LoginField>
          <LoginLabel htmlFor={`${id}-password`}>비밀번호</LoginLabel>
          <LoginInput
            id={`${id}-password`}
            type="password"
            value={password}
            placeholder="비밀번호를 입력하세요"
            autoComplete="current-password"
            required
            disabled={submitting}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => {
              setPassword(event.target.value);
              setError("");
            }}
          />
        </LoginField>

        {error && (
          <LoginError id={`${id}-error`} role="alert">
            {error}
          </LoginError>
        )}

        <LoginButton type="submit" disabled={!canSubmit}>
          {submitting ? "로그인 중..." : "로그인"}
        </LoginButton>

        <LoginNote id={`${id}-note`}>
          <p>
            데이터 관리자(ADMIN) 또는 일정 관리자(SCHEDULE_MANAGER) 계정으로
            로그인할 수 있습니다.
          </p>
          <p>일정 관리자는 일정 메뉴만 이용할 수 있습니다.</p>
          <p>5회 실패하면 계정이 잠깁니다.</p>
        </LoginNote>
      </LoginForm>
    </AuthLayout>
  );
}
