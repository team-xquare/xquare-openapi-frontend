import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "API 테스트",
};

export default function ApiTestLayout({ children }: { children: ReactNode }) {
  return children;
}
