import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  cn(
    "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive cursor-pointer select-none",
    // One shared motion for every variant: a soft ease-out on hover, a quick press that
    // springs back on release. No motion for visitors who prefer reduced motion.
    "transition-[color,background-color,border-color,text-decoration-color,box-shadow,filter,transform,scale,--btn-fill]",
    "duration-300 ease-soft active:scale-[0.97] active:duration-100",
    "motion-reduce:transition-none motion-reduce:active:scale-100"
  ),
  {
    variants: {
      variant: {
        // Same look as the CTA in the GitHub banner: see .btn-banner in app/globals.css.
        default: cn("btn-banner font-bold"),
        destructive: cn(
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60"
        ),
        outline: cn(
          "border bg-background text-foreground shadow-xs hover:bg-accent/30 hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/60 dark:hover:text-foreground"
        ),
        // Gold-to-green 1px gradient border: see .btn-ring in app/globals.css.
        secondary: cn("btn-ring"),
        ghost: cn("bg-transparent text-foreground/80 hover:text-foreground"),
        // The underline is always there but transparent, so it fades in (gold) instead of popping.
        link: cn(
          "text-primary underline decoration-transparent underline-offset-4 hover:decoration-accent active:scale-100"
        ),
      },
      size: {
        default: cn("h-9 px-4 py-2 has-[>svg]:px-3"),
        sm: cn("h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5"),
        lg: cn("h-10 rounded-md px-6 has-[>svg]:px-4"),
        icon: cn("size-9"),
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
