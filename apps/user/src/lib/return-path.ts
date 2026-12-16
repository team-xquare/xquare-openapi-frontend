// 로그인 뒤 돌아갈 화면. 인증 화면 주소에 /login?next=/apply/club 처럼 붙여 넘김
export const RETURN_PATH_PARAM = "next";

// 돌아가도 의미 없는 인증 화면
const AUTH_PATHS = ["/login", "/signup", "/forgot-password"];

// 주소를 해석할 때만 쓰는 가짜 origin. 해석한 결과의 origin이 이것과 다르면 다른 사이트 주소
const PARSE_BASE = "http://return-path.invalid";

// 이 사이트 안의 경로만 돌려줌. 다른 사이트(//evil.com, /\evil.com 등) · 인증 화면 · 빈 값이면 홈("/")
export function safeReturnPath(value: string | null | undefined): string {
  if (!value?.startsWith("/")) return "/";
  try {
    const url = new URL(value, PARSE_BASE);
    // 인증 화면 비교는 /%6Cogin · /login/ 처럼 같은 화면으로 가는 변형도 막도록 디코딩하고 끝 / 를 뗌
    const page = decodeURIComponent(url.pathname).replace(/(.)\/+$/, "$1");
    // 정규화 뒤 //로 시작하면(/a/..//evil.com 등) 다시 해석할 때 다른 사이트 주소
    if (
      url.origin !== PARSE_BASE ||
      url.pathname.startsWith("//") ||
      AUTH_PATHS.includes(page)
    ) {
      return "/";
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}

// 인증 화면 주소(쿼리가 있어도 됨)에 돌아갈 화면을 붙임. 홈으로 돌아가면 붙이지 않음
export function withReturnPath(
  authPath: string,
  returnPath: string | null | undefined,
): string {
  const next = safeReturnPath(returnPath);
  if (next === "/") return authPath;
  const url = new URL(authPath, PARSE_BASE);
  url.searchParams.set(RETURN_PATH_PARAM, next);
  return `${url.pathname}${url.search}`;
}

// 세션이 끝나 로그인 화면으로 보낼 때 이유를 알리는 쿼리 (/login?next=/apply/club&expired=true)
export const SESSION_EXPIRED_PARAM = "expired";

// 로그인 화면 주소에 "로그인이 만료되었어요" 안내를 띄우는 표시를 붙임
export function withSessionExpired(authPath: string): string {
  const url = new URL(authPath, PARSE_BASE);
  url.searchParams.set(SESSION_EXPIRED_PARAM, "true");
  return `${url.pathname}${url.search}`;
}

// 지금 화면 주소. 브라우저의 이벤트 · effect 안에서만 부름
export function currentPath(): string {
  const { pathname, search, hash } = window.location;
  return `${pathname}${search}${hash}`;
}

// 지금 주소의 ?next= 값 (인증 화면에서 이동할 때). 브라우저의 이벤트 · effect 안에서만 부름
export function returnPathFromLocation(): string {
  return safeReturnPath(
    new URLSearchParams(window.location.search).get(RETURN_PATH_PARAM),
  );
}
