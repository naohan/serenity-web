/**
 * Alert component with Serenity design
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  onClose?: () => void;
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = 'info', title, children, onClose, ...props }, ref) => {
    const variants = {
      success: 'bg-[#E6F9F4] border-[#57D2B1] text-[#065F46]',
      error: 'bg-[#FEE2E2] border-[#EF4444] text-[#991B1B]',
      warning: 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]',
      info: 'bg-[#DBEAFE] border-[#3A86FF] text-[#1E40AF]',
    };

    return (
      <div
        ref={ref}
        className={cn(
          'rounded-xl border-l-4 p-4 flex items-start gap-3',
          variants[variant],
          className
        )}
        {...props}
      >
        <div className="flex-1">
          {title && (
            <h4 className="font-semibold mb-1">{title}</h4>
          )}
          <div className="text-sm">{children}</div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="flex-shrink-0 text-current opacity-70 hover:opacity-100 transition-opacity"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>
    );
  }
);

Alert.displayName = 'Alert';

