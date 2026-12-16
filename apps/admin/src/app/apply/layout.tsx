import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "활용신청",
};

export default function ApplyLayout({ children }: { children: ReactNode }) {
  return children;
}
