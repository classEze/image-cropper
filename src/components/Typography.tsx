import React from 'react';

type TypographyProps<P extends React.ElementType = 'p'> = {
  children: React.ReactNode;
  element?: P;
} & React.ComponentPropsWithoutRef<P>;

function Typography<P extends React.ElementType = 'p'>({
  children,
  element,
  ...props
}: TypographyProps<P>) {
  const Element = element || 'p';
  return (
    <Element {...props}>
      {children}
    </Element>
  );
}

export default Typography;