import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "급식",
};

export default function MealLayout({ children }: { children: ReactNode }) {
  return children;
}
