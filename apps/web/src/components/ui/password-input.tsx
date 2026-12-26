"use client";

import { useState, type ComponentProps } from "react";
import { Input } from "./input";

type PasswordInputProps = Omit<ComponentProps<typeof Input>, "type" | "trailing" | "icon">;

/** Password field that can show what was typed, so no second field is needed. */
export function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      autoCapitalize="none"
      spellCheck={false}
      trailing={
        <button
          type="button"
          aria-pressed={visible}
          aria-label="Zobrazit heslo"
          onClick={() => setVisible(!visible)}
          className="absolute inset-y-0 right-1.5 my-auto h-8 cursor-pointer rounded-pill px-3 text-small font-semibold underline-offset-4 hovered:underline"
        >
          {visible ? "Skrýt" : "Zobrazit"}
        </button>
      }
    />
  );
}
