import { useCallback, useEffect, useRef, useState } from "react";

// 남은 시간이 60초를 넘으면 분 단위로 보여 줌
export const formatWait = (seconds: number) =>
  seconds > 60 ? `${Math.ceil(seconds / 60)}분 후` : `${seconds}초 후`;

// 인증코드를 다시 보내기까지 남은 시간(초)
// 타이머가 늦게 불려도(백그라운드 탭 등) 끝나는 시각을 기준으로 다시 계산해 늦게 풀리지 않게 함
export function useResendWait() {
  const [waitSeconds, setWaitSeconds] = useState(0);
  const deadlineRef = useRef(0);
  const isWaiting = waitSeconds > 0;

  useEffect(() => {
    if (!isWaiting) return;
    const timer = window.setInterval(() => {
      const leftMs = deadlineRef.current - Date.now();
      setWaitSeconds(Math.max(0, Math.ceil(leftMs / 1000)));
    }, 250);
    return () => window.clearInterval(timer);
  }, [isWaiting]);

  const startWait = useCallback((seconds: number) => {
    deadlineRef.current = Date.now() + seconds * 1000;
    setWaitSeconds(seconds);
  }, []);

  return [waitSeconds, startWait] as const;
}
