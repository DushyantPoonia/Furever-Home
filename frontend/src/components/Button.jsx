import { motion } from 'framer-motion'

export default function Button({ 
  children, 
  variant = 'primary', 
  size = 'md',
  className = '',
  ...props 
}) {
  const baseStyles = 'inline-flex items-center justify-center rounded-full font-extrabold tracking-tight transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb57a] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60'
  
  const variants = {
    primary: 'bg-[linear-gradient(135deg,#ff9a3d_0%,#ff7f18_100%)] text-white shadow-[0_14px_30px_rgba(249,115,22,0.24)] hover:shadow-[0_22px_42px_rgba(249,115,22,0.3)]',
    secondary: 'bg-[linear-gradient(135deg,#eef9f0_0%,#dff4e4_100%)] text-green-900 shadow-[0_14px_28px_rgba(187,247,208,0.32)] hover:shadow-[0_20px_34px_rgba(187,247,208,0.46)]',
    outline: 'border border-[#e5ddd2] bg-white/92 text-gray-700 shadow-[0_12px_24px_rgba(15,23,42,0.05)] hover:border-[#f3c69a] hover:bg-[#fffaf5] hover:shadow-[0_18px_30px_rgba(15,23,42,0.08)]',
    ghost: 'bg-transparent text-gray-600 hover:bg-white/80 hover:text-gray-900',
  }

  const sizes = {
    sm: 'px-6 py-2.5 text-sm',
    md: 'px-8 py-3.5 text-base',
    lg: 'px-10 py-4 text-lg',
  }

  return (
    <motion.button 
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  )
}
