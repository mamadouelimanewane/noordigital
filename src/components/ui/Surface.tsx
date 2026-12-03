import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Panel({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius)] border border-border bg-card text-card-foreground shadow-soft",
        className
      )}
      {...rest}
    />
  );
}

export function PanelBody({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-6 pt-0", className)} {...rest} />;
}

export function Pill({
  className,
  tone = "secondary",
  ...rest
}: HTMLAttributes<HTMLDivElement> & { tone?: "default" | "secondary" | "outline" }) {
  const toneCls =
    tone === "default"
      ? "bg-primary text-primary-foreground border-transparent"
      : tone === "outline"
      ? "border-border text-foreground"
      : "bg-secondary text-secondary-foreground border-transparent";
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
        toneCls,
        className
      )}
      {...rest}
    />
  );
}
