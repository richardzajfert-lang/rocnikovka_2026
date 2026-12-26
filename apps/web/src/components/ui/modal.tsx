"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the dialog. */
  label: string;
  /** Position and size, e.g. a side panel or a bottom sheet. */
  className?: string;
  children: ReactNode;
}

/**
 * Native modal <dialog>: the browser keeps focus inside, closes it with Escape and returns
 * focus to the opening button.
 */
export function Modal({ open, onClose, label, className, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      // The content fills the dialog, so a click on the element itself is on the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn("bg-paper text-ink backdrop:bg-backdrop", className)}
    >
      {children}
    </dialog>
  );
}
