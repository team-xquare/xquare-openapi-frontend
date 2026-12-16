import type { Metadata } from "next";
import type { ReactNode } from "react";
import { TITLE_TEMPLATE } from "@/lib/title";

export const metadata: Metadata = {
  title: { default: "공지", template: TITLE_TEMPLATE },
};

export default function NoticeLayout({ children }: { children: ReactNode }) {
  return children;
}
