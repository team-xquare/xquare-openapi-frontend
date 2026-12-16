import type { Metadata } from "next";
import { NoticeForm } from "../notice-form";

export const metadata: Metadata = {
  title: "공지 등록",
};

export default function NoticeNewPage() {
  return <NoticeForm />;
}
