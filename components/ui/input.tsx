'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, style, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "h-11 w-full rounded-xl border-2 border-gray-800 bg-gray-900 text-white px-4 py-3 text-sm placeholder:text-gray-500 focus:ring-2 focus:ring-purple-500 focus:outline-none focus:border-purple-500 disabled:cursor-not-allowed disabled:opacity-50 transition-all",
          className
        )}
        style={style}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
