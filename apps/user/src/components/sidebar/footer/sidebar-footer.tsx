import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { api, TOKEN_STORAGE_KEY } from "@/lib/api";
import { currentPath, withReturnPath } from "@/lib/return-path";
import type { MyInfo } from "../../../app/mypage/my-info";
import {
  SidebarFooterContainer,
  SidebarFooterName,
  SidebarFooterActions,
  SidebarFooterLink,
  SidebarLogoutButton,
} from "./sidebar-footer-style";

// useSearchParams를 쓰므로 Suspense 안에 둠. 주소를 읽기 전에는 로그인 여부를 모를 때와 같은 빈 영역
export function SidebarFooter() {
  return (
    <Suspense fallback={<SidebarFooterContainer />}>
      <SidebarFooterContent />
    </Suspense>
  );
}

function SidebarFooterContent() {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const router = useRouter();
  // 로그인 여부는 저장소를 읽어야 해서 렌더 중이 아니라 effect에서 확인 (null = 아직 모름)
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [name, setName] = useState("");

  useEffect(() => {
    const sync = () => setLoggedIn(api.auth.isLoggedIn());
    sync();
    // 다른 탭에서 로그인 · 로그아웃하면 토큰 저장 값이 바뀐다
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === TOKEN_STORAGE_KEY) sync();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // 화면을 옮길 때도 다시 확인 (로그인 직후 홈으로 올 때)
  }, [pathname]);

  useEffect(() => {
    if (!loggedIn) return;
    const request = new AbortController();
    api
      .get<MyInfo>("/users/me", { signal: request.signal })
      .then((info) => setName(info.name))
      .catch(() => {
        if (!request.signal.aborted) setName("사용자");
      });
    return () => request.abort();
  }, [loggedIn]);

  if (loggedIn === null) return <SidebarFooterContainer />;

  if (!loggedIn) {
    return (
      <SidebarFooterContainer>
        <SidebarFooterActions aria-label="계정 메뉴">
          {/* 로그인하면 지금 보던 화면으로 돌아옴. 해시는 렌더 값에 없어서 누를 때 주소 전체를 읽음 */}
          <SidebarFooterLink
            href={withReturnPath(
              "/login",
              query ? `${pathname}?${query}` : pathname,
            )}
            onNavigate={(event) => {
              event.preventDefault();
              router.push(withReturnPath("/login", currentPath()));
            }}
            aria-current={pathname === "/login" ? "page" : undefined}
          >
            로그인
          </SidebarFooterLink>
        </SidebarFooterActions>
      </SidebarFooterContainer>
    );
  }

  return (
    <SidebarFooterContainer>
      <SidebarFooterName>{name}</SidebarFooterName>
      <SidebarFooterActions aria-label="계정 메뉴">
        <SidebarFooterLink
          href="/mypage"
          aria-current={pathname === "/mypage" ? "page" : undefined}
        >
          마이페이지
        </SidebarFooterLink>
        <SidebarLogoutButton
          type="button"
          onClick={() => {
            // 토큰은 바로 지워지고 서버 로그아웃은 기다리지 않고 로그인 화면으로 이동
            void api.auth.logout();
            setLoggedIn(false);
            setName("");
            router.replace("/login");
          }}
        >
          로그아웃
        </SidebarLogoutButton>
      </SidebarFooterActions>
    </SidebarFooterContainer>
  );
}
