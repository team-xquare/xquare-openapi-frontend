"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { clearApplyDraft, peekApplyDraft } from "@/lib/apply-draft";

// 신청서가 처음 그릴 때 채울 사용 목적. 임시 저장(sessionStorage)을 한 번 읽고 바로 지움.
// 옛 링크의 ?purpose= 도 한 번 읽은 뒤 주소에서 지움
export function useInitialPurpose() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [initialPurpose] = useState(() =>
    (typeof window === "undefined"
      ? ""
      : peekApplyDraft() || (searchParams.get("purpose") ?? "")
    ).slice(0, 200),
  );

  useEffect(() => {
    clearApplyDraft();
    if (!searchParams.has("purpose")) return;
    const rest = new URLSearchParams(searchParams.toString());
    rest.delete("purpose");
    const query = rest.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }, [pathname, router, searchParams]);

  return initialPurpose;
}
