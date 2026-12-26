import type { Metadata } from "next";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "ByHand", template: "%s | ByHand" },
  description: "Online tržiště ručně vyráběných výrobků z přírodních materiálů.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="cs" className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col text-body">{children}</body>
    </html>
  );
}
