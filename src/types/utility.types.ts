import type FlatContainer from "@/components/Container/FlatContainer";

export interface SelectOption {
    label: string;  
    value: string | number | boolean;
}

export type ConfigValue = string | Record<string, string> | string[]


export type CustomModalProps = React.ComponentProps<typeof FlatContainer> & {
    title   ?: string,
    children : React.ReactNode,
    className ?: string,
    onOpen ?: () => void,
    onDismiss ?: () => void,
}

export type CustomModalHandle = {
    show: () => void,
    dismiss: () => void
}

export type Area = {
    height:number,
    width:number,
    x:number,
    y:number
}

export type AppErrorResponse = {
  status:string,
  message:string,
  code:string,
  suggestion:string
} | string;

