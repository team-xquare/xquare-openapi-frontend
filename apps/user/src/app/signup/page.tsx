import type { Metadata } from "next";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = {
  title: "XQUARE DSM Open API | Sign Up",
};

export default function SignupPage() {
  return <SignupForm />;
}
