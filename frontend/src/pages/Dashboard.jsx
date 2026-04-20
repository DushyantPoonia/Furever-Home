import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Button from '../components/Button'
import PetCard from '../components/PetCard'
import { adoptionService } from '../services/api'
import { useFavorites } from '../context/FavoritesContext'

export default function Dashboard() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const { favoritePets, toggleFavorite } = useFavorites()

  useEffect(() => {
    fetchDashboardData(true)
    
    // Poll for real-time status updates every 10 seconds
    const interval = setInterval(() => {
      fetchDashboardData(false)
    }, 10000)
    
    return () => clearInterval(interval)
  }, [])

    const fetchDashboardData = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true)
      const reqRes = await adoptionService.getUserRequests()
      
      setRequests(reqRes.data?.requests || reqRes.data?.data || [])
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
          <div className="space-y-6">
            {requests.map((req) => (
              <motion.div 
                layout
                whileHover={{ y: -2 }}
                key={req._id} 
                className="bg-white border border-gray-100 p-6 rounded-[2rem] shadow-sm hover:shadow-md transition-all duration-300"
              >
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div className="flex items-center gap-4 min-w-[200px]">
                    <img 
                      src={req.pet?.image || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=150&q=80"} 
                      alt="pet" 
                      className="w-20 h-20 rounded-2xl object-cover bg-gray-100"
                    />
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{req.pet?.name || 'Unknown Pet'}</h3>
                      <p className="text-sm font-medium text-gray-500">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Timeline */}
                  <div className="flex-1 flex items-center pt-2 md:pt-0 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
                    <div className="flex items-center w-full min-w-[300px]">
                      {/* Step 1: Submitted */}
                      <div className="flex flex-col items-center relative">
                        <motion.div 
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold shadow-sm z-10"
                        >
                          ✓
                        </motion.div>
                        <span className="text-xs font-bold text-gray-600 mt-2 absolute top-8 w-24 text-center">Submitted</span>
                      </div>

                      {/* Line 1 */}
                      <div className={`flex-1 h-1 mx-2 rounded-full ${req.status !== 'pending' ? 'bg-blue-500' : 'bg-gray-100'}`}></div>

                      {/* Step 2: Under Review (Pending) */}
                      <div className="flex flex-col items-center relative">
                        <motion.div 
                          layout
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold shadow-sm z-10 ${
                            req.status === 'pending' ? 'bg-amber-400 text-white animate-pulse' : 
                            req.status !== 'pending' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-400'
                          }`}
                        >
                          {req.status === 'pending' ? '⏳' : '✓'}
                        </motion.div>
                        <span className={`text-xs font-bold mt-2 absolute top-8 w-24 text-center ${req.status === 'pending' ? 'text-amber-600' : 'text-gray-600'}`}>
                          {req.status === 'pending' ? 'Reviewing' : 'Reviewed'}
                        </span>
                      </div>

                      {/* Line 2 */}
                      <div className={`flex-1 h-1 mx-2 rounded-full ${
                        req.status === 'approved' ? 'bg-green-500' : 
                        req.status === 'rejected' ? 'bg-red-500' : 'bg-gray-100'
                      }`}></div>

                      {/* Step 3: Decision */}
                      <div className="flex flex-col items-center relative">
                        <motion.div 
                          layout
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold shadow-sm z-10 ${
                            req.status === 'approved' ? 'bg-green-500 text-white' : 
                            req.status === 'rejected' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-400'
                          }`}
                        >
                          {req.status === 'approved' ? '🎉' : req.status === 'rejected' ? '✕' : '?'}
                        </motion.div>
                        <span className={`text-xs font-bold mt-2 absolute top-8 w-24 text-center ${
                          req.status === 'approved' ? 'text-green-600' : 
                          req.status === 'rejected' ? 'text-red-600' : 'text-gray-400'
                        }`}>
                          {req.status === 'approved' ? 'Approved' : req.status === 'rejected' ? 'Declined' : 'Decision'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 md:mt-0 md:ml-4 flex justify-end">
                    <motion.span 
                      layout
                      className={`px-4 py-1.5 rounded-full text-sm font-bold capitalize whitespace-nowrap shadow-sm ${
                        req.status === 'pending' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                        req.status === 'approved' ? 'bg-green-100 text-green-700 border border-green-200' :
                        'bg-red-100 text-red-700 border border-red-200'
                      }`}
                    >
                      {req.status}
                    </motion.span>
                  </div>
                </div>
                {req.message && (
                  <div className="mt-8 bg-gray-50 p-4 rounded-2xl text-sm text-gray-600 italic border border-gray-100">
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

        {favoritePets.length === 0 ? (
          <div className="bg-white border border-gray-100 p-8 rounded-[2rem] text-center shadow-sm">
            <p className="text-gray-500 font-medium mb-4">You haven't saved any pets yet.</p>
            <Link to="/">
              <Button variant="outline">Browse Pets</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {favoritePets.map((pet, index) => (
              <div key={pet._id || pet.id} className="relative group">
                <PetCard pet={pet} index={index} />
                <div className="absolute top-6 left-6 z-20">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.preventDefault();
                      toggleFavorite(pet._id || pet.id);
                    }}
                    className="bg-white/90 backdrop-blur-md text-red-500 font-bold px-4 py-2 rounded-xl shadow-[0_4px_15px_rgb(0,0,0,0.1)] hover:bg-red-50 transition-colors flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Remove
                  </motion.button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>



    </div>
  )
}
