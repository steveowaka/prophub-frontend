const variants = {
  primary: 'bg-primary text-on-dark hover:bg-navy-700',
  secondary: 'border border-input-border bg-surface text-text hover:bg-bg',
  danger: 'bg-danger text-on-dark hover:opacity-90',
  link: 'text-primary underline underline-offset-2 hover:text-navy-700',
}

const sizes = {
  md: 'h-11.5 px-5 text-[15px]',
  sm: 'h-9 px-3.5 text-sm',
}

function Button({ variant = 'primary', size = 'md', type = 'button', className = '', children, ...props }) {
  const sizeClasses = variant === 'link' ? 'text-[15px]' : sizes[size]
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${sizeClasses} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
