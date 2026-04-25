import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function PawIcon() {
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

function SocialIcon({ label, children }) {
  return (
    <a
      href="#"
      aria-label={label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#eadfd3] bg-white/90 text-[#6b7280] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[#f3c69a] hover:text-[#ff7f18] hover:shadow-[0_12px_26px_rgba(15,23,42,0.08)]"
    >
      {children}
    </a>
  )
}

function FooterLink({ to, children }) {
  return (
    <Link to={to} className="text-sm font-medium text-[#6b7280] transition duration-300 hover:text-[#1f2937]">
      {children}
    </Link>
  )
}

export default function Footer() {
  const currentYear = new Date().getFullYear()
  const { isAuth, user } = useAuth()

  const quickLinks = !isAuth
    ? [
        { to: '/', label: 'Home' },
        { to: '/login', label: 'Login' },
        { to: '/register', label: 'Sign Up' },
      ]
    : user?.role === 'shelter'
      ? [
          { to: '/', label: 'Home' },
          { to: '/shelter-dashboard', label: 'Dashboard' },
          { to: '/add-pet', label: 'Add Pet' },
          { to: '/profile', label: 'Profile' },
        ]
      : [
          { to: '/', label: 'Home' },
          { to: '/browse-pets', label: 'Browse Pets' },
          { to: '/stories', label: 'Stories' },
          { to: '/profile', label: 'Profile' },
        ]

  return (
    <footer className="mt-16 border-t border-white/60 bg-[linear-gradient(180deg,rgba(255,255,255,0.75)_0%,rgba(255,248,241,0.9)_100%)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="pattern-hearts rounded-[32px] border border-[#eee5da] bg-white/90 p-6 shadow-[0_18px_42px_rgba(15,23,42,0.06)] md:p-8">
          <div className="grid gap-8 md:grid-cols-[1.2fr_0.9fr_0.9fr]">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center text-[#ff8a1c] drop-shadow-[0_12px_20px_rgba(249,115,22,0.28)]">
                  <PawIcon />
                </div>
                <div>
                  <p className="text-lg font-extrabold tracking-tight text-[#1f2937]">Furever Home</p>
                  <p className="text-sm text-[#8a94a2]">Thoughtful pet adoption for loving homes.</p>
                </div>
              </div>
              <p className="mt-4 max-w-md text-sm leading-7 text-[#6b7280]">
                Sweet little stories, safe adoptions, and happy homes for every pet.
              </p>
            </div>

            <div>
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-[#ff8a1c]">Quick Links</p>
              <div className="mt-4 grid gap-3">
                {quickLinks.map((link) => (
                  <FooterLink key={link.to} to={link.to}>
                    {link.label}
                  </FooterLink>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-[#ff8a1c]">Contact</p>
              <div className="mt-4 space-y-3 text-sm text-[#6b7280]">
                <p>support@fureverhome.app</p>
                <div className="flex items-center gap-3">
                  <SocialIcon label="Instagram">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <rect x="3.5" y="3.5" width="17" height="17" rx="5" strokeWidth="1.8"></rect>
                      <circle cx="12" cy="12" r="4" strokeWidth="1.8"></circle>
                      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"></circle>
                    </svg>
                  </SocialIcon>
                  <SocialIcon label="Facebook">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.87.24-1.47 1.5-1.47H16.4V5.02c-.25-.03-1.1-.1-2.08-.1-2.06 0-3.47 1.26-3.47 3.57V11H8.5v3h2.35v7h2.65Z"></path>
                    </svg>
                  </SocialIcon>
                  <SocialIcon label="X">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.9 3H21l-4.59 5.24L21.8 21h-4.23l-3.31-4.97L9.9 21H7.8l4.9-5.6L2.2 3h4.34l2.99 4.56L13.6 3h2.09l-4.08 4.67 2.74 4.15L18.9 3Z"></path>
                    </svg>
                  </SocialIcon>
                </div>
                <p>Available for shelters and adopters every day.</p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-[#f1e8dc] pt-6 text-sm text-[#8a94a2] md:flex-row md:items-center md:justify-between">
            <p>&copy; {currentYear} Furever Home. All rights reserved.</p>
            <p>{isAuth ? `Signed in as ${user?.role || 'member'}.` : 'Designed for smooth, trusted adoptions.'}</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
