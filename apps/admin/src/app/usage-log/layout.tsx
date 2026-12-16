import type { Metadata } from "next";
import type { ReactNode } from "react";
import { TITLE_TEMPLATE } from "@/lib/title";

export const metadata: Metadata = {
  title: { default: "사용 기록", template: TITLE_TEMPLATE },
};

export default function UsageLogLayout({ children }: { children: ReactNode }) {
  return children;
}
