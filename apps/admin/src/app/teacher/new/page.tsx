import type { Metadata } from "next";
import { TeacherForm } from "../teacher-form";

export const metadata: Metadata = {
  title: "교직원 등록",
};

export default function TeacherRegisterPage() {
  return <TeacherForm />;
}
