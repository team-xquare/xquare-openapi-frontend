import type { Metadata } from "next";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = {
  title: "XQUARE DSM Open API | Forgot Password",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
