import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { Check, Minus } from "lucide-react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils"

const checkboxVariants = cva(
  "peer shrink-0 rounded-lg border-2 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        // ✅ Default IndiGo style
        default: 
          "border-indigo-primary/30 bg-white shadow-sm hover:shadow-md hover:border-indigo-primary data-[state=checked]:bg-indigo-gradient data-[state=checked]:border-indigo-primary data-[state=checked]:text-white data-[state=checked]:shadow-lg",
        
        // ✅ Glass morphism style  
        glass:
          "border-white/30 bg-white/10 backdrop-blur-sm shadow-xl hover:bg-white/20 hover:border-white/50 data-[state=checked]:bg-indigo-gradient data-[state=checked]:border-indigo-primary data-[state=checked]:text-white",
        
        // ✅ Subtle style for forms
        subtle:
          "border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-gray-400 data-[state=checked]:bg-indigo-primary data-[state=checked]:border-indigo-primary data-[state=checked]:text-white",
        
        // ✅ Success variant
        success:
          "border-green-400/30 bg-white hover:border-green-500 data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-green-500 data-[state=checked]:to-green-600 data-[state=checked]:border-green-500 data-[state=checked]:text-white",
        
        // ✅ Warning variant  
        warning:
          "border-yellow-400/30 bg-white hover:border-yellow-500 data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-yellow-500 data-[state=checked]:to-yellow-600 data-[state=checked]:border-yellow-500 data-[state=checked]:text-white",
        
        // ✅ Error variant
        destructive:
          "border-red-400/30 bg-white hover:border-red-500 data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-red-500 data-[state=checked]:to-red-600 data-[state=checked]:border-red-500 data-[state=checked]:text-white"
      },
      size: {
        default: "h-5 w-5",
        sm: "h-4 w-4",
        lg: "h-6 w-6",
        xl: "h-7 w-7"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const checkboxIndicatorVariants = cva(
  "flex items-center justify-center text-current transition-all duration-200",
  {
    variants: {
      size: {
        default: "[&_svg]:h-4 [&_svg]:w-4",
        sm: "[&_svg]:h-3 [&_svg]:w-3",
        lg: "[&_svg]:h-5 [&_svg]:w-5",
        xl: "[&_svg]:h-6 [&_svg]:w-6"
      }
    },
    defaultVariants: {
      size: "default",
    },
  }
)

export interface CheckboxProps
  extends React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>,
    VariantProps<typeof checkboxVariants> {
  indeterminate?: boolean
}

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(({ className, variant, size, indeterminate = false, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(checkboxVariants({ variant, size }), className)}
    {...props}
  >
    <CheckboxPrimitive.Indicator
      className={cn(checkboxIndicatorVariants({ size }))}
    >
      {indeterminate ? (
        <Minus className="stroke-[3]" />
      ) : (
        <Check className="stroke-[3]" />
      )}
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox, checkboxVariants }
