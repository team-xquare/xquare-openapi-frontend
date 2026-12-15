import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "API 상세",
};

export default function ApiDetailLayout({ children }: { children: ReactNode }) {
  return children;
}
