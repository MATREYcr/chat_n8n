'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    return (
      <button
        className={cn(
          'inline-flex items-center justify-center rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 disabled:opacity-40 disabled:pointer-events-none ring-offset-black shadow-lg',
          {
            'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700': variant === 'default',
            'bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800': variant === 'destructive',
            'border-2 border-gray-800 hover:bg-gray-900 text-white': variant === 'outline',
            'bg-gray-900 text-white hover:bg-gray-800 border border-gray-800': variant === 'secondary',
            'hover:bg-gray-900 text-gray-300 hover:text-white': variant === 'ghost',
            'underline-offset-4 hover:underline text-purple-400': variant === 'link',
            'h-12 py-3 px-6': size === 'default',
            'h-10 px-4': size === 'sm',
            'h-14 px-10 text-base': size === 'lg',
            'h-12 w-12': size === 'icon',
          },
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';

export { Button };
