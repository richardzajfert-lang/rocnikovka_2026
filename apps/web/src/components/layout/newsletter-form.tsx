import Form from "next/form";
import { COMING_SOON } from "@/lib/navigation";

/** Newsletter is only visual for now. The field has no `name`, so the address is not sent. */
export function NewsletterForm() {
  return (
    <Form
      action={COMING_SOON}
      className="flex min-h-11.5 rounded-pill border border-paper has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-paper"
    >
      <input
        type="email"
        required
        aria-label="Váš e-mail pro odběr novinek"
        placeholder="Váš e-mail"
        className="min-w-0 grow rounded-l-pill bg-transparent pl-4.5 outline-none placeholder:text-on-dark-muted"
      />
      <button
        type="submit"
        className="cursor-pointer rounded-r-pill bg-paper px-5.5 type-button text-ink hovered:underline"
      >
        Odebírat
      </button>
    </Form>
  );
}
