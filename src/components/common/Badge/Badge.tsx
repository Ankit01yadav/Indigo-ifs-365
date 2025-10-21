import React from 'react';

interface BadgeProps {
  status: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'solid';
}

const Badge: React.FC<BadgeProps> = ({ 
  status, 
  children, 
  size = 'sm',
  variant = 'default'
}) => {
  const getBadgeClasses = () => {
    let sizeClasses = '';
    switch (size) {
      case 'sm':
        sizeClasses = 'px-2 py-0.5 text-xs';
        break;
      case 'md':
        sizeClasses = 'px-3 py-1 text-sm';
        break;
      case 'lg':
        sizeClasses = 'px-4 py-1.5 text-sm';
        break;
    }

    const base = `inline-flex items-center ${sizeClasses} rounded-full font-medium border transition-all duration-300 hover:scale-105 cursor-default`;
    
    const getStatusColors = () => {
      switch (status.toLowerCase()) {
        case "compliant":
          return variant === 'outline' 
            ? "bg-transparent text-emerald-700 border-emerald-300 hover:bg-emerald-50"
            : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100";
        case "non-compliant":
          return variant === 'outline'
            ? "bg-transparent text-red-700 border-red-300 hover:bg-red-50"
            : "bg-red-50 text-red-700 border-red-200 hover:bg-red-100";
        case "pending":
          return variant === 'outline'
            ? "bg-transparent text-amber-700 border-amber-300 hover:bg-amber-50"
            : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100";
        default:
          return variant === 'outline'
            ? "bg-transparent text-gray-700 border-gray-300 hover:bg-gray-50"
            : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100";
      }
    };

    return `${base} ${getStatusColors()}`;
  };

  return (
    <span className={getBadgeClasses()}>
      {children}
    </span>
  );
};

export default Badge;
