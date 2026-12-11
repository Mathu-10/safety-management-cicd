import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: {
    value: string | number;
    direction: 'up' | 'down' | 'neutral';
    label?: string;
  };
  variant?: 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'purple' | 'slate';
  className?: string;
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  variant = 'blue',
  className,
  onClick,
}) => {
  const iconVariants = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <div
      onClick={onClick}
      className={twMerge(
        clsx(
          'bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden transition-all duration-200',
          onClick && 'cursor-pointer hover:shadow-md hover:border-slate-300',
          className
        )
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-bold text-slate-900 tracking-tight">{value}</p>
        </div>
        <div
          className={clsx(
            'p-3 rounded-xl border flex items-center justify-center shrink-0 shadow-2xs',
            iconVariants[variant]
          )}
        >
          {icon}
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          {subtitle && <span>{subtitle}</span>}
          {trend && (
            <div className="flex items-center gap-1 font-medium ml-auto">
              {trend.direction === 'up' && (
                <span className="inline-flex items-center text-emerald-600 font-semibold">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  {trend.value}
                </span>
              )}
              {trend.direction === 'down' && (
                <span className="inline-flex items-center text-rose-600 font-semibold">
                  <ArrowDownRight className="h-3.5 w-3.5" />
                  {trend.value}
                </span>
              )}
              {trend.direction === 'neutral' && (
                <span className="inline-flex items-center text-slate-500">
                  <Minus className="h-3.5 w-3.5" />
                  {trend.value}
                </span>
              )}
              {trend.label && <span className="text-slate-400">{trend.label}</span>}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
