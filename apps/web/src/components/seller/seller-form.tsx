"use client";

import { suggestSlug } from "@marketplace/shared";
import { useState, type ReactNode } from "react";
import { FormResult } from "@/components/auth/form-result";
import { TextLink } from "@/components/auth/text-link";
import { useAuthForm } from "@/components/auth/use-auth-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { Textarea } from "@/components/ui/textarea";
import { ACCOUNT } from "@/lib/navigation";
import { saveSellerDetails, submitApplication, type SellerField } from "@/lib/seller/actions";

/** `apply` = first application, `resubmit` = after a rejection, `edit` = otherwise. */
export type SellerFormMode = "apply" | "resubmit" | "edit";

interface SellerFormProps {
  mode: SellerFormMode;
  values: Partial<Record<SellerField, string | null>>;
}

const SUBMIT_LABELS: Record<SellerFormMode, string> = {
  apply: "Odeslat žádost",
  resubmit: "Uložit a odeslat znovu",
  edit: "Uložit údaje",
};

function Group({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-5">
      <legend className="font-heading text-subtitle font-medium">{title}</legend>
      <p className="-mt-3 text-ink-2">{note}</p>
      {children}
    </fieldset>
  );
}

export function SellerForm({ mode, values }: SellerFormProps) {
  const { state, pending, formProps } = useAuthForm<SellerField>(
    mode === "apply" ? submitApplication : saveSellerDetails,
  );
  const [slug, setSlug] = useState(state.values?.slug ?? values.slug ?? "");
  const [isSlugEdited, setIsSlugEdited] = useState(false);

  if (state.done) {
    return (
      <FormResult>
        <p>
          <strong className="text-ink">Údaje jsou uložené.</strong>
        </p>
        <p>
          <TextLink href={ACCOUNT}>Zpět na můj účet</TextLink>
        </p>
      </FormResult>
    );
  }

  const field = (name: SellerField) => ({
    name,
    defaultValue: state.values?.[name] ?? values[name] ?? "",
    error: state.errors?.[name],
  });

  return (
    <form {...formProps} className="space-y-10">
      {state.problem && <Notice title={state.problem} />}
      {mode === "resubmit" && <input type="hidden" name="resubmit" value="ano" />}
      <Group title="Váš obchod" note="Tyto údaje uvidí návštěvníci.">
        <Input
          {...field("name")}
          label="Název obchodu"
          required
          onChange={(event) => {
            if (!isSlugEdited) setSlug(suggestSlug(event.target.value));
          }}
        />
        {mode === "apply" && (
          <Input
            label="Adresa obchodu na webu"
            name="slug"
            required
            autoCapitalize="none"
            spellCheck={false}
            value={slug}
            onChange={(event) => {
              setSlug(event.target.value);
              setIsSlugEdited(true);
            }}
            hint="Malá písmena, číslice a pomlčky. Po odeslání už nepůjde změnit."
            error={state.errors?.slug}
          />
        )}
        <Input {...field("city")} label="Město nebo kraj, kde tvoříte" required />
        <Input
          {...field("craft")}
          label="Co vyrábíte"
          hint="Krátce, například keramika a nádobí"
          required
        />
        <Textarea
          {...field("description")}
          label="Popis"
          hint="Co tvoříte, z čeho a jak. Nejvýš 2000 znaků."
          required
        />
        <Textarea
          {...field("quote")}
          label="Vaše motto (nepovinné)"
          hint="Jedna věta o vaší tvorbě, nejvýš 300 znaků"
          rows={2}
        />
      </Group>
      <Group title="Kontaktní údaje" note="Uvidíme je jen my, na webu nebudou.">
        <Input
          {...field("contactEmail")}
          label="Kontaktní e-mail"
          type="email"
          autoComplete="email"
          required
        />
        <Input
          {...field("addressStreet")}
          label="Ulice a číslo"
          autoComplete="address-line1"
          required
        />
        <div className="grid grid-cols-[1fr_8rem] gap-4">
          <Input {...field("addressCity")} label="Obec" autoComplete="address-level2" required />
          <Input
            {...field("addressPostalCode")}
            label="PSČ"
            autoComplete="postal-code"
            inputMode="numeric"
            required
          />
        </div>
        <Input {...field("companyNumber")} label="IČO (nepovinné)" inputMode="numeric" />
      </Group>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Odesíláme…" : SUBMIT_LABELS[mode]}
      </Button>
    </form>
  );
}
