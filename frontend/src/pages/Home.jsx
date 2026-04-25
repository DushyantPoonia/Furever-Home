import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Card from '../components/Card'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import PetCard from '../components/PetCard'
import SkeletonCard from '../components/SkeletonCard'
import { useAuth } from '../context/AuthContext'
import { petService } from '../services/api'

const HERO_IMAGE_SRC = '/hero-pets.png'
const HERO_IMAGE_FALLBACK = 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=1200&q=80'

function PetsIcon() {
  return (
    <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12.75 11.25 15 15 9.75M7.5 4.5h9a2.25 2.25 0 0 1 2.25 2.25v10.5A2.25 2.25 0 0 1 16.5 19.5h-9a2.25 2.25 0 0 1-2.25-2.25V6.75A2.25 2.25 0 0 1 7.5 4.5Z" />
    </svg>
  )
}

function MatchIcon() {
  return (
    <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-3-3v6m9 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  )
}

function DashboardIcon() {
  return (
    <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.75 3.75h6.5v6.5h-6.5v-6.5Zm10 0h6.5v10h-6.5v-10Zm-10 10h6.5v6.5h-6.5v-6.5Zm10 3.5h6.5v3h-6.5v-3Z" />
    </svg>
  )
}

function PawGlyph({ className = 'h-10 w-10' }) {
  return (
    <svg className={`${className} -rotate-[14deg]`} viewBox="0 0 64 64" fill="currentColor">
      <ellipse cx="20" cy="18" rx="6.4" ry="8.1" transform="rotate(-24 20 18)"></ellipse>
      <ellipse cx="34" cy="12" rx="6.3" ry="8.7" transform="rotate(-6 34 12)"></ellipse>
      <ellipse cx="47" cy="19" rx="6.2" ry="8" transform="rotate(24 47 19)"></ellipse>
      <ellipse cx="15" cy="33" rx="6.2" ry="7.8" transform="rotate(-18 15 33)"></ellipse>
      <path d="M31.7 29.4c-8.7 0-15.6 7.2-15.6 17.3 0 5.8 3.8 10.4 10.2 10.4 3.5 0 5.2-1.5 5.2-1.5s1.8 1.5 5.6 1.5c6.3 0 10.8-4.6 10.8-10.6 0-10-7.3-17.1-16.2-17.1Z"></path>
    </svg>
  )
}

