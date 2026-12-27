"use client";

import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { MAX_QUERY_LENGTH } from "@/lib/catalog/listing";
import { SEARCH } from "@/lib/navigation";

/** Search in the header. Without JavaScript it is an ordinary form. */
export function SearchForm({ className }: { className?: string }) {
  const params = useSearchParams();
  const searched = usePathname() === SEARCH ? (params.get("q") ?? "") : "";
  const [text, setText] = useState(searched);
  // The header stays when the page changes, so the field follows the address by itself.
  const [lastSearched, setLastSearched] = useState(searched);
  if (searched !== lastSearched) {
    setLastSearched(searched);
    setText(searched);
  }
  return (
    <Form action={SEARCH} role="search" className={className}>
      <Input
        label="Hledat výrobky a prodejce"
        hideLabel
        icon="search"
        type="search"
        name="q"
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={MAX_QUERY_LENGTH}
        autoComplete="off"
        enterKeyHint="search"
        placeholder="Hledat výrobky, prodejce…"
      />
    </Form>
  );
}
