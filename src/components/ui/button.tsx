import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 transform hover:scale-105 active:scale-95 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // ✅ Primary IndiGo button (your main brand color)
        default: "bg-indigo-gradient text-white shadow-lg hover:shadow-xl border border-indigo-primary/20",
        
        // ✅ IndiGo outline button (matches your btn-indigo-outline)
        outline: "border-2 border-indigo-primary bg-transparent text-indigo-primary hover:bg-indigo-50 hover:border-indigo-600",
        
        // ✅ Secondary glass button (matches your glass design)
        secondary: "bg-white/10 backdrop-blur-sm text-gray-700 border border-gray-200/50 hover:bg-white/20 hover:shadow-md",
        
        // ✅ Ghost button for subtle actions
        ghost: "text-gray-600 hover:bg-indigo-50 hover:text-indigo-primary",
        
        // ✅ Success button (green theme)
        success: "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg hover:shadow-xl border border-green-400/20",
        
        // ✅ Destructive button (red theme) 
        destructive: "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg hover:shadow-xl border border-red-400/20",
        
        // ✅ Warning button (yellow theme)
        warning: "bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-lg hover:shadow-xl border border-yellow-400/20",
        
        // ✅ Link style button
        link: "text-indigo-primary underline-offset-4 hover:underline p-0 h-auto",
        
        // ✅ Glass morphism button (matches your card-glass)
        glass: "bg-white/95 backdrop-blur-xl border border-gray-200/50 text-gray-700 shadow-xl hover:shadow-2xl hover:bg-white",
        
        // ✅ Sidebar button (matches your navigation style)
        sidebar: "w-full text-left px-4 py-3 rounded-xl text-gray-600 hover:bg-indigo-50 hover:text-indigo-primary justify-start",
        
        // ✅ Active sidebar button
        "sidebar-active": "w-full text-left px-4 py-3 rounded-xl bg-indigo-gradient text-white shadow-lg justify-start"
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-2xl px-8 text-base",
        xl: "h-14 rounded-2xl px-10 text-lg",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8",
        "icon-lg": "h-12 w-12"
      }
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
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
        )}
        {children}
      </Comp>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
