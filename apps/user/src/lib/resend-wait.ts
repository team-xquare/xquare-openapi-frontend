import { useEffect, useState } from "react";

// 남은 시간이 60초를 넘으면 분 단위로 보여 줌
export const formatWait = (seconds: number) =>
  seconds > 60 ? `${Math.ceil(seconds / 60)}분 후` : `${seconds}초 후`;

// 인증코드를 다시 보내기까지 남은 시간(초). 0이 될 때까지 1초씩 줄어듦
export function useResendWait() {
  const [waitSeconds, setWaitSeconds] = useState(0);

  useEffect(() => {
    if (waitSeconds <= 0) return;
    const timer = window.setTimeout(
      () => setWaitSeconds((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [waitSeconds]);

  return [waitSeconds, setWaitSeconds] as const;
}
