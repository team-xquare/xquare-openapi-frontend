import { readThemeChoice, resolveTheme, setThemeChoice } from "../../../lib/theme";
import {
  ThemeSwitchButton,
  ThemeSwitchCollapsedButton,
  ThemeSwitchCollapsedContainer,
  ThemeSwitchContainer,
  ThemeSwitchHint,
  ThemeSwitchState,
} from "./theme-switch-style";

// sidebar: 사이드바 맨 아래 줄 / collapsed: 사이드바를 접었을 때 본문 위쪽 줄
export function ThemeSwitch({
  placement = "sidebar",
}: {
  placement?: "sidebar" | "collapsed";
}) {
  const Button =
    placement === "collapsed" ? ThemeSwitchCollapsedButton : ThemeSwitchButton;
  const Container =
    placement === "collapsed"
      ? ThemeSwitchCollapsedContainer
      : ThemeSwitchContainer;

  // 누르면 지금 보이는 모드의 반대로 바꾸고 저장 (한 번도 안 눌렀으면 기기 설정을 따름)
  const toggle = () =>
    setThemeChoice(
      resolveTheme(readThemeChoice()) === "dark" ? "light" : "dark",
    );

  return (
    <Container>
      <Button type="button" onClick={toggle}>
        <ThemeSwitchState $mode="light">
          <SunIcon />
          라이트 모드
          <ThemeSwitchHint>, 누르면 다크 모드로 바꾸기</ThemeSwitchHint>
        </ThemeSwitchState>
        <ThemeSwitchState $mode="dark">
          <MoonIcon />
          다크 모드
          <ThemeSwitchHint>, 누르면 라이트 모드로 바꾸기</ThemeSwitchHint>
        </ThemeSwitchState>
      </Button>
    </Container>
  );
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M13.5 9.6A5.5 5.5 0 0 1 6.4 2.5a5.5 5.5 0 1 0 7.1 7.1Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
