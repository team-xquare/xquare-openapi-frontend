export interface ColorGroup {
  [key: string]: string | ColorGroup;
  [key: number]: string | ColorGroup;
}

// user 앱 Xquare_colors 중 admin 화면에서 쓰는 색만 같은 이름으로 둠
// 공유 패키지로 옮길 때 그대로 합칠 수 있도록 user 앱에 있는 키의 값은 바꾸지 않음
// user 앱에 없는 색은 새 키로 따로 둠 (green[700], orange[600])
export const Xquare_colors: ColorGroup = {
  black: "#000000",
  white: "#FFFFFF",

  red: {
    500: "#FF5353",
    600: "#C62828",
  },

  // user 앱 green[500]은 #0F9959라 글자 대비가 모자라서, 같은 키를 쓰지 않고 새 키로 둠
  // 흰 배경 글자 대비 4.5:1 이상(WCAG AA)이 되도록 고른 값 (5.0:1)
  green: {
    700: "#0C8048",
  },

  // 제한 단계 · 승인 대기 표시용. user 앱에는 아직 없는 색
  // 흰 배경 글자 대비 4.5:1 이상(WCAG AA)이 되도록 고른 값 (5.3:1)
  orange: {
    600: "#A85600",
  },

  slate: {
    50: "#F9F9FB",
    200: "#E5E8EB",
    400: "#B1B8BE",
    600: "#5C646B",
    900: "#1E2124",
  },

  purple: {
    100: "#F2E9FE",
    // 테마 전환 버튼 (user 앱과 같은 값)
    200: "#BE9DE8",
    400: "#8A38F5",
    // 사이드바 메뉴 글씨. 어두운 사이드바 배경 대비가 400(3.9:1)보다 높음 (4.7:1)
    500: "#9650FA",
    600: "#433459",
    700: "#0B001A",
  },
};

// 라이트 · 다크에 따라 바뀌는 화면 색. 실제 값은 app/globals.css 의 CSS 변수
// 사이드바 · 로그인 소개 영역은 두 모드 모두 어두운 보라라 Xquare_colors를 그대로 씀
export const Xquare_theme = {
  bg: "var(--color-bg)",
  surface: "var(--color-surface)",
  surfaceDisabled: "var(--color-surface-disabled)",
  border: "var(--color-border)",
  borderStrong: "var(--color-border-strong)",
  text: "var(--color-text)",
  textBlack: "var(--color-text-black)",
  textSub: "var(--color-text-sub)",
  textHint: "var(--color-text-hint)",
  accentText: "var(--color-accent-text)",
  accentFocus: "var(--color-accent-focus)",
  accentSoft: "var(--color-accent-soft)",
  accentDeep: "var(--color-accent-deep)",
  danger: "var(--color-danger)",
  dangerFill: "var(--color-danger-fill)",
  dangerLine: "var(--color-danger-line)",
  dangerSoft: "var(--color-danger-soft)",
  success: "var(--color-success)",
  pending: "var(--color-pending)",
  warning: "var(--color-warning)",
  // 좁은 화면 윗줄 · 펼치기 버튼의 진한 글씨 (라이트는 사이드바 배경색)
  topBarText: "var(--color-top-bar-text)",
  topBarHover: "var(--color-top-bar-hover)",
  // 태그 테두리. 라이트는 글자색을 옅게(40%) 씀
  tagSuccessLine: "var(--color-tag-success-line)",
  tagPendingLine: "var(--color-tag-pending-line)",
  tagDangerLine: "var(--color-tag-danger-line)",
  tagNeutralLine: "var(--color-tag-neutral-line)",
  // 색을 채운 버튼 · 체크 상자와 그 위 글씨는 두 모드 모두 같은 색
  accent: "#8A38F5",
  onAccent: "#FFFFFF",
  // 덮개 막 · 그림자는 두 모드 모두 검정을 옅게 씀
  backdrop: "#00000080",
  shadow: "#0000001F",
  shadowStrong: "#00000024",
} as const;
