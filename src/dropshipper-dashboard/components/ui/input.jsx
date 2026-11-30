import * as React from "react";
import { cn } from "../../lib/utils";

const Input = React.forwardRef(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-12 w-full rounded-xl border border-[#DDD7CC] bg-white px-4 py-3 text-sm text-[#14120F] transition-all placeholder:text-stone-400 focus:border-[#D1A743] focus:outline-none focus:ring-2 focus:ring-[#D1A743]/20 disabled:cursor-not-allowed disabled:opacity-50 shadow-2xs hover:border-stone-400",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };
