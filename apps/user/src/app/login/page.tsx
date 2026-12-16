import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "XQUARE DSM Open API | Login",
};

export default function LoginPage() {
  return <LoginForm />;
}
