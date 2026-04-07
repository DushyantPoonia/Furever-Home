import { motion } from 'framer-motion'

export default function Button({ 
  children, 
  variant = 'primary', 
  size = 'md',
  className = '',
  ...props 
}) {
  // Base soft UI styles with rounded-full, flex layouts
  // Note: Removed active:scale CSS classes because we rely on framer-motion now
  const baseStyles = 'font-bold rounded-full flex items-center justify-center transition-colors duration-300'
  
  const variants = {
    // Primary: Orange with soft glow
    primary: 'bg-orange-500 text-white shadow-[0_8px_20px_rgb(249,115,22,0.25)] hover:shadow-[0_12px_25px_rgb(249,115,22,0.4)] hover:bg-orange-400',
    
    // Secondary: Light green with soft green glow
    secondary: 'bg-green-100 text-green-800 shadow-[0_8px_20px_rgb(187,247,208,0.4)] hover:shadow-[0_12px_25px_rgb(187,247,208,0.6)] hover:bg-green-200',
    
    // Outline variant
    outline: 'border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 shadow-sm hover:shadow-md hover:border-gray-300',
    
    // Ghost variant
    ghost: 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 bg-transparent',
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
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  )
}
