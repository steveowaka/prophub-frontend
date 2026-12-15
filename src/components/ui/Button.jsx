const variants = {
  primary: 'bg-primary text-on-dark hover:bg-navy-700',
  secondary: 'border border-input-border bg-surface text-text hover:bg-bg',
  danger: 'bg-danger text-on-dark hover:opacity-90',
}

function Button({ variant = 'primary', type = 'button', className = '', children, ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex h-11.5 items-center justify-center gap-2 rounded-lg px-5 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button