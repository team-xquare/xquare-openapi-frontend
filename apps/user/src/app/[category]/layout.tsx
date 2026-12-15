import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "API 목록",
};

export default function CategoryLayout({ children }: { children: ReactNode }) {
  return children;
}
