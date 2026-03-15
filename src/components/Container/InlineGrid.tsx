import type { ReactNode } from 'react';
import type { HTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

interface InlineGridProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
}

function InlineGrid({children,className,...rest}: InlineGridProps) {
  const baseClasses = "inline-grid gap-3 items-center"
  const classes = twMerge(baseClasses, className)
  return (
    <div role="container" className={classes}  {...rest} >
        {children}
    </div>
  )
}

export default InlineGrid