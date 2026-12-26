import type { Metadata } from "next";
import { MessagePage } from "@/components/layout/message-page";

export const metadata: Metadata = { title: "Stránka nenalezena" };

export default function NotFound() {
  return (
    <MessagePage title="Stránka nenalezena">
      Stránka neexistuje, nebo jsme ji přesunuli. Zkuste to prosím z úvodní stránky.
    </MessagePage>
  );
}
