import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  // 문자열만 두면 아래 화면(신청 완료 등)의 제목에 앱 이름이 붙지 않아 틀을 다시 넘김
  title: { default: "활용신청", template: "%s | XQUARE DSM Open API" },
};

export default function ApplyLayout({ children }: { children: ReactNode }) {
  return children;
}
