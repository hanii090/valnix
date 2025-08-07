import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Brand gradient utility classes
export const brandGradients = {
  text: "bg-gradient-to-r from-brand to-brand-light bg-clip-text text-transparent",
  textBlue: "bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent",
  textPrimary: "bg-gradient-to-r from-primary via-blue-500 to-cyan-500 bg-clip-text text-transparent",
  bg: "bg-gradient-to-br from-brand/10 to-brand-light/10",
  ring: "bg-gradient-ring",
} as const

// Common button variants
export const buttonVariants = {
  primary: "bg-primary hover:bg-primary/90",
  gradient: "bg-gradient-to-r from-primary to-blue-500 hover:from-primary/90 hover:to-blue-500/90",
} as const
