import type { Metadata } from "next";
import { MessagePage } from "@/components/layout/message-page";

export const metadata: Metadata = { title: "Připravujeme" };

export default function ComingSoonPage() {
  return (
    <MessagePage title="Připravujeme">
      Na této části tržiště ještě pracujeme. Zatím si můžete prohlédnout výrobky našich tvůrců.
    </MessagePage>
  );
}
