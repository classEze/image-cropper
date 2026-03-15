import type { ReactNode } from 'react';
import type { HTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

interface FlexBoxProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
}

function FlexBox({children, className,...rest}: FlexBoxProps) {

  const baseClasses = "flex w-full items-center flex-wrap";
  const classes = twMerge(baseClasses, className)
  return (
    <div role="container" className={classes}  {...rest}>
        {children}
    </div>
  )
}

export default FlexBox