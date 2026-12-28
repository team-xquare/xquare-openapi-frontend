import type { Metadata } from "next";
import { SupervisionBulkForm } from "./supervision-bulk-form";

export const metadata: Metadata = {
  title: "자습감독 일괄 등록",
};

export default function SupervisorBulkPage() {
  return <SupervisionBulkForm />;
}
