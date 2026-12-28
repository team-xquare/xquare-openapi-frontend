"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ApiError } from "@xquare/api";
import { api } from "../../lib/api";
import {
  ModalActions,
  ModalDialog,
  ModalDescription,
  ModalTitle,
  PrimaryButton,
  SecondaryButton,
} from "../../components/modal/modal-style";
import {
  CodeInput,
  CodeInputWrap,
  ResendButton,
  Timer,
  VerificationNotice,
} from "./email-verification-modal-style";

// 서버가 같은 이메일로 다시 보내려면 기다리라고 하는 시간(초)
const RESEND_COOLDOWN_SECONDS = 60;

// 앞 3글자만 보여 줌. 아이디가 3글자 이하면 첫 글자만 보여 줌
// 남은 시간이 60초를 넘으면 분 단위로 보여 줌
const formatWait = (seconds: number) =>
  seconds > 60 ? `${Math.ceil(seconds / 60)}분 후` : `${seconds}초 후`;

const maskEmail = (email: string) => {
  const at = email.lastIndexOf("@");
  if (at < 1) return email;
  const visible = at > 3 ? 3 : 1;
  return `${email.slice(0, visible)}******${email.slice(at)}`;
};

interface EmailVerificationModalProps {
  category: "supervisor" | "schedule" | "club" | "restricted";
  mode?: "apply" | "reissue" | "renew";
  projectName?: string;
  email?: string;
  onClose: () => void;
  // 코드 확인 뒤 부름. 여기서 던지는 Error의 message(ApiError면 서버 메시지)는 화면에 그대로 나감
  onVerify: (emailVerifiedToken: string) => void | Promise<void>;
}

