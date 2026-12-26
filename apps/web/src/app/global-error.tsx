"use client";

import { Button } from "@/components/ui/button";
import { fontVariables } from "./fonts";
import "./globals.css";

/**
 * Shown when a page cannot be rendered, typically because the database does not answer. It
 * replaces the whole layout, since the header reads the database too.
 */
export default function GlobalError() {
  return (
    <html lang="cs" className={`${fontVariables} h-full antialiased`}>
      <body className="text-body">
        <title>Stránku se nepodařilo načíst | ByHand</title>
        <main className="page-container flex flex-col items-center py-16 text-center lg:py-30">
          <h1 className="font-heading text-section font-medium">Stránku se nepodařilo načíst</h1>
          <p className="mt-5 max-w-120 text-ink-2">
            Omlouváme se, na naší straně došlo k chybě. Zkuste to prosím za chvíli znovu.
          </p>
          <Button onClick={() => window.location.reload()} className="mt-8">
            Zkusit znovu
          </Button>
        </main>
      </body>
    </html>
  );
}
