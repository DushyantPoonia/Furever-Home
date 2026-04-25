import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import NotificationBell from './NotificationBell'
import SmartImage from './SmartImage'
import { DEFAULT_AVATAR_PLACEHOLDER } from '../utils/placeholders'

function BrandIcon() {
  return (
    <svg className="h-6 w-6 -rotate-[14deg]" viewBox="0 0 64 64" fill="currentColor">
      <ellipse cx="20" cy="18.5" rx="6.2" ry="9.1" transform="rotate(-26 20 18.5)"></ellipse>
      <ellipse cx="33" cy="14" rx="6.6" ry="9.8" transform="rotate(-4 33 14)"></ellipse>
      <ellipse cx="46.5" cy="19" rx="6.1" ry="8.9" transform="rotate(22 46.5 19)"></ellipse>
      <ellipse cx="14.5" cy="33.5" rx="5.8" ry="8.1" transform="rotate(-16 14.5 33.5)"></ellipse>
      <path d="M31.8 28.6c-9.4 0-16.9 7.6-16.9 18.2 0 6.1 3.9 10.9 10.7 10.9 3.7 0 5.5-1.6 5.5-1.6s1.9 1.6 5.9 1.6c6.8 0 11.7-4.9 11.7-11.2 0-10.5-7.8-17.9-16.9-17.9Z"></path>
    </svg>
  )
}

function MenuIcon({ open }) {
  return (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      {open ? (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18 18 6M6 6l12 12" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7h16M4 12h16M4 17h16" />
      )}
    </svg>
  )
}

function ChevronIcon() {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m6 9 6 6 6-6" />
    </svg>
  )
}

function NavLink({ to, label, active, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`rounded-full px-4 py-2.5 text-sm font-extrabold tracking-tight transition duration-300 ${
        active
          ? 'bg-[#fff2e6] text-[#ff7f18] shadow-[0_10px_20px_rgba(249,115,22,0.14)]'
          : 'text-[#5f6b76] hover:bg-white hover:text-[#1f2937] hover:shadow-sm'
      }`}
    >
      {label}
    </Link>
  )
}

const GUEST_LINKS = [
  { to: { pathname: '/', hash: '#features' }, label: 'Explore', match: 'explore' },
  { to: '/login', label: 'Login' },
  { to: '/register', label: 'Sign Up' },
]

