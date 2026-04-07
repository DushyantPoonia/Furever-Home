import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Card from '../components/Card'
import Button from '../components/Button'
import PetCard from '../components/PetCard'
import SkeletonCard from '../components/SkeletonCard'
import EmptyState from '../components/EmptyState'

const featuredPets = [
  { id: 1, name: 'Luna', breed: 'Golden Retriever', age: '2 yrs', distance: '2.5 miles', location: 'City Shelter', image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=600&q=80' },
  { id: 2, name: 'Milo', breed: 'British Shorthair', age: '1 yr', distance: '1.2 miles', location: 'Rescue Center', image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80' },
  { id: 3, name: 'Bella', breed: 'French Bulldog', age: '3 mos', distance: '5.0 miles', location: 'Paws & Care', image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=600&q=80' },
  { id: 4, name: 'Leo', breed: 'Orange Tabby', age: '3 yrs', distance: '0.8 miles', location: 'Happy Tails', image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=600&q=80' },
];

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  // Simulate network delay to show skeletons when categories change
  useEffect(() => {
    setIsLoading(true)
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)
    return () => clearTimeout(timer)
  }, [selectedCategory, searchQuery])

  const filteredPets = featuredPets.filter(pet => {
    if (selectedCategory === 'Dogs' && !['Golden Retriever', 'French Bulldog'].includes(pet.breed)) return false;
    if (selectedCategory === 'Cats' && !['British Shorthair', 'Orange Tabby'].includes(pet.breed)) return false;
    if (selectedCategory === 'Birds') return false; 
    if (searchQuery && !pet.name.toLowerCase().includes(searchQuery.toLowerCase()) && !pet.breed.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-20 pb-16 w-full">
      
      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-[2.5rem] p-8 sm:p-12 md:p-16 shadow-[0_20px_50px_rgb(0,0,0,0.05)] relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-[400px] h-[400px] bg-orange-200 rounded-full mix-blend-multiply filter blur-[100px] opacity-40"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-[400px] h-[400px] bg-emerald-300 rounded-full mix-blend-multiply filter blur-[100px] opacity-40"></div>
        
        <div className="relative flex flex-col md:flex-row items-center gap-10 lg:gap-20">
          <div className="flex-1 space-y-8 order-2 md:order-1 text-center md:text-left z-10">
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-gray-900 leading-[1.1] tracking-tighter">
              Changing Lives <br className="hidden md:block" />
              <span className="text-orange-500">One Pet</span> at a Time
            </h1>
            <p className="text-lg md:text-xl text-gray-600 font-medium leading-relaxed max-w-xl mx-auto md:mx-0">
              Every adoption brings hope, love, and a forever home together. Join thousands of happy families.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Link to="/browse-pets">
                <Button className="w-full sm:w-auto px-10 py-5 text-lg">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
          <div className="flex-1 w-full order-1 md:order-2 flex justify-center">
            <img 
              src="/hero-pets.png" 
              alt="Friendly dog and cat" 
              className="w-full max-w-sm lg:max-w-md object-contain z-10 drop-shadow-2xl"
            />
          </div>
        </div>
      </motion.div>

      {/* Search and Category Section */}
      <div className="py-2">
        <div className="max-w-2xl mx-auto mb-12 relative group z-20">
          <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
            <svg className="w-6 h-6 text-gray-400 group-focus-within:text-orange-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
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
          {['All', 'Dogs', 'Cats', 'Birds'].map(category => (
            <motion.button
              key={category}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedCategory(category)}
              className={`flex items-center gap-2 px-6 sm:px-8 py-3.5 rounded-full font-bold transition-all duration-300 shadow-sm text-sm sm:text-base border-2
                ${selectedCategory === category 
                  ? 'bg-orange-500 text-white border-orange-500 hover:bg-orange-600' 
                  : 'bg-white text-gray-600 border-gray-100 hover:border-orange-200 hover:text-orange-600'
                }`}
            >
              <span className="text-xl">
                {category === 'Dogs' ? '🐕' : category === 'Cats' ? '🐈' : category === 'Birds' ? '🦜' : '🐾'}
              </span>
              {category}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Featured Pets Section */}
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
        
        {/* Grids use sm:grid-cols-2 lg:grid-cols-4 for fully responsive columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-1 py-4 min-h-[400px]">
          <AnimatePresence mode="wait">
            {isLoading ? (
              [1, 2, 3, 4].map(n => (
                <motion.div key={`skeleton-${n}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <SkeletonCard />
                </motion.div>
              ))
            ) : filteredPets.length > 0 ? (
              filteredPets.map((pet, index) => (
                <PetCard key={pet.id} pet={pet} index={index} />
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

      {/* Steps/Features Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="hover:-translate-y-2 transition-all duration-300 border border-gray-100 shadow-sm hover:shadow-xl bg-white rounded-3xl p-8 text-center group cursor-pointer flex flex-col h-full">
          <div className="w-16 h-16 mx-auto bg-gray-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 group-hover:text-amber-500 transition-transform">🐕</div>
          <h3 className="text-xl font-bold mb-3 text-gray-900">Find Your Pet</h3>
          <p className="text-gray-500 mb-6 leading-relaxed flex-grow">Browse hundreds of pets available for adoption, each with their own unique personality.</p>
          <div className="w-full mt-auto">
            <Link to="/browse-pets" className="block w-full"><Button size="sm" variant="primary" className="w-full">Browse Pets</Button></Link>
          </div>
        </Card>
        
        <Card className="hover:-translate-y-2 transition-all duration-300 border border-gray-100 shadow-sm hover:shadow-xl bg-white rounded-3xl p-8 text-center group cursor-pointer flex flex-col h-full">
          <div className="w-16 h-16 mx-auto bg-gray-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 group-hover:text-blue-500 transition-transform">🤝</div>
          <h3 className="text-xl font-bold mb-3 text-gray-900">Easy Adoption</h3>
          <p className="text-gray-500 mb-6 leading-relaxed flex-grow">Simple adoption process with professional guidance every step of the way.</p>
          <div className="w-full mt-auto">
            <Link to="/login" className="block w-full"><Button size="sm" variant="primary" className="w-full">How It Works</Button></Link>
          </div>
        </Card>
        
        <Card className="hover:-translate-y-2 transition-all duration-300 border border-gray-100 shadow-sm hover:shadow-xl bg-white rounded-3xl p-8 text-center group cursor-pointer flex flex-col h-full">
          <div className="w-16 h-16 mx-auto bg-gray-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 group-hover:text-purple-500 transition-transform">🏡</div>
          <h3 className="text-xl font-bold mb-3 text-gray-900">Quick Signup</h3>
          <p className="text-gray-500 mb-6 leading-relaxed flex-grow">Create an account in minutes to start your pet adoption journey today.</p>
          <div className="w-full mt-auto">
            <Link to="/register" className="block w-full"><Button size="sm" variant="primary" className="w-full">Create Account</Button></Link>
          </div>
        </Card>
      </div>

    </div>
  )
}
