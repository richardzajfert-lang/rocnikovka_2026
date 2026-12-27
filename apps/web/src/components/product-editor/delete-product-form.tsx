"use client";

import { useState } from "react";
import { useAuthForm } from "@/components/auth/use-auth-form";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Notice } from "@/components/ui/notice";
import { deleteProduct } from "@/lib/product/actions";

/** Deletes a product after a confirmation in a dialog. */
export function DeleteProductForm({ productId, title }: { productId: string; title: string }) {
  const { state, pending, formProps } = useAuthForm(deleteProduct);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Smazat výrobek
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        label="Smazat výrobek"
        className="m-auto w-[calc(100%-2rem)] max-w-120 rounded-card"
      >
        <form {...formProps} className="space-y-5 p-6 sm:p-8">
          <input type="hidden" name="productId" value={productId} />
          <h2 className="font-heading text-subtitle font-medium">Smazat výrobek?</h2>
          <p className="break-words text-ink-2">
            Výrobek „{title}“ zmizí natrvalo i s fotkami. Vrátit to nepůjde.
          </p>
          {state.problem && <Notice title={state.problem} />}
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Ponechat
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Mažeme…" : "Smazat natrvalo"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
