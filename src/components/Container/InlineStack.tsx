import type { ReactNode } from 'react';
// import type { HTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

interface InlineStackProps  extends React.ComponentPropsWithRef<"div"> {
  children?: ReactNode;
  className?: string;
}

function InlineStack({children,className,...rest}: InlineStackProps) {
  const baseClasses = "inline-flex flex-col"
  const classes = twMerge(baseClasses, className)
  return (
    <div role="container" className={classes}  {...rest} >
        {children}
    </div>
  )
}

export default InlineStack