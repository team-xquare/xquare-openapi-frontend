import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "자습감독",
};

export default function SupervisorLayout({ children }: { children: ReactNode }) {
  return children;
}
