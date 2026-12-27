"use client";

import { useAuthForm } from "@/components/auth/use-auth-form";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { publishProduct } from "@/lib/product/actions";

interface PublicationFormProps {
  productId: string;
  isPublished: boolean;
  /** Names of what a draft still needs, e.g. "popis". */
  missing: readonly string[];
}

/** Puts a complete product on the website, or takes it off again. */
export function PublicationForm({ productId, isPublished, missing }: PublicationFormProps) {
  const { state, pending, formProps } = useAuthForm(publishProduct);
  const isIncomplete = !isPublished && missing.length > 0;
  return (
    <form {...formProps} className="space-y-4">
      <input type="hidden" name="productId" value={productId} />
      {state.problem && <Notice title={state.problem} />}
      {isIncomplete ? (
        <div>
          <p>Ke zveřejnění ještě chybí:</p>
          <ul className="mt-2 list-disc pl-5">
            {missing.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-ink-2">
          {isPublished
            ? "Výrobek je na webu. Když ho skryjete, zůstane vám jako koncept."
            : "Výrobek je úplný. Zveřejní se naposledy uložené údaje."}
        </p>
      )}
      <Button
        type="submit"
        name="publish"
        value={isPublished ? "ne" : "ano"}
        variant={isPublished ? "secondary" : "primary"}
        disabled={pending || isIncomplete}
      >
        {isPublished ? "Skrýt z webu" : "Zveřejnit"}
      </Button>
      <p role="status" className="font-semibold empty:hidden">
        {state.done && !pending && (isPublished ? "Výrobek je zveřejněný." : "Výrobek je skrytý.")}
      </p>
    </form>
  );
}
