import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1A743] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-[#14120F] text-[#FAF7F2] shadow-sm hover:bg-[#2A2620] hover:shadow-md",
        gold:
          "bg-[#D1A743] text-[#14120F] shadow-sm hover:bg-[#B88E30] hover:shadow-md",
        destructive:
          "bg-[#C1443D] text-white shadow-sm hover:bg-[#A83832]",
        outline:
          "border border-[#DDD7CC] bg-white text-[#14120F] hover:bg-[#FAF7F2] hover:text-[#14120F]",
        secondary:
          "bg-[#EDE7DD] text-[#14120F] hover:bg-[#DDD7CC]",
        ghost:
          "hover:bg-[#EDE7DD]/60 hover:text-[#14120F]",
        link: "text-[#D1A743] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
