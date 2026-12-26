import type { Metadata } from "next";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "ByHand", template: "%s | ByHand" },
  description: "Online tržiště ručně vyráběných výrobků z přírodních materiálů.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="cs" className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col text-body">
        <a
          href="#obsah"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-pill focus:bg-paper focus:px-5 focus:py-3"
        >
          Přeskočit na obsah
        </a>
        <Header />
        <main id="obsah" tabIndex={-1} className="grow outline-none">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
