import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { getUser } from "@/lib/auth/user";
import { ACCOUNT } from "@/lib/navigation";

export const metadata: Metadata = { title: "Registrace" };

export default async function SignUpPage() {
  if (await getUser()) redirect(ACCOUNT);
  return <SignUpForm />;
}
