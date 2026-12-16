import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "동아리",
};

export default function ClubLayout({ children }: { children: ReactNode }) {
  return children;
}
