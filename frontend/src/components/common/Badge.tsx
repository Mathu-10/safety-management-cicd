import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'secondary' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'sm',
  className,
  dot = false,
}) => {
  const variantStyles = {
    primary: 'bg-blue-50 text-blue-700 border-blue-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border-rose-200',
    info: 'bg-sky-50 text-sky-700 border-sky-200',
    secondary: 'bg-slate-100 text-slate-700 border-slate-200',
    neutral: 'bg-gray-100 text-gray-700 border-gray-200',
  };

  const dotStyles = {
    primary: 'bg-blue-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    info: 'bg-sky-500',
    secondary: 'bg-slate-500',
    neutral: 'bg-gray-500',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs font-medium',
    md: 'px-2.5 py-1 text-xs font-medium',
    lg: 'px-3 py-1.5 text-sm font-medium',
  };

  return (
    <span
      className={twMerge(
        clsx(
          'inline-flex items-center gap-1.5 rounded-full border transition-colors',
          variantStyles[variant],
          sizeStyles[size],
          className
        )
      )}
    >
      {dot && <span className={clsx('h-1.5 w-1.5 rounded-full shrink-0', dotStyles[variant])} />}
      {children}
    </span>
  );
};

// Helper for Hazard Severity
export const SeverityBadge: React.FC<{ severity: string; className?: string }> = ({ severity, className }) => {
  switch (severity?.toLowerCase()) {
    case 'critical':
      return <Badge variant="danger" dot className={className}>Critical</Badge>;
    case 'high':
    case 'severe':
      return <Badge variant="warning" dot className={className}>{severity}</Badge>;
    case 'medium':
    case 'moderate':
      return <Badge variant="primary" dot className={className}>{severity}</Badge>;
    case 'low':
    case 'minor':
    default:
      return <Badge variant="secondary" dot className={className}>{severity || 'Low'}</Badge>;
  }
};

// Helper for Status
export const StatusBadge: React.FC<{ status: string; className?: string }> = ({ status, className }) => {
  switch (status?.toLowerCase()) {
    case 'resolved':
    case 'closed':
    case 'completed':
    case 'active':
      return <Badge variant="success" dot className={className}>{status}</Badge>;
    case 'in progress':
    case 'investigating':
    case 'under review':
      return <Badge variant="primary" dot className={className}>{status}</Badge>;
    case 'action required':
    case 'pending':
    case 'not started':
      return <Badge variant="warning" dot className={className}>{status}</Badge>;
    case 'open':
    case 'overdue':
    case 'expired':
      return <Badge variant="danger" dot className={className}>{status}</Badge>;
    default:
      return <Badge variant="neutral" dot className={className}>{status || 'Unknown'}</Badge>;
  }
};
