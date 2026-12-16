import type { Metadata } from "next";
import { Suspense } from "react";
import { MealApplySuccessContent } from "./success-content";

export const metadata: Metadata = {
  title: "활용신청 완료",
};

export default function MealApplySuccessPage() {
  return (
    <Suspense fallback={null}>
      <MealApplySuccessContent />
    </Suspense>
  );
}
