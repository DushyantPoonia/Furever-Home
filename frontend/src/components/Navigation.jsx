import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Button from './Button'
import { useAuth } from '../context/AuthContext'
import { notificationService } from '../services/api'

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const location = useLocation()
  const { isAuth, user, logout } = useAuth()
  
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [showNotifications, setShowNotifications] = useState(false)

  const handleLogout = () => {
    logout()
    setIsOpen(false)
  }

  useEffect(() => {
    let isMounted = true;
    if (isAuth && user) {
      const fetchNotifications = async () => {
        try {
          const res = await notificationService.getNotifications({ limit: 5 });
          if (isMounted) {
            const fetched = res.data.data.notifications || res.data.notifications || [];
            setNotifications(fetched);
            setUnreadCount(fetched.filter(n => !n.isRead).length);
          }
        } catch (error) {
          console.error("Failed to fetch notifications");
        }
      };
      fetchNotifications();
      
      // Optional polling
      const interval = setInterval(fetchNotifications, 30000);
      return () => {
        isMounted = false;
        clearInterval(interval);
      }
    }
  }, [isAuth, user]);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Failed to mark read");
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all read");
    }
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
            {user?.role !== 'shelter' && (
              <>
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
                <li>
                  <Link to="/personality-match" className="text-sm font-bold text-orange-500 hover:text-orange-600 transition-colors flex items-center gap-1">
                    <span>✨</span> Match
                  </Link>
                </li>
                <li>
                  <Link to="/stories" className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
                    Stories
                  </Link>
                </li>
              </>
            )}
          </ul>

          <div className="w-px h-6 bg-gray-200"></div>

          {isAuth && user ? (
            <div className="flex items-center gap-6">
              {user.role === 'shelter' ? (
                <Link to="/shelter-dashboard" className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
                  Shelter Dashboard
                </Link>
              ) : (
                <Link to="/dashboard" className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
                  Dashboard
                </Link>
              )}
              <Link to="/profile" className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
                Profile
              </Link>
              <div className="flex items-center gap-3">
                {/* Notification Bell Dropdown */}
                <div className="relative">
                  <button 
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-gray-500 hover:text-orange-500 hover:bg-orange-50 transition-colors relative"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                    )}
                  </button>

                  <AnimatePresence>
                    {showNotifications && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50"
                      >
                        <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                          <h3 className="font-bold text-gray-900">Notifications</h3>
                          {unreadCount > 0 && (
                            <button onClick={handleMarkAllAsRead} className="text-xs font-bold text-orange-500 hover:text-orange-600 transition-colors">
                              Mark all read
                            </button>
                          )}
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                          {notifications.length > 0 ? (
                            notifications.map(notification => (
                              <div 
                                key={notification._id} 
                                onClick={() => !notification.isRead && handleMarkAsRead(notification._id)}
                                className={`p-4 border-b border-gray-50 flex gap-3 cursor-pointer hover:bg-gray-50 transition-colors ${!notification.isRead ? 'bg-orange-50/30' : ''}`}
                              >
                                <div className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 ${!notification.isRead ? 'bg-orange-500' : 'bg-transparent'}`}></div>
                                <div>
                                  <p className={`text-sm ${!notification.isRead ? 'font-bold text-gray-900' : 'text-gray-600'}`}>{notification.title}</p>
                                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{notification.message}</p>
                                  <p className="text-xs text-gray-400 mt-2">{new Date(notification.createdAt).toLocaleDateString()}</p>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="p-8 text-center text-gray-500 text-sm">
                              No new notifications
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center text-gray-900 font-bold text-sm">
                  {((user?.name || 'U').charAt(0)).toUpperCase()}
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
              {user?.role !== 'shelter' && (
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
                  <li>
                    <Link to="/personality-match" className="block text-lg font-bold text-orange-500 flex items-center gap-2">
                      <span>✨</span> Personality Match
                    </Link>
                  </li>
                  <li>
                    <Link to="/stories" className="block text-lg font-bold text-gray-900">
                      Stories
                    </Link>
                  </li>
                </ul>
              )}
              
              <div className="w-full h-px bg-gray-100"></div>

              {isAuth && user ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-900 font-bold">
                      {((user?.name || 'U').charAt(0)).toUpperCase()}
                    </div>
                    <p className="font-bold text-gray-900">{user.name}</p>
                  </div>
                  <Link to="/profile" className="block text-lg font-bold text-gray-900">
                    Profile
                  </Link>
                  {user.role === 'shelter' ? (
                    <Link to="/shelter-dashboard" className="block text-lg font-bold text-gray-900">
                      Shelter Dashboard
                    </Link>
                  ) : (
                    <Link to="/dashboard" className="block text-lg font-bold text-gray-900">
                      Dashboard
                    </Link>
                  )}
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
