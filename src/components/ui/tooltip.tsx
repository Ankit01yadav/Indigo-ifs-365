import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils"

const TooltipProvider = TooltipPrimitive.Provider

const Tooltip = TooltipPrimitive.Root

const TooltipTrigger = TooltipPrimitive.Trigger

const tooltipContentVariants = cva(
  "z-50 overflow-hidden text-sm shadow-2xl animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
  {
    variants: {
      variant: {
        // ✅ Default IndiGo style
        default: 
          "bg-indigo-gradient text-white border border-indigo-primary/20 rounded-xl px-4 py-2.5 backdrop-blur-sm",
        
        // ✅ Glass morphism tooltip
        glass:
          "bg-white/95 backdrop-blur-xl text-gray-900 border border-white/30 rounded-2xl px-4 py-3 shadow-2xl",
        
        // ✅ Dark theme
        dark:
          "bg-gray-900/95 backdrop-blur-sm text-white border border-gray-700/50 rounded-xl px-4 py-2.5",
        
        // ✅ Light/minimal theme
        light:
          "bg-white/98 backdrop-blur-sm text-gray-700 border border-gray-200/80 rounded-lg px-3 py-2 shadow-lg",
        
        // ✅ Success tooltip
        success:
          "bg-gradient-to-r from-green-500 to-green-600 text-white border border-green-400/30 rounded-xl px-4 py-2.5",
        
        // ✅ Warning tooltip  
        warning:
          "bg-gradient-to-r from-yellow-500 to-yellow-600 text-white border border-yellow-400/30 rounded-xl px-4 py-2.5",
        
        // ✅ Error tooltip
        destructive:
          "bg-gradient-to-r from-red-500 to-red-600 text-white border border-red-400/30 rounded-xl px-4 py-2.5",
        
        // ✅ Info tooltip (matches your brand)
        info:
          "bg-gradient-to-r from-blue-500 to-blue-600 text-white border border-blue-400/30 rounded-xl px-4 py-2.5"
      },
      size: {
        default: "text-sm",
        sm: "text-xs px-3 py-2",
        lg: "text-base px-5 py-3",
        xl: "text-lg px-6 py-4"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content> & 
    VariantProps<typeof tooltipContentVariants> & {
      arrow?: boolean
    }
>(({ className, sideOffset = 8, variant, size, arrow = true, ...props }, ref) => (
  <TooltipPrimitive.Content
    ref={ref}
    sideOffset={sideOffset}
    className={cn(
      tooltipContentVariants({ variant, size }),
      className
    )}
    {...props}
  >
    {props.children}
    {arrow && (
      <TooltipPrimitive.Arrow 
        className={cn(
          "fill-current",
          variant === "glass" && "text-white/95",
          variant === "dark" && "text-gray-900/95", 
          variant === "light" && "text-white/98",
          variant === "default" && "text-indigo-primary",
          variant === "success" && "text-green-500",
          variant === "warning" && "text-yellow-500",
          variant === "destructive" && "text-red-500",
          variant === "info" && "text-blue-500"
        )}
      />
    )}
  </TooltipPrimitive.Content>
))
TooltipContent.displayName = TooltipPrimitive.Content.displayName

// ✅ Helper component for quick tooltips
interface QuickTooltipProps {
  content: React.ReactNode
  children: React.ReactNode
  variant?: VariantProps<typeof tooltipContentVariants>['variant']
  size?: VariantProps<typeof tooltipContentVariants>['size']
  side?: 'top' | 'right' | 'bottom' | 'left'
  delayDuration?: number
  arrow?: boolean
}

const QuickTooltip: React.FC<QuickTooltipProps> = ({ 
  content, 
  children, 
  variant = "default",
  size = "default", 
  side = "top",
  delayDuration = 300,
  arrow = true
}) => (
  <Tooltip delayDuration={delayDuration}>
    <TooltipTrigger asChild>
      {children}
    </TooltipTrigger>
    <TooltipContent 
      variant={variant} 
      size={size} 
      side={side}
      arrow={arrow}
    >
      {content}
    </TooltipContent>
  </Tooltip>
)

// ✅ Helper component for info tooltips with icons
interface InfoTooltipProps {
  content: React.ReactNode
  variant?: VariantProps<typeof tooltipContentVariants>['variant']
  size?: VariantProps<typeof tooltipContentVariants>['size']
  side?: 'top' | 'right' | 'bottom' | 'left'
}

const InfoTooltip: React.FC<InfoTooltipProps> = ({ 
  content, 
  variant = "glass",
  size = "default",
  side = "top"
}) => (
  <QuickTooltip
    content={content}
    variant={variant}
    size={size}
    side={side}
  >
    <button className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-indigo-100 hover:bg-indigo-200 text-indigo-primary transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-primary focus:ring-offset-1">
      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
      </svg>
    </button>
  </QuickTooltip>
)

export { 
  Tooltip, 
  TooltipTrigger, 
  TooltipContent, 
  TooltipProvider,
  QuickTooltip,
  InfoTooltip,
  tooltipContentVariants
}
