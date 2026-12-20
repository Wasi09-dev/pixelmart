// shadcn/ui Button, styled with the PixelMart design colors.
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-[15px] font-bold transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[18px]",
  {
    variants: {
      variant: {
        // Purple primary button from the design
        default: "bg-primary text-white hover:bg-primary-dark",
        // Lime button from the design
        lime: "bg-lime text-[#141a05] hover:brightness-105",
        // Outlined button from the design
        ghost: "border border-border bg-surface text-foreground hover:border-primary hover:text-primary",
        // Dark button from the design
        dark: "bg-[#141527] text-white",
      },
      size: {
        default: "px-5 py-[11px]",
        sm: "px-[14px] py-2 text-sm rounded-[10px]",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);


const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
