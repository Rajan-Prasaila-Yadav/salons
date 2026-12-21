import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#E4E9E6] bg-white shadow-[0_2px_12px_rgba(23,35,30,0.04)]",
        className
      )}
      {...props}
    />
  );
}
