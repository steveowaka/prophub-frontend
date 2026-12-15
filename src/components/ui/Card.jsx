function Card({ title, subtitle, actions, children, className = '' }) {
  return (
    <section className={`rounded-xl border border-border bg-surface ${className}`}>
      {(title || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3 px-4 pt-4 pb-3">
          <div>
            {title && <h3 className="font-heading text-[19px] font-medium">{title}</h3>}
            {subtitle && <p className="text-[13px] text-muted">{subtitle}</p>}
          </div>
          {actions && <div className="flex gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export default Card