export default function Home() {
  const location = useLocation()
  const { user } = useAuth()
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [allPets, setAllPets] = useState([])
  const [heroImageSrc, setHeroImageSrc] = useState(HERO_IMAGE_SRC)
  const [heroImageFailed, setHeroImageFailed] = useState(false)

  useEffect(() => {
    let isMounted = true

    const fetchPets = async () => {
      setIsLoading(true)

      try {
        const response = await petService.getPets({ limit: 12, sort: '-createdAt' })
        if (isMounted) {
          setAllPets(response.data?.data?.pets || response.data?.pets || [])
        }
      } catch (error) {
        console.error('Error fetching featured pets:', error)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    fetchPets()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (location.hash !== '#features') return

    const timer = window.setTimeout(() => {
      document.getElementById('features')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)

    return () => window.clearTimeout(timer)
  }, [location.hash])

  const filteredPets = allPets
    .filter((pet) => {
      if (selectedCategory !== 'All' && selectedCategory !== 'Birds') {
        const isDog = pet.type === 'dog'
        const isCat = pet.type === 'cat'
        if (selectedCategory === 'Dogs' && !isDog) return false
        if (selectedCategory === 'Cats' && !isCat) return false
      }

      if (selectedCategory === 'Birds') return false

      if (
        searchQuery &&
        !pet.name?.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !pet.breed?.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false
      }

      return true
    })
    .slice(0, 4)

  const dashboardPath = user?.role === 'shelter' ? '/shelter-dashboard' : '/dashboard'
  const primaryHeroCta = user
    ? {
        to: dashboardPath,
        label: user.role === 'shelter' ? 'Open Shelter Dashboard' : 'Go to Dashboard',
      }
    : {
        to: '/register',
        label: 'Get Started',
      }

  const secondaryHeroCta = !user
    ? { to: '/browse-pets', label: 'Browse Pets' }
    : user.role === 'shelter'
      ? { to: '/add-pet', label: 'Add a Pet' }
      : { to: '/browse-pets', label: 'Browse Pets' }

  const showFeaturedPets = Boolean(user && user.role === 'adopter')

  return (
    <div className="w-full space-y-20 pb-16">
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="pattern-hearts relative overflow-hidden rounded-[2.7rem] border border-white/70 bg-[linear-gradient(135deg,rgba(240,252,244,0.95)_0%,rgba(255,248,241,0.96)_45%,rgba(236,249,244,0.92)_100%)] p-8 shadow-[0_24px_60px_rgba(0,0,0,0.06)] sm:p-12 md:p-16"
      >
        <div className="pointer-events-none absolute inset-0 pattern-paws opacity-40"></div>
        <div className="pointer-events-none absolute -right-20 -top-20 h-[360px] w-[360px] rounded-full bg-orange-200 opacity-35 blur-[100px]"></div>
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-[300px] w-[300px] rounded-full bg-emerald-200 opacity-35 blur-[90px]"></div>
        <div className="pointer-events-none absolute left-[7%] top-14 hidden text-[#ebb989]/40 md:block">
          <PawGlyph className="h-9 w-9 paw-drift" />
        </div>
        <div className="pointer-events-none absolute right-[15%] top-24 hidden text-3xl font-black text-[#f3a8a8]/35 md:block paw-drift">+</div>
        <div className="pointer-events-none absolute bottom-14 right-[9%] hidden text-[#c4dfc7]/50 md:block">
          <PawGlyph className="h-10 w-10 paw-drift paw-drift-delay" />
        </div>

        <div className="relative grid items-center gap-12 md:grid-cols-[minmax(0,1fr)_minmax(360px,0.95fr)]">
          <div className="order-2 space-y-8 text-center md:order-1 md:text-left">
            <div className="inline-flex rounded-full border border-white/70 bg-white/75 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.24em] text-[#ff8a1c] shadow-sm">
              Soft matches for loving homes
            </div>
            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tighter text-gray-900 sm:text-5xl lg:text-7xl">
              Changing Lives <br className="hidden md:block" />
              <span className="text-orange-500">One Pet</span> at a Time
            </h1>
            <p className="mx-auto max-w-xl text-lg font-medium leading-relaxed text-gray-600 md:mx-0 md:text-xl">
              Every adoption brings hope, love, and a forever home together. Join thousands of happy families.
            </p>
            <div className="flex flex-col gap-4 pt-4 sm:flex-row sm:justify-center md:justify-start">
              <Link to={primaryHeroCta.to}>
                <Button className="w-full px-10 py-5 text-lg sm:w-auto">{primaryHeroCta.label}</Button>
              </Link>
              <Link to={secondaryHeroCta.to}>
                <Button variant="outline" className="w-full px-10 py-5 text-lg sm:w-auto">{secondaryHeroCta.label}</Button>
              </Link>
            </div>
          </div>

          <div className="order-1 flex justify-center md:order-2 md:justify-end">
            <div className="relative w-full max-w-[580px]">
              <div className="pointer-events-none absolute inset-8 rounded-[2rem] bg-orange-300/20 blur-3xl"></div>
              <div className="absolute -left-2 top-8 hidden rounded-full bg-white/85 px-4 py-2 text-xs font-bold text-[#6b7280] shadow-[0_10px_24px_rgba(15,23,42,0.08)] lg:block">
                Gentle companions
              </div>
              <div className="absolute -right-2 bottom-8 hidden rounded-full bg-[#fff1e1]/90 px-4 py-2 text-xs font-bold text-[#ff8a1c] shadow-[0_10px_24px_rgba(249,115,22,0.12)] lg:block">
                Trusted shelters
              </div>
              <div className="relative min-h-[280px] overflow-hidden rounded-[2.6rem] sm:min-h-[360px] lg:min-h-[460px]">
                {!heroImageFailed ? (
                  <>
                    <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0)_35%,rgba(255,255,255,0.22)_72%,rgba(255,248,241,0.8)_100%)]"></div>
                    <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#f9fcf9] via-[#f9fcf9]/40 to-transparent sm:w-32"></div>
                    <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#fff8f1] via-[#fff8f1]/35 to-transparent sm:w-32"></div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-[#f7fbf8] via-[#f7fbf8]/38 to-transparent"></div>
                    <img
                      src={heroImageSrc}
                      alt="Happy dog and cat waiting for adoption"
                      loading="eager"
                      onError={() => {
                        if (heroImageSrc !== HERO_IMAGE_FALLBACK) {
                          setHeroImageSrc(HERO_IMAGE_FALLBACK)
                          return
                        }
                        setHeroImageFailed(true)
                      }}
                      className="h-full w-full min-h-[280px] object-cover object-center sm:min-h-[360px] lg:min-h-[460px]"
                      style={{
                        WebkitMaskImage: 'radial-gradient(circle at center, rgba(0,0,0,1) 62%, rgba(0,0,0,0.72) 80%, transparent 100%)',
                        maskImage: 'radial-gradient(circle at center, rgba(0,0,0,1) 62%, rgba(0,0,0,0.72) 80%, transparent 100%)',
                      }}
                    />
                  </>
                ) : (
                  <div className="flex h-full min-h-[280px] items-center justify-center rounded-[2.6rem] bg-gradient-to-br from-orange-100 via-white to-emerald-100 p-8 text-center sm:min-h-[360px] lg:min-h-[460px]">
                    <div>
                      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#ff8a1c] shadow-md">
                        <PawGlyph className="h-8 w-8" />
                      </div>
                      <p className="text-lg font-semibold text-gray-900">Hero image unavailable</p>
                      <p className="mt-2 text-sm text-gray-600">Adopt a loving companion and change two lives at once.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {showFeaturedPets && (
        <>
          <div className="py-2">
            <div className="group relative z-20 mx-auto mb-12 max-w-2xl">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-6">
                <svg className="h-6 w-6 text-gray-400 transition-colors group-focus-within:text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0 1 14 0z"></path>
                </svg>
              </div>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full rounded-full border-2 border-gray-100 bg-white p-5 pl-16 text-lg text-gray-900 shadow-sm outline-none transition-all duration-300 focus:border-orange-200 focus:ring-0 focus:shadow-[0_8px_30px_rgb(249,115,22,0.1)]"
                placeholder="Search by breed or name..."
              />
            </div>

            <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
              {['All', 'Dogs', 'Cats', 'Birds'].map((category) => (
                <motion.button
                  key={category}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCategory(category)}
                  className={`flex items-center gap-2 rounded-full border-2 px-6 py-3.5 text-sm font-bold shadow-sm transition-all duration-300 sm:px-8 sm:text-base ${
                    selectedCategory === category
                      ? 'border-orange-500 bg-orange-500 text-white hover:bg-orange-600'
                      : 'border-gray-100 bg-white text-gray-600 hover:border-orange-200 hover:text-orange-600'
                  }`}
                >
                  <span className="text-xl">{category === 'Dogs' ? 'Dog' : category === 'Cats' ? 'Cat' : category === 'Birds' ? 'Bird' : 'Pets'}</span>
                  {category}
                </motion.button>
              ))}
            </div>
          </div>

          <div className="pt-4">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <h2 className="mb-2 text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">Featured Pets</h2>
                <p className="font-medium text-gray-500">Find your new best friend from our top picks.</p>
              </div>
              <Link to="/browse-pets" className="group hidden items-center gap-2 font-bold text-gray-900 transition-colors hover:text-orange-500 md:flex">
                See all pets
                <span className="transform transition-transform group-hover:translate-x-1">-&gt;</span>
              </Link>
            </div>

            <div className="grid min-h-[400px] grid-cols-1 gap-6 px-1 py-4 sm:grid-cols-2 lg:grid-cols-4">
              <AnimatePresence mode="wait">
                {isLoading ? (
                  [1, 2, 3, 4].map((n) => (
                    <motion.div key={`skeleton-${n}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <SkeletonCard />
                    </motion.div>
                  ))
                ) : filteredPets.length > 0 ? (
                  filteredPets.map((pet, index) => <PetCard key={pet._id || pet.id} pet={pet} index={index} />)
                ) : (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="col-span-full">
                    <EmptyState />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-8 text-center md:hidden">
              <Link to="/browse-pets">
                <Button variant="outline" className="w-full">View All Pets</Button>
              </Link>
            </div>
          </div>
        </>
      )}

      <div id="features" className="grid grid-cols-1 gap-8 scroll-mt-28 md:grid-cols-3">
        <Card className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white/90 p-8 text-center shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl backdrop-blur-sm">
          <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-[#FFE5CF] opacity-10"></div>
          <div className="pointer-events-none pattern-paws absolute inset-0 opacity-20"></div>
          <div className="relative z-10 mb-6 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 text-[#ff8a1c] transition-transform group-hover:scale-110 group-hover:text-amber-500">
            <PetsIcon />
          </div>
          <h3 className="relative z-10 mb-3 text-xl font-bold text-gray-900">Find Your Pet</h3>
          <p className="relative z-10 mb-6 flex-grow leading-relaxed text-gray-500">Browse hundreds of pets available for adoption, each with their own unique personality.</p>
          <div className="relative z-10 mt-auto w-full">
            <Link to={user?.role === 'shelter' ? '/shelter-dashboard/my-pets' : '/browse-pets'} className="block w-full">
              <Button size="sm" variant="primary" className="w-full">{user?.role === 'shelter' ? 'View My Pets' : 'Browse Pets'}</Button>
            </Link>
          </div>
        </Card>

        <Card className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white/90 p-8 text-center shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl backdrop-blur-sm">
          <div className="pointer-events-none absolute -left-5 top-5 h-16 w-16 rounded-full bg-[#DDF3E4] opacity-10"></div>
          <div className="pointer-events-none pattern-hearts absolute inset-0 opacity-20"></div>
          <div className="relative z-10 mb-6 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 text-[#4b5563] transition-transform group-hover:scale-110 group-hover:text-blue-500">
            <MatchIcon />
          </div>
          <h3 className="relative z-10 mb-3 text-xl font-bold text-gray-900">Easy Adoption</h3>
          <p className="relative z-10 mb-6 flex-grow leading-relaxed text-gray-500">Simple adoption process with professional guidance every step of the way.</p>
          <div className="relative z-10 mt-auto w-full">
            <Link to={user?.role === 'shelter' ? '/shelter-dashboard/requests' : user ? '/personality-match' : '/login'} className="block w-full">
              <Button size="sm" variant="primary" className="w-full">{user?.role === 'shelter' ? 'View Requests' : user ? 'Find My Match' : 'How It Works'}</Button>
            </Link>
          </div>
        </Card>

        {!user ? (
          <Card className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white/90 p-8 text-center shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl backdrop-blur-sm">
            <div className="pointer-events-none absolute right-4 top-4 text-4xl text-[#F3A8A8] opacity-10">+</div>
            <div className="pointer-events-none pattern-paws absolute inset-0 opacity-20"></div>
            <div className="relative z-10 mb-6 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 text-[#6b7280] transition-transform group-hover:scale-110 group-hover:text-purple-500">
              <DashboardIcon />
            </div>
            <h3 className="relative z-10 mb-3 text-xl font-bold text-gray-900">Quick Signup</h3>
            <p className="relative z-10 mb-6 flex-grow leading-relaxed text-gray-500">Create an account in minutes to start your pet adoption journey today.</p>
            <div className="relative z-10 mt-auto w-full">
              <Link to="/register" className="block w-full">
                <Button size="sm" variant="primary" className="w-full">Create Account</Button>
              </Link>
            </div>
          </Card>
        ) : (
          <Card className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white/90 p-8 text-center shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl backdrop-blur-sm">
            <div className="pointer-events-none absolute -left-6 bottom-0 h-20 w-20 rounded-[999px] bg-[#E3F4E6] opacity-10"></div>
            <div className="pointer-events-none pattern-hearts absolute inset-0 opacity-20"></div>
            <div className="relative z-10 mb-6 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 text-[#6b7280] transition-transform group-hover:scale-110 group-hover:text-purple-500">
              <DashboardIcon />
            </div>
            <h3 className="relative z-10 mb-3 text-xl font-bold text-gray-900">{user.role === 'shelter' ? 'Manage Shelter' : 'Your Dashboard'}</h3>
            <p className="relative z-10 mb-6 flex-grow leading-relaxed text-gray-500">
              {user.role === 'shelter'
                ? 'Review requests, manage pets, and keep your shelter listings up to date.'
                : 'Track adoption requests, manage favorites, and continue your adoption journey.'}
            </p>
            <div className="relative z-10 mt-auto w-full">
              <Link to={dashboardPath} className="block w-full">
                <Button size="sm" variant="primary" className="w-full">{user.role === 'shelter' ? 'Open Shelter Dashboard' : 'Open Dashboard'}</Button>
              </Link>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
