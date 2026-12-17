import type { Metadata } from "next";
import type { ReactNode } from "react";
import { TITLE_TEMPLATE } from "@/lib/title";

export const metadata: Metadata = {
  title: { default: "일정", template: TITLE_TEMPLATE },
};

export default function ScheduleLayout({ children }: { children: ReactNode }) {
  return children;
}
