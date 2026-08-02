import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, error, className, ...props }: InputProps) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-sm font-medium text-content-secondary">
          {label}
        </span>
      )}
      <input
        className={cn(
          'w-full rounded-md3-md border bg-surface-raised px-md3-4 py-2.5 text-sm text-content-primary',
          'placeholder:text-content-secondary/60 outline-none transition-colors',
          error
            ? 'border-md3-error focus-visible:border-md3-error'
            : 'border-md3-outline focus-visible:border-accent',
          className,
        )}
        {...props}
      />
      {error && <span className="mt-1 block text-xs text-md3-error">{error}</span>}
    </label>
  )
}
