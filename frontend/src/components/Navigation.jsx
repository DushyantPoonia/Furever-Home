import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Button from './Button'

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userName, setUserName] = useState('')
  const location = useLocation()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const storedUserName = localStorage.getItem('userName')
    setIsLoggedIn(!!token)
    if (storedUserName) {
      setUserName(storedUserName)
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userName')
    setIsLoggedIn(false)
    setUserName('')
    setIsOpen(false)
    window.location.href = '/'
  }

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname])

  return (
    <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        {/* Logo */}
        <Link 
          to="/" 
          className="flex items-center gap-2 group"
          onClick={() => setIsOpen(false)}
        >
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-xl text-white transform group-hover:rotate-6 transition-transform shadow-sm">
            🐾
          </div>
          <span className="text-xl font-extrabold text-gray-900 tracking-tight">
            Petttttpt.
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <ul className="flex gap-8 items-center">
            <li>
              <Link to="/" className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/browse-pets" className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
                Browse Pets
              </Link>
            </li>
          </ul>

          <div className="w-px h-6 bg-gray-200"></div>

          {isLoggedIn ? (
            <div className="flex items-center gap-6">
              <Link to="/dashboard" className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
                Dashboard
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center text-gray-900 font-bold text-sm">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <button onClick={handleLogout} className="text-sm font-bold text-gray-500 hover:text-red-500 transition-colors">
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
                Log in
              </Link>
              <Link to="/register">
                <Button size="sm">Sign Up</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-900 hover:bg-gray-100 transition-colors z-50"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8h16M4 16h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Navigation Wrapper */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-gray-100 overflow-hidden"
          >
            <div className="px-4 py-6 space-y-6">
              <ul className="space-y-4">
                <li>
                  <Link to="/" className="block text-lg font-bold text-gray-900">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/browse-pets" className="block text-lg font-bold text-gray-900">
                    Browse Pets
                  </Link>
                </li>
              </ul>
              
              <div className="w-full h-px bg-gray-100"></div>

              {isLoggedIn ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-900 font-bold">
                      {userName.charAt(0).toUpperCase()}
                    </div>
                    <p className="font-bold text-gray-900">{userName}</p>
                  </div>
                  <Link to="/dashboard" className="block text-lg font-bold text-gray-900">
                    Dashboard
                  </Link>
                  <button onClick={handleLogout} className="block w-full text-left text-lg font-bold text-red-500">
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link to="/login">
                    <Button variant="outline" className="w-full">Log in</Button>
                  </Link>
                  <Link to="/register">
                    <Button className="w-full">Sign Up</Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
