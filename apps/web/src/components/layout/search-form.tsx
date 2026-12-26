import Form from "next/form";
import { Input } from "@/components/ui/input";
import { COMING_SOON } from "@/lib/navigation";

/** Search is only visual for now. The field has no `name`, so nothing is sent. */
export function SearchForm({ className }: { className?: string }) {
  return (
    <Form action={COMING_SOON} role="search" className={className}>
      <Input
        label="Hledat výrobky a prodejce"
        hideLabel
        icon="search"
        type="search"
        enterKeyHint="search"
        placeholder="Hledat výrobky, prodejce…"
      />
    </Form>
  );
}