export function EmailVerificationModal({
  category,
  mode = "apply",
  projectName,
  email = "",
  onClose,
  onVerify,
}: EmailVerificationModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [code, setCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [cooldown, setCooldown] = useState(0);
  // 첫 발송 전에 "보내지 못했습니다"가 잠깐 보이지 않게 보내는 중으로 시작함
  const [isSending, setIsSending] = useState(true);
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [sendError, setSendError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const attemptRef = useRef<AbortController | null>(null);
  const verifyAttemptRef = useRef<AbortController | null>(null);
  // 코드 확인을 통과한 토큰. onVerify가 실패해도 서버가 600초 동안 다시 쓸 수 있게 두므로 재시도에 씀
  const verifiedTokenRef = useRef<string | null>(null);
  const [hasVerifiedToken, setHasVerifiedToken] = useState(false);
  const categoryLabel =
    category === "supervisor"
      ? "자습감독"
      : category === "schedule"
        ? "일정"
        : category === "club"
          ? "동아리"
          : "제한";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const sendOtp = useCallback(async () => {
    attemptRef.current?.abort();
    const attempt = new AbortController();
    attemptRef.current = attempt;
    setIsSending(true);
    setSendError("");

    if (!email) {
      setSendError(
        "학교 이메일 정보를 불러오지 못했습니다. 다시 시도해주세요.",
      );
      setIsSending(false);
      return;
    }

    // 발송 응답을 기다리는 동안 코드 확인이 끝나 토큰을 받았다면 그 토큰과 코드는 지우지 않음
    const tokenAtStart = verifiedTokenRef.current;

    try {
      await api.auth.sendEmailOtp({ email }, { signal: attempt.signal });
      if (attempt.signal.aborted) return;
      setIsCodeSent(true);
      if (verifiedTokenRef.current === tokenAtStart) {
        verifiedTokenRef.current = null;
        setHasVerifiedToken(false);
        setCode("");
      }
      setSecondsLeft(300);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      if (attempt.signal.aborted) return;
      if (error instanceof ApiError && error.code === "OTP_RESEND_TOO_SOON") {
        // 1분 안에 보낸 코드가 있다는 뜻이므로 그 코드를 입력할 수 있게 함
        setIsCodeSent(true);
        // 로컬 타이머가 끝났어도 앞서 보낸 코드를 입력할 수 있게 함 (유효 여부는 서버가 확인)
        setSecondsLeft((seconds) => (seconds === 0 ? 300 : seconds));
        setCooldown(error.retryAfter ?? RESEND_COOLDOWN_SECONDS);
        setSendError("앞서 보낸 인증 코드를 입력해 주세요.");
      } else {
        // 발송 한도 초과 등은 코드를 보내지 않은 것이므로 타이머를 새로 시작하지 않고,
        // 앞서 보낸 코드가 있으면 그 코드는 그대로 입력할 수 있게 둠
        if (error instanceof ApiError && error.retryAfter) {
          setCooldown(error.retryAfter);
        }
        setSendError(
          error instanceof ApiError
            ? error.message
            : "인증 코드를 보내지 못했습니다. 잠시 후 다시 시도해주세요.",
        );
      }
    } finally {
      if (attemptRef.current === attempt) {
        attemptRef.current = null;
        setIsSending(false);
      }
    }
  }, [email]);

  useEffect(() => {
    const timer = window.setTimeout(() => void sendOtp(), 0);
    return () => {
      window.clearTimeout(timer);
      attemptRef.current?.abort();
      verifyAttemptRef.current?.abort();
    };
  }, [sendOtp]);

  // 메일이 발송된 뒤(또는 앞서 보낸 코드가 있다고 확인된 뒤)부터 줄어듦
  useEffect(() => {
    if (!isCodeSent || secondsLeft <= 0) return;
    const timer = window.setInterval(
      () => setSecondsLeft((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [isCodeSent, secondsLeft]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(
      () => setCooldown((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  const close = (returnValue: string) => {
    dialogRef.current?.close(returnValue);
  };

  const handleVerify = async () => {
    const retryToken = verifiedTokenRef.current;
    // Enter를 빠르게 두 번 눌러도 확인 요청은 하나만 보냄
    if (
      !isCodeSent ||
      isVerifying ||
      verifyAttemptRef.current ||
      (!retryToken && (code.length !== 6 || secondsLeft === 0))
    ) {
      return;
    }

    const attempt = new AbortController();
    verifyAttemptRef.current = attempt;
    setIsVerifying(true);
    setVerifyError("");
    // 코드 확인을 통과한 뒤의 실패(신청 · 재발급 등)는 인증 코드 오류로 보이지 않게 구분함
    let isCodeVerified = false;

    try {
      // 코드는 한 번 맞히면 서버에서 지워지므로, 받아 둔 토큰이 있으면 코드 확인을 건너뜀
      const emailVerifiedToken =
        retryToken ??
        (await api.auth.verifyEmailOtp(
          { email, otp: code },
          { signal: attempt.signal },
        ));
      if (attempt.signal.aborted) return;
      verifiedTokenRef.current = emailVerifiedToken;
      setHasVerifiedToken(true);
      isCodeVerified = true;
      await onVerify(emailVerifiedToken);
      if (!attempt.signal.aborted) close("verified");
    } catch (error) {
      if (attempt.signal.aborted) return;
      if (error instanceof ApiError && error.code === "EMAIL_NOT_VERIFIED") {
        // 토큰이 만료되었거나 쓸 수 없으므로 코드를 다시 받아야 함
        verifiedTokenRef.current = null;
        setHasVerifiedToken(false);
        setCode("");
        setVerifyError(
          "이메일 인증이 만료되었습니다. 인증 코드를 다시 받아 입력해 주세요.",
        );
      } else if (error instanceof ApiError) {
        setVerifyError(error.message);
      } else if (isCodeVerified) {
        setVerifyError(
          error instanceof Error && error.message
            ? error.message
            : "요청을 처리하지 못했습니다. 다시 시도해주세요.",
        );
      } else {
        setVerifyError("인증 코드를 확인하지 못했습니다. 다시 시도해주세요.");
      }
    } finally {
      if (verifyAttemptRef.current === attempt) {
        verifyAttemptRef.current = null;
        setIsVerifying(false);
      }
    }
  };

  return (
    <ModalDialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
    >
      <ModalTitle id={`${id}-title`}>
        이메일 인증 코드를 입력해 주세요
      </ModalTitle>
      <ModalDescription id={`${id}-description`}>
        {maskEmail(email)}로 6자리 인증 코드를
        {isSending
          ? " 보내는 중입니다."
          : isCodeSent
            ? " 보냈습니다."
            : " 보내지 못했습니다."}
        <br />
        {mode === "reissue"
          ? `확인하면 ${projectName ?? "프로젝트"}의 새 키가 발급되고 지금 키는 바로 중지됩니다.`
          : mode === "renew"
            ? `확인하면 ${projectName ?? "프로젝트"} 키의 만료일이 오늘부터 60일로 늘어나고, 키 값은 그대로입니다.`
            : category === "restricted"
              ? "코드를 확인하면 신청이 접수되고, 관리자 승인 후 이 프로젝트의 키로 쓸 수 있습니다."
              : `코드를 확인하면 ${categoryLabel} 분야가 바로 승인되어 이 프로젝트의 키로 쓸 수 있습니다.`}
      </ModalDescription>

      <CodeInputWrap>
        <CodeInput
          aria-label="이메일 인증 코드 6자리"
          autoComplete="one-time-code"
          inputMode="numeric"
          maxLength={6}
          pattern="[0-9]{6}"
          form={`${id}-form`}
          placeholder="인증 코드 6자리"
          value={code}
          onChange={(event) => {
            setCode(event.target.value.replace(/\D/g, ""));
            setVerifyError("");
          }}
          required
        />
        {isCodeSent && (
          <Timer>
            {minutes}:{seconds}
          </Timer>
        )}
      </CodeInputWrap>
      <VerificationNotice>
        코드는 5분 동안 유효합니다.{" "}
        <ResendButton
          type="button"
          disabled={isSending || cooldown > 0}
          onClick={() => void sendOtp()}
        >
          {isSending
            ? "발송 중..."
            : cooldown > 0
              ? `다시 받기 (${formatWait(cooldown)})`
              : "다시 받기"}
        </ResendButton>
      </VerificationNotice>
      {sendError && (
        <VerificationNotice role="alert">{sendError}</VerificationNotice>
      )}
      {verifyError && (
        <VerificationNotice role="alert">{verifyError}</VerificationNotice>
      )}
      {/* 입력칸이 form 속성으로 이 폼에 묶여 있어 Enter로도 확인함 */}
      <ModalActions
        id={`${id}-form`}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void handleVerify();
        }}
      >
        <PrimaryButton
          type="submit"
          disabled={
            !isCodeSent ||
            isVerifying ||
            (!hasVerifiedToken && (code.length !== 6 || secondsLeft === 0))
          }
        >
          {isVerifying
            ? "확인 중..."
            : mode === "reissue"
              ? "인증하고 재발급"
              : mode === "renew"
                ? "인증하고 갱신"
                : category === "restricted"
                  ? "인증하고 신청"
                  : "인증하고 바로 사용"}
        </PrimaryButton>
        <SecondaryButton
          type="button"
          autoFocus
          onClick={() => close("cancel")}
        >
          취소
        </SecondaryButton>
      </ModalActions>
    </ModalDialog>
  );
}
