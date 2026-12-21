import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#173D32]/10 text-[#173D32]",
        secondary: "border-[#E4E9E6] bg-[#FAF9F6] text-[#64736B]",
        accent: "border-[#D8AD69]/40 bg-[#D8AD69]/15 text-[#7A5920]",
        sample: "border-amber-200 bg-amber-50 text-amber-800",
        verified: "border-emerald-200 bg-emerald-50 text-emerald-800",
        outline: "border-[#E4E9E6] bg-white text-[#17231E]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
