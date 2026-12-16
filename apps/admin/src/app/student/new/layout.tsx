import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "학생 등록",
};

export default function StudentNewLayout({ children }: { children: ReactNode }) {
  return children;
}
