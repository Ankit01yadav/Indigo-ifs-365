import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils"

const tableVariants = cva(
  "w-full caption-bottom text-sm border-separate border-spacing-0",
  {
    variants: {
      variant: {
        // ✅ Default clean table
        default: "bg-white rounded-xl shadow-lg border border-gray-200/50",
        
        // ✅ Glass morphism table (matches your card-glass)
        glass: "bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/30",
        
        // ✅ IndiGo branded table
        branded: "bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl shadow-lg border border-indigo-200/50",
        
        // ✅ Minimal borderless table
        minimal: "bg-transparent",
        
        // ✅ Striped table
        striped: "bg-white rounded-xl shadow-lg border border-gray-200/50 [&_tbody_tr:nth-child(even)]:bg-gray-50/50"
      }
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const Table = React.forwardRef<
  HTMLTableElement,
  React.HTMLAttributes<HTMLTableElement> & VariantProps<typeof tableVariants>
>(({ className, variant, ...props }, ref) => (
  <div className="relative w-full overflow-hidden rounded-2xl">
    <div className="overflow-auto max-h-[calc(100vh-200px)]">
      <table
        ref={ref}
        className={cn(tableVariants({ variant }), className)}
        {...props}
      />
    </div>
  </div>
))
Table.displayName = "Table"

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead 
    ref={ref} 
    className={cn(
      "sticky top-0 z-10 bg-indigo-gradient [&_tr]:border-0",
      className
    )} 
    {...props} 
  />
))
TableHeader.displayName = "TableHeader"

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn("[&_tr:last-child]:border-0", className)}
    {...props}
  />
))
TableBody.displayName = "TableBody"

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn(
      "sticky bottom-0 z-10 bg-indigo-50/80 backdrop-blur-sm border-t border-indigo-200/50 font-medium [&>tr]:last:border-b-0",
      className
    )}
    {...props}
  />
))
TableFooter.displayName = "TableFooter"

const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
      "border-b border-gray-200/30 transition-all duration-200 hover:bg-indigo-50/30 hover:shadow-sm data-[state=selected]:bg-indigo-100/50 data-[state=selected]:shadow-md group",
      className
    )}
    {...props}
  />
))
TableRow.displayName = "TableRow"

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      "h-14 px-6 text-left align-middle font-bold text-white text-sm uppercase tracking-wide first:rounded-tl-2xl last:rounded-tr-2xl [&:has([role=checkbox])]:pr-0 select-none",
      className
    )}
    {...props}
  />
))
TableHead.displayName = "TableHead"

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn(
      "px-6 py-4 align-middle transition-all duration-200 group-hover:text-indigo-primary [&:has([role=checkbox])]:pr-0 first:rounded-l-lg last:rounded-r-lg",
      className
    )}
    {...props}
  />
))
TableCell.displayName = "TableCell"

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={cn("mt-6 text-sm text-gray-600 font-medium", className)}
    {...props}
  />
))
TableCaption.displayName = "TableCaption"

// ✅ Additional helper components for your IndiGo design system

const TableContainer = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "card-glass p-6 space-y-4",
      className
    )}
    {...props}
  >
    {children}
  </div>
))
TableContainer.displayName = "TableContainer"

const TableTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-xl font-bold text-gray-900 mb-2",
      className
    )}
    {...props}
  />
))
TableTitle.displayName = "TableTitle"

const TableDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      "text-gray-600 text-sm mb-4",
      className
    )}
    {...props}
  />
))
TableDescription.displayName = "TableDescription"

const TableEmpty = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "text-center py-12 px-6",
      className
    )}
    {...props}
  >
    <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
      </svg>
    </div>
    <p className="text-gray-500 font-medium">
      {children || "No data available"}
    </p>
  </div>
))
TableEmpty.displayName = "TableEmpty"

const TableBadge = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement> & {
    variant?: 'default' | 'success' | 'warning' | 'destructive' | 'secondary'
  }
>(({ className, variant = 'default', ...props }, ref) => {
  const badgeClasses = {
    default: 'bg-indigo-100 text-indigo-primary',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-yellow-100 text-yellow-700', 
    destructive: 'bg-red-100 text-red-700',
    secondary: 'bg-gray-100 text-gray-700'
  }
  
  return (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors",
        badgeClasses[variant],
        className
      )}
      {...props}
    />
  )
})
TableBadge.displayName = "TableBadge"

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
  TableContainer,
  TableTitle,
  TableDescription,
  TableEmpty,
  TableBadge,
  tableVariants
}
