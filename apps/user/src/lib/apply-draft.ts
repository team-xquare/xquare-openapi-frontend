// 신청서 사용 목적 임시 저장. 주소에 싣지 않고 이 탭의 sessionStorage로만 넘김
// (분야 칩 이동 · 로그인 복귀 · 세션 만료 이동). 신청서가 처음 그릴 때 한 번 읽고 지움
const DRAFT_STORAGE_KEY = "xquare-openapi.user.apply-draft";
// 이 시간이 지난 임시 저장은 버림
const DRAFT_MAX_AGE_MS = 30 * 60 * 1000;

// 지금 열려 있는 신청서의 사용 목적을 알려 주는 함수. 세션 만료처럼 신청서 밖에서 저장할 때 씀
let currentPurposeSource: (() => string) | null = null;

export function setApplyDraftSource(source: (() => string) | null) {
  currentPurposeSource = source;
}

export function saveApplyDraft(purpose: string) {
  if (!purpose.trim()) return;
  try {
    window.sessionStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({ purpose, savedAt: Date.now() }),
    );
  } catch {
    // 저장소를 못 쓰면 목적은 다시 적어야 함
  }
}

// 열려 있는 신청서가 있으면 그 사용 목적을 저장
export function saveOpenApplyDraft() {
  if (currentPurposeSource) saveApplyDraft(currentPurposeSource());
}

// 지우지 않고 읽기만 함 (렌더 중에 여러 번 불려도 같은 값)
export function peekApplyDraft(): string {
  try {
    const saved = JSON.parse(
      window.sessionStorage.getItem(DRAFT_STORAGE_KEY) ?? "null",
    ) as { purpose?: unknown; savedAt?: unknown } | null;
    if (
      typeof saved?.purpose !== "string" ||
      typeof saved.savedAt !== "number" ||
      Date.now() - saved.savedAt > DRAFT_MAX_AGE_MS
    ) {
      return "";
    }
    return saved.purpose;
  } catch {
    return "";
  }
}

export function clearApplyDraft() {
  try {
    window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // 지울 수 없으면 30분 뒤 버려짐
  }
}
