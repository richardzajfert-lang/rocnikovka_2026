import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { getReturnPath } from "@/lib/auth/return-path";
import { getUser } from "@/lib/auth/user";

export const metadata: Metadata = { title: "Registrace" };

export default async function SignUpPage({ searchParams }: PageProps<"/registrace">) {
  const returnTo = getReturnPath((await searchParams).zpet);
  if (await getUser()) redirect(returnTo);
  return <SignUpForm returnTo={returnTo} />;
}
