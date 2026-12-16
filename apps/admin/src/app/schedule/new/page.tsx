import type { Metadata } from "next";
import { ScheduleForm } from "../schedule-form";

export const metadata: Metadata = {
  title: "일정 등록",
};

export default function ScheduleNewPage() {
  return <ScheduleForm />;
}
