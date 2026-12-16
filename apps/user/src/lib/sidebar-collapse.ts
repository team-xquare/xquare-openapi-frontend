// 접은 상태는 html 속성에 둔다. 저장된 값을 그리기 전에 옮겨 두면 첫 화면부터 CSS가 맞는 모양을 그림
// user · admin 앱에 같은 파일이 하나씩 있음. 키 · 속성 이름을 바꾸면 두 파일을 같이 바꿀 것
const STORAGE_KEY = "xquare-sidebar-collapsed";
const ATTRIBUTE = "data-sidebar";
const COLLAPSED = "collapsed";

export const SIDEBAR_COLLAPSED_SELECTOR = `html[${ATTRIBUTE}="${COLLAPSED}"]`;

// layout의 head에서 첫 화면을 그리기 전에 실행
export const SIDEBAR_COLLAPSE_SCRIPT = `try{if(localStorage.getItem("${STORAGE_KEY}")==="1")document.documentElement.setAttribute("${ATTRIBUTE}","${COLLAPSED}")}catch(e){}`;

const listeners = new Set<() => void>();

function applyCollapsed(collapsed: boolean) {
  if (collapsed) document.documentElement.setAttribute(ATTRIBUTE, COLLAPSED);
  else document.documentElement.removeAttribute(ATTRIBUTE);
}

export function subscribeSidebarCollapsed(listener: () => void) {
  listeners.add(listener);
  // 다른 탭에서 접고 펴도 이 탭이 따라감 (key null = 저장소 전체를 지움)
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    applyCollapsed(event.key !== null && event.newValue === "1");
    listener();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function isSidebarCollapsed() {
  return document.documentElement.getAttribute(ATTRIBUTE) === COLLAPSED;
}

export function setSidebarCollapsed(collapsed: boolean) {
  applyCollapsed(collapsed);
  // 저장소를 못 쓰는 브라우저에서도 이번 화면에서는 접고 펼 수 있게 함
  try {
    if (collapsed) localStorage.setItem(STORAGE_KEY, "1");
    else localStorage.removeItem(STORAGE_KEY);
  } catch {}
  listeners.forEach((listener) => listener());
}
