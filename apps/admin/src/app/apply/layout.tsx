import type { Metadata } from "next";
import type { ReactNode } from "react";
import { TITLE_TEMPLATE } from "@/lib/title";

export const metadata: Metadata = {
  title: { default: "활용신청", template: TITLE_TEMPLATE },
};

export default function ApplyLayout({ children }: { children: ReactNode }) {
  return children;
}
