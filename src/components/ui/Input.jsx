import { useId } from 'react'

function Input({ label, hint, error, id, className = '', ...props }) {
  const generatedId = useId()
  const inputId = id || generatedId

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-text">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={`h-11 w-full rounded-lg border bg-surface px-3 text-[15px] text-text outline-none transition placeholder:text-placeholder focus:border-primary focus:ring-2 focus:ring-primary/20 ${
          error ? 'border-danger' : 'border-input-border'
        }`}
        {...props}
      />
      {error ? (
        <p className="text-[13px] text-danger">{error}</p>
      ) : (
        hint && <p className="text-[13px] text-muted">{hint}</p>
      )}
    </div>
  )
}

export default Input
