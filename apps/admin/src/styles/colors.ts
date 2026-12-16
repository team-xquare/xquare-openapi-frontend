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
    400: "#8A38F5",
    // 사이드바 메뉴 글씨. 어두운 사이드바 배경 대비가 400(3.9:1)보다 높음 (4.7:1)
    500: "#9650FA",
    700: "#0B001A",
  },
};
