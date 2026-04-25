import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Navigation from './components/Navigation'
import Footer from './components/Footer'
import PageTransition from './components/PageTransition'
import ProtectedRoute from './components/ProtectedRoute'
import { FavoritesProvider } from './context/FavoritesContext'
import { ToastProvider } from './context/ToastContext'
import { AuthProvider } from './context/AuthContext'
import ChatAssistant from './components/ChatAssistant'
import ErrorBoundary from './components/ErrorBoundary'

import Home from './pages/Home'
import BrowsePets from './pages/BrowsePets'
import PetDetails from './pages/PetDetails'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import ShelterDashboard from './pages/ShelterDashboard'
import AddPet from './pages/AddPet'
import EditPet from './pages/EditPet'
import Profile from './pages/Profile'
import PersonalityMatch from './pages/PersonalityMatch'
import NotFound from './pages/NotFound'
import AdoptionStories from './pages/AdoptionStories'

function AmbientDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="ambient-blob absolute -left-24 top-16 h-56 w-56 bg-[#DDF3E4]"></div>
      <div className="ambient-blob absolute right-[-5rem] top-40 h-72 w-72 bg-[#FFE6CF]"></div>
      <div className="ambient-blob absolute left-1/3 bottom-10 h-48 w-48 bg-[#F7E7D3]"></div>
      <div className="pattern-paws absolute inset-0 opacity-40"></div>
      <div className="pattern-hearts absolute inset-x-0 top-0 h-72 opacity-30"></div>

      <svg className="ambient-icon paw-drift absolute left-8 top-28 h-14 w-14 -rotate-12 text-[#E8A66B]" viewBox="0 0 64 64" fill="currentColor">
        <circle cx="20" cy="18" r="6"></circle>
        <circle cx="40" cy="16" r="6"></circle>
        <circle cx="16" cy="34" r="6"></circle>
        <circle cx="44" cy="34" r="6"></circle>
        <path d="M31 28c-8.5 0-16 6.7-16 14.8C15 49.2 20.5 54 31 54s16-4.8 16-11.2C47 34.7 39.5 28 31 28z"></path>
      </svg>

      <svg className="ambient-icon paw-drift paw-drift-delay absolute right-16 top-24 h-12 w-12 text-[#F5A7A7]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 21s-6.7-4.35-9.33-8.11C.27 9.48 2.02 5 6.12 5c2.04 0 3.39 1.12 4.13 2.32C10.99 6.12 12.34 5 14.38 5c4.1 0 5.85 4.48 3.45 7.89C18.7 16.65 12 21 12 21z"></path>
      </svg>

      <svg className="ambient-icon paw-drift paw-drift-slow absolute right-10 bottom-24 h-20 w-20 text-[#B9D8B8]" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 56V24"></path>
        <path d="M31 28c-10-2-16-10-16-20 10 2 16 10 16 20z" fill="currentColor"></path>
        <path d="M33 34c10-2 16-10 16-20-10 2-16 10-16 20z" fill="currentColor"></path>
        <path d="M31 40c-8 0-14 6-14 14 8 0 14-6 14-14z" fill="currentColor"></path>
      </svg>
    </div>
  )
}

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/browse-pets" element={<PageTransition><BrowsePets /></PageTransition>} />
        <Route path="/personality-match" element={<ProtectedRoute allowedRoles={['adopter']}><PageTransition><PersonalityMatch /></PageTransition></ProtectedRoute>} />
        <Route path="/stories" element={<PageTransition><AdoptionStories /></PageTransition>} />
        <Route path="/pet-details/:id" element={<PageTransition><PetDetails /></PageTransition>} />
        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
        <Route path="/register" element={<PageTransition><Register /></PageTransition>} />
        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['adopter']}><PageTransition><Dashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/dashboard/browse-pets" element={<ProtectedRoute allowedRoles={['adopter']}><PageTransition><Dashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/dashboard/applications" element={<ProtectedRoute allowedRoles={['adopter']}><PageTransition><Dashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/dashboard/saved-pets" element={<ProtectedRoute allowedRoles={['adopter']}><PageTransition><Dashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/dashboard/messages" element={<ProtectedRoute allowedRoles={['adopter']}><PageTransition><Dashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/dashboard/profile" element={<ProtectedRoute allowedRoles={['adopter']}><PageTransition><Dashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/shelter-dashboard" element={<ProtectedRoute allowedRoles={['shelter']}><PageTransition><ShelterDashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/shelter-dashboard/my-pets" element={<ProtectedRoute allowedRoles={['shelter']}><PageTransition><ShelterDashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/shelter-dashboard/requests" element={<ProtectedRoute allowedRoles={['shelter']}><PageTransition><ShelterDashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/shelter-dashboard/messages" element={<ProtectedRoute allowedRoles={['shelter']}><PageTransition><ShelterDashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/shelter-dashboard/profile" element={<ProtectedRoute allowedRoles={['shelter']}><PageTransition><ShelterDashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/add-pet" element={<ProtectedRoute allowedRoles={['shelter']}><PageTransition><AddPet /></PageTransition></ProtectedRoute>} />
        <Route path="/edit-pet/:id" element={<ProtectedRoute allowedRoles={['shelter']}><PageTransition><EditPet /></PageTransition></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute allowedRoles={['adopter', 'shelter']}><PageTransition><Profile /></PageTransition></ProtectedRoute>} />
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  )
}

function AppShell() {
  const location = useLocation()
  const isDashboardRoute = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/shelter-dashboard')

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAFB] font-sans text-gray-800 tracking-tight">
      <Navigation />
      <main className="flex-grow w-full relative px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <AmbientDecor />
        <div className={`${isDashboardRoute ? 'mx-auto w-full max-w-7xl' : 'mx-auto flex w-full max-w-[1400px] flex-col'}`}>
          <ErrorBoundary>
            <AnimatedRoutes />
          </ErrorBoundary>
        </div>
      </main>
      <Footer />
      <ChatAssistant />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <FavoritesProvider>
            <AppShell />
          </FavoritesProvider>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
