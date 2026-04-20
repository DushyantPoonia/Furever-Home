import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Card from '../components/Card'
import Button from '../components/Button'
import PetCard from '../components/PetCard'
import SkeletonCard from '../components/SkeletonCard'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'
import { petService } from '../services/api'

const HERO_IMAGE_SRC = '/hero-pets.png'
const HERO_IMAGE_FALLBACK = 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=1200&q=80'

export default function Home() {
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

  const filteredPets = allPets.filter((pet) => {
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
  }).slice(0, 4)

  const dashboardPath = user?.role === 'shelter' ? '/shelter-dashboard' : '/dashboard'
  const primaryHeroCta = user
    ? {
        to: dashboardPath,
        label: user.role === 'shelter' ? 'Open Shelter Dashboard' : 'Go to Dashboard',
      }
    : {
        to: '/browse-pets',
        label: 'Get Started',
      }

  return (
    <div className="space-y-20 pb-16 w-full">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-[2.5rem] p-8 sm:p-12 md:p-16 shadow-[0_20px_50px_rgb(0,0,0,0.05)] relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-[400px] h-[400px] bg-orange-200 rounded-full mix-blend-multiply filter blur-[100px] opacity-40"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-[400px] h-[400px] bg-emerald-300 rounded-full mix-blend-multiply filter blur-[100px] opacity-40"></div>

        <div className="relative flex flex-col md:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 w-full space-y-8 order-2 md:order-1 text-center md:text-left z-10">
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-gray-900 leading-[1.1] tracking-tighter">
              Changing Lives <br className="hidden md:block" />
              <span className="text-orange-500">One Pet</span> at a Time
            </h1>
            <p className="text-lg md:text-xl text-gray-600 font-medium leading-relaxed max-w-xl mx-auto md:mx-0">
              Every adoption brings hope, love, and a forever home together. Join thousands of happy families.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Link to={primaryHeroCta.to}>
                <Button className="w-full sm:w-auto px-10 py-5 text-lg">
                  {primaryHeroCta.label}
                </Button>
              </Link>
              {user && (
                <Link to="/browse-pets">
                  <Button variant="outline" className="w-full sm:w-auto px-10 py-5 text-lg">
                    Browse Pets
                  </Button>
                </Link>
              )}
            </div>
          </div>

          <div className="flex-1 w-full order-1 md:order-2 flex justify-center md:justify-end">
            <div className="relative z-10 w-full max-w-[560px]">
              <div className="absolute inset-6 rounded-[2rem] bg-orange-300/30 blur-3xl"></div>
              <div className="relative min-h-[280px] sm:min-h-[340px] lg:min-h-[420px] rounded-[2.25rem] border border-white/60 bg-gradient-to-br from-white/85 via-white/60 to-emerald-50/70 backdrop-blur-sm shadow-[0_30px_80px_rgba(15,23,42,0.12)] overflow-hidden">
                {!heroImageFailed ? (
                  <>
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.8),_transparent_55%)] z-10"></div>
                    <div className="absolute inset-y-0 left-0 w-24 sm:w-32 bg-gradient-to-r from-[#EAF7EE] via-[#EAF7EE]/70 to-transparent z-10"></div>
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#F3FBF5] via-[#F3FBF5]/55 to-transparent z-10"></div>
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
                      className="h-full w-full min-h-[280px] sm:min-h-[340px] lg:min-h-[420px] object-cover object-center rounded-[2.25rem] shadow-[0_24px_50px_rgba(15,23,42,0.12)] scale-[1.02] blur-[0.2px]"
                      style={{
                        WebkitMaskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.94) 12%, rgba(0,0,0,1) 72%, transparent 100%)',
                        maskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.94) 12%, rgba(0,0,0,1) 72%, transparent 100%)',
                      }}
                    />
                  </>
                ) : (
                  <div className="flex h-full min-h-[280px] sm:min-h-[340px] lg:min-h-[420px] items-center justify-center bg-gradient-to-br from-orange-100 via-white to-emerald-100 p-8 text-center">
                    <div>
                      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-md">
                        Pet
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
      </motion.div>

      <div className="py-2">
        <div className="max-w-2xl mx-auto mb-12 relative group z-20">
          <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
            <svg className="w-6 h-6 text-gray-400 group-focus-within:text-orange-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
          </div>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full p-5 pl-16 text-lg text-gray-900 bg-white rounded-full border-2 border-gray-100 focus:ring-0 focus:border-orange-200 shadow-sm outline-none transition-all duration-300 focus:shadow-[0_8px_30px_rgb(249,115,22,0.1)]"
            placeholder="Search by breed or name..."
          />
        </div>

        <div className="flex justify-center gap-3 sm:gap-4 flex-wrap">
          {['All', 'Dogs', 'Cats', 'Birds'].map((category) => (
            <motion.button
              key={category}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedCategory(category)}
              className={`flex items-center gap-2 px-6 sm:px-8 py-3.5 rounded-full font-bold transition-all duration-300 shadow-sm text-sm sm:text-base border-2 ${
                selectedCategory === category
                  ? 'bg-orange-500 text-white border-orange-500 hover:bg-orange-600'
                  : 'bg-white text-gray-600 border-gray-100 hover:border-orange-200 hover:text-orange-600'
              }`}
            >
              <span className="text-xl">
                {category === 'Dogs' ? 'Dog' : category === 'Cats' ? 'Cat' : category === 'Birds' ? 'Bird' : 'Pets'}
              </span>
              {category}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="pt-4">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-2">Featured Pets</h2>
            <p className="text-gray-500 font-medium">Find your new best friend from our top picks.</p>
          </div>
          <Link to="/browse-pets" className="hidden md:flex text-gray-900 font-bold hover:text-orange-500 items-center gap-2 transition-colors group">
            See all pets
            <span className="transform group-hover:translate-x-1 transition-transform">→</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-1 py-4 min-h-[400px]">
          <AnimatePresence mode="wait">
            {isLoading ? (
              [1, 2, 3, 4].map((n) => (
                <motion.div key={`skeleton-${n}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <SkeletonCard />
                </motion.div>
              ))
            ) : filteredPets.length > 0 ? (
              filteredPets.map((pet, index) => (
                <PetCard key={pet._id || pet.id} pet={pet} index={index} />
              ))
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="hover:-translate-y-2 transition-all duration-300 border border-gray-100 shadow-sm hover:shadow-xl bg-white/90 rounded-3xl p-8 text-center group cursor-pointer flex flex-col h-full backdrop-blur-sm relative overflow-hidden">
          <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-[#FFE5CF] opacity-10"></div>
          <div className="w-16 h-16 mx-auto bg-gray-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 group-hover:text-amber-500 transition-transform">
            Pets
          </div>
          <h3 className="text-xl font-bold mb-3 text-gray-900">Find Your Pet</h3>
          <p className="text-gray-500 mb-6 leading-relaxed flex-grow">Browse hundreds of pets available for adoption, each with their own unique personality.</p>
          <div className="w-full mt-auto">
            <Link to="/browse-pets" className="block w-full"><Button size="sm" variant="primary" className="w-full">Browse Pets</Button></Link>
          </div>
        </Card>

        <Card className="hover:-translate-y-2 transition-all duration-300 border border-gray-100 shadow-sm hover:shadow-xl bg-white/90 rounded-3xl p-8 text-center group cursor-pointer flex flex-col h-full backdrop-blur-sm relative overflow-hidden">
          <div className="absolute -left-5 top-5 h-16 w-16 rounded-full bg-[#DDF3E4] opacity-10"></div>
          <div className="w-16 h-16 mx-auto bg-gray-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 group-hover:text-blue-500 transition-transform">
            Match
          </div>
          <h3 className="text-xl font-bold mb-3 text-gray-900">Easy Adoption</h3>
          <p className="text-gray-500 mb-6 leading-relaxed flex-grow">Simple adoption process with professional guidance every step of the way.</p>
          <div className="w-full mt-auto">
            <Link to={user ? '/personality-match' : '/login'} className="block w-full"><Button size="sm" variant="primary" className="w-full">{user ? 'Find My Match' : 'How It Works'}</Button></Link>
          </div>
        </Card>

        {!user ? (
          <Card className="hover:-translate-y-2 transition-all duration-300 border border-gray-100 shadow-sm hover:shadow-xl bg-white/90 rounded-3xl p-8 text-center group cursor-pointer flex flex-col h-full backdrop-blur-sm relative overflow-hidden">
            <div className="absolute right-4 top-4 text-[#F3A8A8] opacity-10 text-4xl">♥</div>
            <div className="w-16 h-16 mx-auto bg-gray-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 group-hover:text-purple-500 transition-transform">
              Signup
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900">Quick Signup</h3>
            <p className="text-gray-500 mb-6 leading-relaxed flex-grow">Create an account in minutes to start your pet adoption journey today.</p>
            <div className="w-full mt-auto">
              <Link to="/register" className="block w-full"><Button size="sm" variant="primary" className="w-full">Create Account</Button></Link>
            </div>
          </Card>
        ) : (
          <Card className="hover:-translate-y-2 transition-all duration-300 border border-gray-100 shadow-sm hover:shadow-xl bg-white/90 rounded-3xl p-8 text-center group cursor-pointer flex flex-col h-full backdrop-blur-sm relative overflow-hidden">
            <div className="absolute -left-6 bottom-0 h-20 w-20 rounded-[999px] bg-[#E3F4E6] opacity-10"></div>
            <div className="w-16 h-16 mx-auto bg-gray-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 group-hover:text-purple-500 transition-transform">
              Dashboard
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900">{user.role === 'shelter' ? 'Manage Shelter' : 'Your Dashboard'}</h3>
            <p className="text-gray-500 mb-6 leading-relaxed flex-grow">
              {user.role === 'shelter'
                ? 'Review requests, manage pets, and keep your shelter listings up to date.'
                : 'Track adoption requests, manage favorites, and continue your adoption journey.'}
            </p>
            <div className="w-full mt-auto">
              <Link to={dashboardPath} className="block w-full"><Button size="sm" variant="primary" className="w-full">{user.role === 'shelter' ? 'Open Shelter Tools' : 'Open Dashboard'}</Button></Link>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
