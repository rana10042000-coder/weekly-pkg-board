import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[var(--sand)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(35,41,31,0.04)]",
        className
      )}
      {...props}
    />
  );
}
