"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/cn";
import type { NavLink } from "@/lib/navigation";

const ICON_BUTTON = "flex size-11 cursor-pointer items-center justify-center rounded-pill";

interface MobileMenuProps {
  links: NavLink[];
  /** Sign-in, or the account of a signed-in user. */
  account: NavLink;
  className?: string;
}

/** Menu button and the side panel it opens. */
export function MobileMenu({ links, account, className }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className={className}>
      <button
        type="button"
        aria-label="Otevřít menu"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={ICON_BUTTON}
      >
        <Icon name="menu" size={22} />
      </button>
      <Modal
        open={open}
        onClose={close}
        label="Menu"
        className="h-dvh max-h-none w-85 max-w-[calc(100%-3rem)] rounded-r-panel"
      >
        <div className="flex min-h-full flex-col px-gutter pt-4 pb-8">
          <div className="flex items-center justify-between">
            <p className="font-heading text-section font-medium">Menu</p>
            <button
              type="button"
              aria-label="Zavřít menu"
              onClick={close}
              className={cn(ICON_BUTTON, "-mr-2.5")}
            >
              <Icon name="close" size={22} />
            </button>
          </div>
          <nav aria-label="Mobilní navigace" className="mt-4">
            <ul className="divide-y divide-line border-y border-line">
              {links.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    onClick={close}
                    className="flex min-h-13 items-center font-semibold"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Link
            href={account.href}
            onClick={close}
            className="mt-4 flex min-h-13 items-center gap-2.5"
          >
            <Icon name="user" size={20} />
            {account.label}
          </Link>
        </div>
      </Modal>
    </div>
  );
}
