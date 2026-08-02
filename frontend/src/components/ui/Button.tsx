import { cn } from '@/lib/utils'

export type ButtonVariant = 'cta' | 'tonal' | 'ghost' | 'danger'

const variants: Record<ButtonVariant, string> = {
  cta: 'bg-accent text-white hover:bg-accent/90 shadow-md3-elevation1',
  tonal: 'bg-primary text-white hover:bg-primary-hover',
  ghost:
    'bg-transparent text-content-primary border border-md3-outline hover:border-content-secondary hover:bg-white/5',
  danger: 'bg-md3-error/15 text-md3-error hover:bg-md3-error/25 border border-md3-error/30',
}

const sizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-md3-4 py-2 text-sm',
  lg: 'px-md3-8 py-3 text-base',
} as const

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: keyof typeof sizes
}

export function Button({
  variant = 'cta',
  size = 'md',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md3-md font-semibold',
        'transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        'disabled:opacity-50 disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  )
}
