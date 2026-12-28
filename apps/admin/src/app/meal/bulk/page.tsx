import type { Metadata } from "next";
import { MealBulkForm } from "./meal-bulk-form";

export const metadata: Metadata = {
  title: "급식 일괄 등록",
};

export default function MealBulkPage() {
  return <MealBulkForm />;
}
