export interface ApplySuccessResult {
  apiKey: string | null;
  appliedAt?: string;
}

let latestResult: ApplySuccessResult | null = null;

export function setApplySuccessResult(result: ApplySuccessResult) {
  latestResult = result;
}

export function consumeApplySuccessResult() {
  const result = latestResult;
  latestResult = null;
  return result;
}

// 사용 목적은 주소에 남기지 않고 이 탭의 sessionStorage로 완료 화면에 넘김.
// 새로고침해도 보이고, 탭을 닫으면 사라짐. 키와 달리 한 번 읽고 지우지 않음
const PURPOSE_STORAGE_KEY = "xquare-openapi.user.apply-success-purpose";

export function saveAppliedPurpose(
  serviceName: string,
  category: string,
  purpose: string,
) {
  try {
    window.sessionStorage.setItem(
      PURPOSE_STORAGE_KEY,
      JSON.stringify({ serviceName, category, purpose }),
    );
  } catch {
    // 저장소를 못 쓰면 완료 화면에 사용 목적만 "-"로 보임
  }
}

// 지금 완료 화면(프로젝트 · 분야)의 신청에서 저장한 목적만 돌려줌. 없으면 빈 문자열
export function readAppliedPurpose(serviceName: string, category: string) {
  try {
    const saved = JSON.parse(
      window.sessionStorage.getItem(PURPOSE_STORAGE_KEY) ?? "null",
    ) as { serviceName?: string; category?: string; purpose?: string } | null;
    return saved?.serviceName === serviceName && saved.category === category
      ? (saved.purpose ?? "")
      : "";
  } catch {
    return "";
  }
}
