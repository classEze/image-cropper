import type { ReactNode } from 'react';
import type { HTMLAttributes } from 'react';

interface FlatContainerProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

function FlatContainer({children,...rest}: FlatContainerProps) {
  return (
    <section role="container" {...rest}>
     {children}
    </section>
  )
}

export default FlatContainer