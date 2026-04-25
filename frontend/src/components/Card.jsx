export default function Card({ children, className = '' }) {
  return (
    <div className={`soft-card p-6 md:p-8 hover:-translate-y-1 hover:shadow-[var(--petpro-shadow-hover)] ${className}`}>
      {children}
    </div>
  )
}
