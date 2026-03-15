import type { ReactNode } from 'react';
import type { HTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

interface InlineFlexProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
}

function InlineFlex({children,className,...rest}: InlineFlexProps) {
  const baseClasses = "inline-flex gap-3 items-center"
  const classes = twMerge(baseClasses, className)
  return (
    <div role="container" className={classes}  {...rest} >
        {children}
    </div>
  )
}

export default InlineFlex