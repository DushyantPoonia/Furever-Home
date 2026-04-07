import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Button from '../components/Button'
import PetCard from '../components/PetCard'
import { adoptionService, userService } from '../services/api'

export default function Dashboard() {
  const [requests, setRequests] = useState([])
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const [reqRes, favRes] = await Promise.all([
        adoptionService.getUserRequests(),
        userService.getFavorites()
      ])
      
      setRequests(reqRes.data.requests || [])
      setFavorites(favRes.data.favorites || [])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-pulse flex gap-2">
          <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
          <div className="w-3 h-3 bg-orange-500 rounded-full animation-delay-200"></div>
          <div className="w-3 h-3 bg-orange-500 rounded-full animation-delay-400"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-2">Your Dashboard</h1>
        <p className="text-gray-500 font-medium text-lg">Manage your adoption journey and favorite pets.</p>
      </div>

      {/* 1. My Adoption Requests */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-xl">
            📝
          </div>
          <h2 className="text-2xl font-bold text-gray-900">My Adoption Requests</h2>
        </div>

        {requests.length === 0 ? (
          <div className="bg-white border border-gray-100 p-8 rounded-[2rem] text-center shadow-sm">
            <p className="text-gray-500 mb-4 font-medium">You haven't submitted any applications yet.</p>
            <Link to="/">
              <Button>Find a Pet to Adopt</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {requests.map((req) => (
              <motion.div 
                whileHover={{ y: -4 }}
                key={req._id} 
                className="bg-white border border-gray-100 p-6 rounded-[2rem] shadow-sm hover:shadow-lg transition-all duration-300"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    <img 
                      src={req.pet.image || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=150&q=80"} 
                      alt="pet" 
                      className="w-16 h-16 rounded-2xl object-cover bg-gray-100"
                    />
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{req.pet.name}</h3>
                      <p className="text-sm font-medium text-gray-500">{new Date(req.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className={`px-4 py-1.5 rounded-full text-sm font-bold capitalize ${
                    req.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                    req.status === 'approved' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {req.status}
                  </span>
                </div>
                {req.message && (
                  <div className="bg-gray-50 p-4 rounded-2xl text-sm text-gray-600 italic border border-gray-100">
                    "{req.message}"
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Favorites */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center text-xl text-red-500">
            ❤️
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Saved Favorites</h2>
        </div>

        {favorites.length === 0 ? (
          <div className="bg-white border border-gray-100 p-8 rounded-[2rem] text-center shadow-sm">
            <p className="text-gray-500 font-medium mb-4">You haven't saved any pets yet.</p>
            <Link to="/">
              <Button variant="outline">Browse Pets</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {favorites.map((pet, index) => (
              <PetCard key={pet._id || pet.id} pet={pet} index={index} />
            ))}
          </div>
        )}
      </section>

      {/* 3. Recommended Pets Placeholder */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-xl">
            ✨
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Recommended For You</h2>
        </div>
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100 p-8 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Smart Matching Coming Soon!</h3>
            <p className="text-gray-600 font-medium">We're evaluating your preferences to find your perfect companion. Our advanced matchmaking algorithm will feature personalized recommendations right here.</p>
          </div>
          <Button variant="secondary" className="whitespace-nowrap opacity-50 cursor-not-allowed">
            Update Preferences
          </Button>
        </div>
      </section>

    </div>
  )
}
