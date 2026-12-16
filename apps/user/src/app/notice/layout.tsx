import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "공지",
};

export default function NoticeLayout({ children }: { children: ReactNode }) {
  return children;
}
