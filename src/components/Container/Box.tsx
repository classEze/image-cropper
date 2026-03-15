import type { ReactNode } from 'react';
import type { HTMLAttributes } from 'react';

interface BoxProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

function Box({children,...rest}: BoxProps) {
  return (
    <div role="box" {...rest}>
     {children}
    </div>
  )
}

export default Box