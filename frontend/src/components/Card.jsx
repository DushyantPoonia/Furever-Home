export default function Card({ children, className = '' }) {
  return (
    <div className={`soft-card p-6 md:p-8 ${className}`}>
      {children}
    </div>
  )
}
