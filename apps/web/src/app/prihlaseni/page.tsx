import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/auth/sign-in-form";
import { getReturnPath } from "@/lib/auth/return-path";
import { getUser } from "@/lib/auth/user";

export const metadata: Metadata = { title: "Přihlášení" };

export default async function SignInPage({ searchParams }: PageProps<"/prihlaseni">) {
  const returnTo = getReturnPath((await searchParams).zpet);
  if (await getUser()) redirect(returnTo);
  return <SignInForm returnTo={returnTo} />;
}
