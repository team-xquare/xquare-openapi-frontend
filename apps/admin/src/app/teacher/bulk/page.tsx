import type { Metadata } from "next";
import { TeacherBulkForm } from "./teacher-bulk-form";

export const metadata: Metadata = {
  title: "교직원 일괄 등록",
};

export default function TeacherBulkPage() {
  return <TeacherBulkForm />;
}
