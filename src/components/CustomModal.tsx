import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import FlatContainer from './Container/FlatContainer'
import { twMerge } from 'tailwind-merge';
import type { CustomModalHandle, CustomModalProps } from '@/types/utility.types';

const CustomModal = forwardRef<CustomModalHandle,CustomModalProps>(({title, children, className, onOpen, onDismiss,...rest} , ref) => {

    // LOCAL STATE
    const [open, setOpen] = useState(false);

    // REFS
    const contentRef = useRef<HTMLElement>(null);


    // HANDLERS
    useImperativeHandle(ref, () => ({
        show: () => {
            setOpen(true);
            if (onOpen) {
                onOpen();
            }
        },
        dismiss: () => {
            setOpen(false);
            if (onDismiss) {
                onDismiss();
            }
        }
    }));

   function handleClickOutside(event: React.MouseEvent<HTMLDivElement>) {
        if (contentRef.current && !contentRef.current.contains(event.target as Node)) {
            setOpen(false);
            if (onDismiss) {
                onDismiss();
            }
        }
   }
  return (
        open &&
         <FlatContainer className="fixed top-0 left-0  bg-black/50 w-screen h-screen flex pt-8 justify-center z-40" onClick={handleClickOutside}>
                <section ref={contentRef} className={twMerge("bg-white z-50", className)} {...rest}>
                    <h1 className="p-2 text-2xl *:font-semibold">{title}</h1>
                    {children}
                </section>
        </FlatContainer>
  )
})

export default CustomModal