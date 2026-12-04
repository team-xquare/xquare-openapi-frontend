"use client";

import { Suspense, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { RETURN_PATH_PARAM, withReturnPath } from "@/lib/return-path";

type RenderWithHref = (href: string) => ReactNode;

// 로그인 · 회원가입 · 비밀번호 찾기 사이를 오가도 돌아갈 화면(?next=)이 이어지게 링크 주소에 붙임
// useSearchParams는 Suspense 안에서만 써야 해서, 주소를 읽기 전(미리 그린 화면)에는 next 없이 그림
export function KeepReturnPath({
  path,
  children,
}: {
  path: string;
  children: RenderWithHref;
}) {
  return (
    <Suspense fallback={children(path)}>
      <WithReturnPath path={path} render={children} />
    </Suspense>
  );
}

function WithReturnPath({
  path,
  render,
}: {
  path: string;
  render: RenderWithHref;
}) {
  const searchParams = useSearchParams();
  return render(withReturnPath(path, searchParams.get(RETURN_PATH_PARAM)));
}
