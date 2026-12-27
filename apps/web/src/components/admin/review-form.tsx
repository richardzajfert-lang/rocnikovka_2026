"use client";

import type { SellerStatus } from "@marketplace/shared";
import { useId, useState } from "react";
import { FormResult } from "@/components/auth/form-result";
import { useAuthForm } from "@/components/auth/use-auth-form";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Textarea } from "@/components/ui/textarea";
import { reviewSeller, type ReviewField } from "@/lib/admin/actions";

interface ReviewFormProps {
  sellerId: string;
  /** Version of the data on the page; a decision about an older one is refused. */
  updatedAt: string;
  status: SellerStatus;
  /** Was approved before and is rejected now. */
  suspended: boolean;
}

/** Decision about a seller. A rejection opens the field for its reason first. */
export function ReviewForm({ sellerId, updatedAt, status, suspended }: ReviewFormProps) {
  const { state, pending, formProps } = useAuthForm<ReviewField>(reviewSeller);
  // Remembers the status, so the field closes when the status changes.
  const [openFor, setOpenFor] = useState<SellerStatus | null>(null);
  const reasonId = useId();
  const isApproved = status === "approved";
  const isOpen = openFor === status;

  const result = isApproved
    ? "Obchod je schválený a je vidět na webu."
    : suspended
      ? "Obchod je pozastavený a není vidět na webu."
      : "Žádost je zamítnutá.";

  return (
    <form {...formProps} className="space-y-5">
      <input type="hidden" name="sellerId" value={sellerId} />
      <input type="hidden" name="updatedAt" value={updatedAt} />
      {state.problem && <Notice title={state.problem} />}
      {state.done && (
        <FormResult key={updatedAt}>
          <p>
            <strong className="text-ink">{result}</strong>
          </p>
        </FormResult>
      )}
      <div className="flex flex-wrap gap-3">
        {!isApproved && (
          <Button type="submit" name="decision" value="approved" disabled={pending}>
            {suspended ? "Obnovit obchod" : "Schválit"}
          </Button>
        )}
        {status !== "rejected" && (
          <Button
            variant="secondary"
            aria-expanded={isOpen}
            aria-controls={reasonId}
            onClick={() => setOpenFor(isOpen ? null : status)}
          >
            {isApproved ? "Pozastavit obchod" : "Zamítnout"}
          </Button>
        )}
      </div>
      {/* Only hidden, so a written reason is not lost when the field closes. */}
      <div id={reasonId} hidden={!isOpen} className="space-y-5">
        <Textarea
          label={isApproved ? "Důvod pozastavení" : "Důvod zamítnutí"}
          name="reason"
          required
          defaultValue={state.values?.reason}
          hint={`${isApproved ? "Prodejce" : "Žadatel"} ho uvidí na svém účtu. Nejvýš 1000 znaků.`}
          error={state.errors?.reason}
        />
        <Button type="submit" name="decision" value="rejected" disabled={pending}>
          {isApproved ? "Potvrdit pozastavení" : "Odeslat zamítnutí"}
        </Button>
      </div>
    </form>
  );
}
