import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "일정",
};

export default function ScheduleLayout({ children }: { children: ReactNode }) {
  return children;
}
