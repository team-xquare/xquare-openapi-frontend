import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "마이페이지",
};

export default function MyPageLayout({ children }: { children: ReactNode }) {
  return children;
}