export default function Navigation() {
  const location = useLocation()
  const { isAuth, user, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const navLinks = useMemo(() => {
    const common = [{ to: '/', label: 'Home' }]

    if (!isAuth || !user) return GUEST_LINKS

    if (user.role === 'shelter') {
      return [
        ...common,
        { to: '/shelter-dashboard', label: 'Dashboard' },
        { to: '/add-pet', label: 'Add Pet' },
        { to: '/profile', label: 'Profile' },
      ]
    }

    return [
      ...common,
      { to: '/browse-pets', label: 'Browse Pets' },
      { to: '/personality-match', label: 'Match' },
      { to: '/stories', label: 'Stories' },
      { to: '/dashboard', label: 'Dashboard' },
    ]
  }, [isAuth, user])

  useEffect(() => {
    setIsOpen(false)
    setShowUserMenu(false)
  }, [location.pathname])

  const handleLogout = () => {
    logout()
    setIsOpen(false)
    setShowUserMenu(false)
  }

  const isNavActive = (link) => {
    if (link.match === 'explore') {
      return location.pathname === '/' && location.hash === '#features'
    }

    if (typeof link.to === 'string') {
      return location.pathname === link.to || (link.to !== '/' && location.pathname.startsWith(link.to))
    }

    return location.pathname === link.to.pathname && location.hash === link.to.hash
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-white/60 bg-[#f9fafb]/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3" onClick={() => setIsOpen(false)}>
          <div className="relative flex h-11 w-11 items-center justify-center text-[#ff8a1c] drop-shadow-[0_12px_20px_rgba(249,115,22,0.28)] transition duration-300 group-hover:-translate-y-0.5 group-hover:rotate-3">
            <span className="absolute h-9 w-9 rounded-full bg-[radial-gradient(circle,rgba(255,235,214,0.95)_0%,rgba(255,235,214,0)_72%)]"></span>
            <BrandIcon />
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight text-[#1f2937]">Furever Home</p>
            <p className="text-xs font-medium text-[#8a94a2]">Pet adoption platform</p>
          </div>
        </Link>

        <div className="hidden items-center gap-3 lg:flex">
          <div className="flex items-center gap-1 rounded-full border border-[#eee5da] bg-white/80 p-1.5 shadow-[0_12px_28px_rgba(15,23,42,0.05)] backdrop-blur-sm">
            {navLinks.map((link) => (
              <NavLink
                key={typeof link.to === 'string' ? link.to : `${link.to.pathname}${link.to.hash || ''}`}
                to={link.to}
                label={link.label}
                active={isNavActive(link)}
              />
            ))}
          </div>

          {isAuth && user ? (
            <>
              <NotificationBell userRole={user?.role} />
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowUserMenu((value) => !value)}
                  className="flex items-center gap-3 rounded-full border border-[#eee5da] bg-white/92 px-3 py-2 text-left shadow-[0_12px_26px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_34px_rgba(15,23,42,0.08)]"
                >
                  <div className="h-10 w-10 overflow-hidden rounded-full border border-[#f2dfca] bg-[linear-gradient(135deg,#fff0e2_0%,#ffe1c4_100%)]">
                    <SmartImage src={user?.avatar} fallbackSrc={DEFAULT_AVATAR_PLACEHOLDER} alt={user?.name || 'User'} className="h-full w-full object-cover" />
                  </div>
                  <div className="hidden min-w-0 xl:block">
                    <p className="truncate text-sm font-bold text-[#1f2937]">{user?.name || 'User'}</p>
                    <p className="text-xs font-medium capitalize text-[#8a94a2]">{user?.role || 'member'}</p>
                  </div>
                  <span className="text-[#8a94a2]">
                    <ChevronIcon />
                  </span>
                </button>

                <AnimatePresence>
                  {showUserMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 12, scale: 0.96 }}
                      className="absolute right-0 mt-3 w-60 rounded-[28px] border border-[#eee5da] bg-white/95 p-3 shadow-[0_22px_48px_rgba(15,23,42,0.12)] backdrop-blur-xl"
                    >
                      <div className="rounded-3xl bg-[#fff8f2] p-4">
                        <p className="text-sm font-bold text-[#1f2937]">{user?.name || 'User'}</p>
                        <p className="mt-1 text-xs text-[#8a94a2]">{user?.email || 'No email available'}</p>
                      </div>
                      <div className="mt-3 space-y-1">
                        <Link to="/profile" className="block rounded-2xl px-4 py-3 text-sm font-semibold text-[#4b5563] transition duration-300 hover:bg-[#fff7f1] hover:text-[#1f2937]">
                          Profile
                        </Link>
                        <Link
                          to={user?.role === 'shelter' ? '/shelter-dashboard' : '/dashboard'}
                          className="block rounded-2xl px-4 py-3 text-sm font-semibold text-[#4b5563] transition duration-300 hover:bg-[#fff7f1] hover:text-[#1f2937]"
                        >
                          Dashboard
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="block w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold text-[#dc2626] transition duration-300 hover:bg-red-50"
                        >
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((value) => !value)}
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#eee5da] bg-white text-[#1f2937] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md lg:hidden"
          aria-label="Toggle navigation"
        >
          <MenuIcon open={isOpen} />
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          className="border-t border-[#eee5da] bg-white/95 backdrop-blur-xl lg:hidden"
          >
            <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6">
              <div className="grid gap-2">
                {navLinks.map((link) => (
                  <NavLink
                    key={typeof link.to === 'string' ? link.to : `${link.to.pathname}${link.to.hash || ''}`}
                    to={link.to}
                    label={link.label}
                    onClick={() => setIsOpen(false)}
                    active={isNavActive(link)}
                  />
                ))}
              </div>

              {isAuth && user ? (
                <div className="rounded-[28px] border border-[#eee5da] bg-[#fffaf6] p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 overflow-hidden rounded-full border border-[#f2dfca] bg-[#ffe7d2]">
                      <SmartImage src={user?.avatar} fallbackSrc={DEFAULT_AVATAR_PLACEHOLDER} alt={user?.name || 'User'} className="h-full w-full object-cover" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#1f2937]">{user?.name || 'User'}</p>
                      <p className="text-xs font-medium capitalize text-[#8a94a2]">{user?.role || 'member'}</p>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-2">
                    <Link to="/profile" className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-[#4b5563] shadow-sm transition duration-300 hover:bg-[#fff7f1]">
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="rounded-2xl bg-white px-4 py-3 text-left text-sm font-semibold text-[#dc2626] shadow-sm transition duration-300 hover:bg-red-50"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
