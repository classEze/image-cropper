import type { ReactNode } from 'react';
import type { HTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

interface InlineBlockProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
}

function InlineBlock({children,className,...rest}: InlineBlockProps) {
  const baseClasses = ""
  const classes = twMerge(baseClasses, className)
  return (
    <div role="container" className={classes}  {...rest} >
        {children}
    </div>
  )
}

export default InlineBlock