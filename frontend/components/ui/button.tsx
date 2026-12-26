import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "bg-brand text-navy font-bold hover:bg-sky-300",
  dark: "bg-navy text-white font-semibold hover:bg-slate-800",
  outline: "border border-slate-300 bg-white text-navy font-semibold hover:bg-slate-50",
  danger: "border border-red-300 bg-white text-red-800 font-semibold hover:bg-red-50",
};

const SIZES = {
  sm: "min-h-11 px-4 text-sm",
  md: "min-h-13 px-6 text-base",
};

export type ButtonVariant = keyof typeof VARIANTS;

export function buttonStyle(variant: ButtonVariant = "primary", size: keyof typeof SIZES = "md") {
  return `inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]}`;
}

type Props = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: keyof typeof SIZES;
};

export function Button({ variant, size, className = "", type = "button", ...props }: Props) {
  return <button type={type} className={`${buttonStyle(variant, size)} ${className}`} {...props} />;
}
