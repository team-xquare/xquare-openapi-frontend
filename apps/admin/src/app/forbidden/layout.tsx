import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "접근 권한 없음",
};

export default function ForbiddenLayout({ children }: { children: ReactNode }) {
  return children;
}
