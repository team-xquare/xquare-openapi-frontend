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

interface EmailVerificationModalProps {
  category: "supervisor" | "schedule" | "club" | "restricted";
  mode?: "apply" | "reissue" | "renew";
  projectName?: string;
  email?: string;
  onClose: () => void;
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
  const [isSending, setIsSending] = useState(false);
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [sendError, setSendError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const attemptRef = useRef<AbortController | null>(null);
  const verifyAttemptRef = useRef<AbortController | null>(null);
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
      setSendError("학교 이메일 정보를 불러오지 못했습니다. 다시 시도해주세요.");
      setIsSending(false);
      return;
    }

    try {
      await api.auth.sendEmailOtp({ email }, { signal: attempt.signal });
      if (attempt.signal.aborted) return;
      setIsCodeSent(true);
      setCode("");
      setSecondsLeft(300);
    } catch (error) {
      if (attempt.signal.aborted) return;
      setSendError(
        error instanceof ApiError
          ? error.message
          : "인증 코드를 보내지 못했습니다. 잠시 후 다시 시도해주세요.",
      );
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

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(
      () => setSecondsLeft((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  const close = (returnValue: string) => {
    dialogRef.current?.close(returnValue);
  };

  const handleVerify = async () => {
    if (!isCodeSent || code.length !== 6 || secondsLeft === 0 || isVerifying) {
      return;
    }

    const attempt = new AbortController();
    verifyAttemptRef.current?.abort();
    verifyAttemptRef.current = attempt;
    setIsVerifying(true);
    setVerifyError("");

    try {
      const emailVerifiedToken = await api.auth.verifyEmailOtp(
        { email, otp: code },
        { signal: attempt.signal },
      );
      if (attempt.signal.aborted) return;
      await onVerify(emailVerifiedToken);
      if (!attempt.signal.aborted) close("verified");
    } catch (error) {
      if (attempt.signal.aborted) return;
      setVerifyError(
        error instanceof ApiError
          ? error.message
          : "인증 코드를 확인하지 못했습니다. 다시 시도해주세요.",
      );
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
        {email.replace(/(.{3}).*(@.*)/, "$1******$2")}로 6자리 인증 코드를
        {isSending ? " 보내는 중입니다." : " 보냈습니다."}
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
          placeholder="인증 코드 6자리"
          value={code}
          onChange={(event) => {
            setCode(event.target.value.replace(/\D/g, ""));
            setVerifyError("");
          }}
          required
        />
        <Timer aria-live="polite">
          {minutes}:{seconds}
        </Timer>
      </CodeInputWrap>
      <VerificationNotice>
        코드는 5분 동안 유효합니다.{" "}
        <ResendButton
          type="button"
          disabled={isSending}
          onClick={() => void sendOtp()}
        >
          {isSending ? "발송 중..." : "다시 받기"}
        </ResendButton>
      </VerificationNotice>
      {sendError && (
        <VerificationNotice role="alert">{sendError}</VerificationNotice>
      )}
      {verifyError && (
        <VerificationNotice role="alert">{verifyError}</VerificationNotice>
      )}
      <ModalActions>
        <PrimaryButton
          type="button"
          disabled={
            !isCodeSent || code.length !== 6 || secondsLeft === 0 || isVerifying
          }
          onClick={() => void handleVerify()}
        >
          {isVerifying
            ? "확인 중..."
            : mode === "reissue"
              ? "인증하고 재발급"
              : mode === "renew"
                ? "인증하고 갱신"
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
