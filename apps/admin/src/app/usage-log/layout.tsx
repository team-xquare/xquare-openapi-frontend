import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "사용 기록",
};

export default function UsageLogLayout({ children }: { children: ReactNode }) {
  return children;
}
