import { useRouter } from "expo-router";
import { Button } from "@/components/button";
import { Message } from "@/components/message";

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <Message
      title="Stránka nenalezena"
      action={<Button label="Zpět na úvod" onPress={() => router.replace("/")} />}
    >
      Tato stránka neexistuje nebo už není dostupná.
    </Message>
  );
}
