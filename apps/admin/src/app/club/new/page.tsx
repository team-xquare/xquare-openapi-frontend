import type { Metadata } from "next";
import { ClubForm } from "../club-form";

export const metadata: Metadata = {
  title: "동아리 등록",
};

export default function ClubNewPage() {
  return <ClubForm />;
}
