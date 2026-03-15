import type { ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

interface StackProps extends React.ComponentProps<'div'> {
  children?: ReactNode;
  className?: string;
}

function Stack({children,className,...rest}: StackProps) {
  const baseClasses = "flex flex-col w-full"
  const classes = twMerge(baseClasses, className)
  return (
    <div role="container" className={classes}  {...rest} >
        {children}
    </div>
  )
}

export default Stack