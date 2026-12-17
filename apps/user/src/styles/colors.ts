export interface ColorGroup {
  [key: string]: string | ColorGroup;
  [key: number]: string | ColorGroup;
}

export const Xquare_colors: ColorGroup = {
  black: "#000000",
  white: "#FFFFFF",

  gray: {
    300: "#EAEAEA",
    400: "#BEBEBE",
    500: "#ABABAB",
    600: "#6B737A",
    700: "#323232",
  },

  red: {
    400: "#FF9090",
    500: "#FF5353",
    600: "#C62828",
  },

  green: {
    100: "#DCEFE6",
    500: "#0F9959",
  },

  blue: {
    50: "#ECF2FE",
    100: "#DEE7FB",
    400: "#256EF4",
    500: "#2563EB",
    700: "#0B50D0",
  },

  slate: {
    50: "#F9F9FB",
    100: "#F6F7F9",
    200: "#E5E8EB",
    400: "#B1B8BE",
    500: "#8C8C94",
    600: "#5C646B",
    900: "#1E2124",
  },

  purple: {
    100: "#F2E9FE",
    200: "#BE9DE8",
    400: "#8A38F5",
    500: "#9650FA",
    600: "#433459",
    700: "#0B001A",
  },
};

export default Xquare_colors;

// 라이트 · 다크에 따라 바뀌는 화면 색. 실제 값은 app/globals.css 의 CSS 변수
export const Xquare_theme = {
  bg: "var(--color-bg)",
  surface: "var(--color-surface)",
  surfaceAlt: "var(--color-surface-alt)",
  surfaceZinc: "var(--color-surface-zinc)",
  surfaceCool: "var(--color-surface-cool)",
  surfaceStrong: "var(--color-surface-strong)",
  authNoticeBg: "var(--color-auth-notice-bg)",
  border: "var(--color-border)",
  borderZinc: "var(--color-border-zinc)",
  borderCool: "var(--color-border-cool)",
  borderDivider: "var(--color-border-divider)",
  divider: "var(--color-divider)",
  borderInput: "var(--color-border-input)",
  borderStrong: "var(--color-border-strong)",
  borderQuiet: "var(--color-border-quiet)",
  borderDisabled: "var(--color-border-disabled)",
  lineStrong: "var(--color-line-strong)",
  text: "var(--color-text)",
  textBlack: "var(--color-text-black)",
  textInk: "var(--color-text-ink)",
  textZinc: "var(--color-text-zinc)",
  textBody: "var(--color-text-body)",
  textDeep: "var(--color-text-deep)",
  textNotice: "var(--color-text-notice)",
  textSub: "var(--color-text-sub)",
  textGray: "var(--color-text-gray)",
  textCool: "var(--color-text-cool)",
  textSubZinc: "var(--color-text-sub-zinc)",
  textSubStrong: "var(--color-text-sub-strong)",
  textStatus: "var(--color-text-status)",
  textFaint: "var(--color-text-faint)",
  textQuiet: "var(--color-text-quiet)",
  textMuted: "var(--color-text-muted)",
  textHint: "var(--color-text-hint)",
  textPlaceholder: "var(--color-text-placeholder)",
  textDisabled: "var(--color-text-disabled)",
  textDisabledAlt: "var(--color-text-disabled-alt)",
  accent: "var(--color-accent)",
  accentHover: "var(--color-accent-hover)",
  accentText: "var(--color-accent-text)",
  accentFocus: "var(--color-accent-focus)",
  accentStrong: "var(--color-accent-strong)",
  accentSoft: "var(--color-accent-soft)",
  accentPressedBg: "var(--color-accent-pressed-bg)",
  accentPressed: "var(--color-accent-pressed)",
  primary: "var(--color-primary)",
  primaryBright: "var(--color-primary-bright)",
  link: "var(--color-link)",
  linkBright: "var(--color-link-bright)",
  authLink: "var(--color-auth-link)",
  danger: "var(--color-danger)",
  dangerLabel: "var(--color-danger-label)",
  dangerStrong: "var(--color-danger-strong)",
  dangerFill: "var(--color-danger-fill)",
  success: "var(--color-success)",
  pendingText: "var(--color-pending-text)",
  status401Text: "var(--color-status-401-text)",
  status401Bg: "var(--color-status-401-bg)",
  status403Text: "var(--color-status-403-text)",
  status403Bg: "var(--color-status-403-bg)",
  status503Text: "var(--color-status-503-text)",
  status503Bg: "var(--color-status-503-bg)",
  shadow: "var(--color-shadow)",
  // 다크에서 코드 블록 · 모달이 배경과 섞이지 않게 두르는 1px 선 (라이트는 투명)
  edge: "var(--color-edge)",
  // 좁은 화면 윗줄 · 펼치기 버튼의 진한 글씨 (라이트는 사이드바 배경색)
  topBarText: "var(--color-top-bar-text)",
  // 색 버튼 위 글씨와 늘 어두운 코드 · 키 상자 위 글씨는 두 모드 모두 흰색
  onAccent: "#FFFFFF",
  onCode: "#FFFFFF",
} as const;

const tone = (name: string) => ({
  text: `var(--tone-${name}-text)`,
  border: `var(--tone-${name}-border)`,
  bg: `var(--tone-${name}-bg)`,
  line: `var(--tone-${name}-line)`,
});

// 등급 · 상태 색. 공개 파랑, 교내 초록, 제한 주황, 거절 빨강, 그 밖은 회색
export const Xquare_tones = {
  public: tone("public"),
  school: tone("school"),
  restricted: tone("restricted"),
  danger: tone("danger"),
  neutral: {
    text: "var(--tone-neutral-text)",
    border: "var(--tone-neutral-border)",
  },
};
