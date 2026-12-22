// 화면 테마. 고른 값이 없으면 시스템 설정(밝게 · 어둡게)을 따름
export type ThemeChoice = "light" | "dark" | "system";

export const THEME_STORAGE_KEY = "xquare-openapi.admin.theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

// 첫 화면을 그리기 전에 html에 data-theme을 정해서 밝은 화면이 잠깐 보이지 않게 함 (layout <head>에 넣음)
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t==="dark"||(t!=="light"&&matchMedia("${DARK_QUERY}").matches);document.documentElement.setAttribute("data-theme",d?"dark":"light")}catch(e){}})()`;

const listeners = new Set<() => void>();

// 저장소를 못 쓰는 브라우저(차단 · 사생활 보호 모드)에서는 고른 값을 여기에만 둠
let memoryChoice: ThemeChoice | null = null;

export function readThemeChoice(): ThemeChoice {
  if (memoryChoice) return memoryChoice;
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

// 고른 값을 지금 실제로 보이는 모드로 바꿈 ('시스템'이면 기기 설정)
export function resolveTheme(choice: ThemeChoice): "light" | "dark" {
  const isDark =
    choice === "dark" ||
    (choice === "system" && window.matchMedia(DARK_QUERY).matches);
  return isDark ? "dark" : "light";
}

export function applyTheme(choice: ThemeChoice) {
  document.documentElement.setAttribute("data-theme", resolveTheme(choice));
}

export function setThemeChoice(choice: ThemeChoice) {
  try {
    if (choice === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, choice);
    memoryChoice = null;
  } catch {
    memoryChoice = choice;
  }
  applyTheme(choice);
  listeners.forEach((listener) => listener());
}

// 이 탭에서 바꾸거나 다른 탭에서 바꿨을 때, 시스템 설정이 바뀌었을 때 알림
export function subscribeTheme(listener: () => void) {
  const media = window.matchMedia(DARK_QUERY);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === THEME_STORAGE_KEY) listener();
  };
  listeners.add(listener);
  media.addEventListener("change", listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", listener);
    window.removeEventListener("storage", onStorage);
  };
}
