import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  // Fully round at rest, 8dp corners while pressed (M3 Expressive shape morph).
  // Fixed radii, not rounded-full, so the change can animate.
  "state-layer relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap text-base font-medium outline-none transition-[border-radius,box-shadow,background-color,color] duration-200 ease-emphasized active:rounded-sm focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:border-transparent disabled:bg-foreground/10 disabled:text-foreground/40 disabled:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-6",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:shadow-1",
        destructive: "bg-destructive text-destructive-foreground hover:shadow-1",
        outline: "border border-input bg-transparent text-muted-foreground",
        // M3 "tonal"
        secondary: "bg-secondary text-secondary-foreground hover:shadow-1",
        elevated: "bg-surface-low text-primary shadow-1 hover:shadow-2",
        // M3 "text"; icon-only buttons use it as the standard icon button
        ghost: "text-muted-foreground disabled:bg-transparent",
        link: "text-primary underline-offset-4 before:hidden hover:underline disabled:bg-transparent",
      },
      size: {
        default: "h-12 rounded-[24px] px-6",
        xs: "h-9 gap-1.5 rounded-[18px] px-3.5 text-sm [&_svg:not([class*='size-'])]:size-4",
        sm: "h-10 gap-1.5 rounded-[20px] px-4 text-sm [&_svg:not([class*='size-'])]:size-5",
        lg: "h-14 rounded-[28px] px-7",
        icon: "size-12 rounded-[24px]",
        "icon-xs": "size-9 rounded-[18px] [&_svg:not([class*='size-'])]:size-4",
        "icon-sm": "size-10 rounded-[20px] [&_svg:not([class*='size-'])]:size-5",
        "icon-lg": "size-14 rounded-[28px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
