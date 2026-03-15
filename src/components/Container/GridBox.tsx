import type { ReactNode } from 'react';
import type { HTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

interface GridBoxProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
}

function GridBox({children, className,...rest}: GridBoxProps) {
  return (
    <div role="grid" className={twMerge("grid", className)}  {...rest}>
        {children}
    </div>
  )
}

export default GridBox