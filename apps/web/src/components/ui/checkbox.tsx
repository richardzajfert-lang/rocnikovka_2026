import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

interface CheckboxProps extends Omit<ComponentProps<"input">, "type"> {
  label: string;
  /** Number of matching products shown on the right. */
  count?: number;
}

export function Checkbox({ label, count, className, ...props }: CheckboxProps) {
  return (
    <label
      className={cn(
        "flex min-h-8.5 cursor-pointer items-center gap-2.5 has-checked:font-semibold",
        "has-disabled:cursor-not-allowed has-disabled:text-disabled-ink",
        className,
      )}
    >
      <span className="relative flex size-4.5 shrink-0">
        <input
          type="checkbox"
          {...props}
          className="peer size-full cursor-[inherit] appearance-none rounded-checkbox border border-ink bg-paper checked:bg-ink disabled:border-disabled disabled:bg-disabled"
        />
        <Icon
          name="check"
          size={14}
          className="pointer-events-none absolute inset-0 m-auto hidden text-paper peer-checked:block peer-disabled:text-disabled-ink"
        />
      </span>
      <span className="grow">{label}</span>
      {count !== undefined && <span className="text-caption text-muted">{count}</span>}
    </label>
  );
}
