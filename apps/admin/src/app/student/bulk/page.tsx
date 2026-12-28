import type { Metadata } from "next";
import { StudentBulkForm } from "./student-bulk-form";

export const metadata: Metadata = {
  title: "학생 일괄 등록",
};

export default function StudentBulkPage() {
  return <StudentBulkForm />;
}
