import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-golden-hour focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-95 transform [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-coffee-bean text-cream hover:bg-espresso-dark shadow-soft hover:shadow-warm hover:scale-105",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-soft hover:shadow-warm hover:scale-105",
        outline:
          "border-2 border-golden-hour bg-transparent text-coffee-bean hover:bg-golden-hour hover:text-white shadow-soft hover:shadow-warm hover:scale-105",
        secondary:
          "bg-golden-hour text-coffee-bean hover:bg-caramel shadow-soft hover:shadow-warm hover:scale-105",
        ghost: "hover:bg-muted hover:text-coffee-bean hover:scale-105",
        link: "text-coffee-bean underline-offset-4 hover:underline hover:text-golden-hour",
        premium: "bg-gradient-to-r from-golden-hour to-caramel text-coffee-bean hover:from-caramel hover:to-golden-hour shadow-warm hover:shadow-glow hover:scale-105 font-semibold",
        glass: "bg-white/10 backdrop-blur-md border border-white/20 text-cream hover:bg-white/20 shadow-soft hover:shadow-warm hover:scale-105",
      },
      size: {
        default: "h-11 px-6 py-3",
        sm: "h-9 rounded-md px-4 text-sm",
        lg: "h-14 rounded-lg px-8 text-base font-semibold",
        xl: "h-16 rounded-xl px-10 text-lg font-bold",
        icon: "h-11 w-11",
        "icon-sm": "h-9 w-9",
        "icon-lg": "h-14 w-14",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
