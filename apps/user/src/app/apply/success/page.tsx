import type { Metadata } from "next";
import { Suspense } from "react";
import { ApplySuccessContent } from "./success-content";

export const metadata: Metadata = {
  title: "활용신청 완료",
};

export default function ApplySuccessPage() {
  return (
    <Suspense fallback={null}>
      <ApplySuccessContent />
    </Suspense>
  );
}
