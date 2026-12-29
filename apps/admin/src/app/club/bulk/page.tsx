import type { Metadata } from "next";
import { ClubBulkForm } from "./club-bulk-form";

export const metadata: Metadata = {
  title: "동아리 일괄 등록",
};

export default function ClubBulkPage() {
  return <ClubBulkForm />;
}
