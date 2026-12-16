import { useRef, useSyncExternalStore, type KeyboardEvent } from "react";
import {
  readThemeChoice,
  setThemeChoice,
  subscribeTheme,
  type ThemeChoice,
} from "@/lib/theme";
import { ThemeSwitchButton, ThemeSwitchContainer } from "./theme-switch-style";

const OPTIONS: { value: ThemeChoice; label: string }[] = [
  { value: "light", label: "라이트" },
  { value: "dark", label: "다크" },
  { value: "system", label: "시스템" },
];

const ARROW_STEP: Record<string, number> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

export function ThemeSwitch() {
  // 서버에서는 저장 값을 못 읽어서 '시스템'으로 그리고, 화면에서 저장 값으로 바꿈
  const choice = useSyncExternalStore(
    subscribeTheme,
    readThemeChoice,
    () => "system" as const,
  );
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // 라디오 묶음처럼 화살표 키로 옆 항목을 고르고 그 항목으로 포커스를 옮김
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = ARROW_STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const current = OPTIONS.findIndex((option) => option.value === choice);
    const next = (current + step + OPTIONS.length) % OPTIONS.length;
    setThemeChoice(OPTIONS[next].value);
    buttonRefs.current[next]?.focus();
  };

  return (
    <ThemeSwitchContainer role="radiogroup" aria-label="화면 테마">
      {OPTIONS.map((option, index) => {
        const checked = choice === option.value;
        return (
          <ThemeSwitchButton
            key={option.value}
            ref={(node) => {
              buttonRefs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            onClick={() => setThemeChoice(option.value)}
            onKeyDown={handleKeyDown}
          >
            {option.label}
          </ThemeSwitchButton>
        );
      })}
    </ThemeSwitchContainer>
  );
}
