import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#D1A743] focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[#D1A743] text-[#14120F] shadow-xs hover:bg-[#B88E30]",
        secondary:
          "border-transparent bg-[#EDE7DD] text-[#14120F] hover:bg-[#DDD7CC]",
        destructive:
          "border-[#C1443D]/30 bg-[#C1443D]/10 text-[#C1443D]",
        outline: "text-[#14120F] border-[#DDD7CC]",
        success:
          "border-[#3B7A57]/30 bg-[#3B7A57]/10 text-[#3B7A57]",
        warning:
          "border-[#D97706]/30 bg-[#D97706]/10 text-[#D97706]",
        info:
          "border-[#3B82F6]/30 bg-[#3B82F6]/10 text-[#2563EB]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({ className, variant, ...props }) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
