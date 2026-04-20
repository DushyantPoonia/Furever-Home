import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Button from '../components/Button'
import AdoptionModal from '../components/AdoptionModal'
import { petService, adoptionService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useFavorites } from '../context/FavoritesContext'
import { useToast } from '../context/ToastContext'

export default function PetDetails() {
  const { id } = useParams()
  const { isAuth, user } = useAuth()
  const { showSuccess, showError, showInfo } = useToast()
  const { favoritePets, toggleFavorite } = useFavorites()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  const [pet, setPet] = useState(null)

  // Modal and Interactive States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [hasRequested, setHasRequested] = useState(false)
  const [showToast, setShowToast] = useState(false)

  const handleSuccess = () => {
    setHasRequested(true)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 3000)
  }

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/pet-details/${id}`
    const shareData = {
      title: pet?.name ? `Meet ${pet.name}` : 'Pet details',
      text: pet?.description || `Check out ${pet?.name || 'this pet'} on Petttttpt.`,
      url: shareUrl,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
        showSuccess('Pet details shared successfully.')
        return
      }

      await navigator.clipboard.writeText(shareUrl)
      showInfo('Pet link copied to clipboard.')
    } catch (error) {
      if (error?.name !== 'AbortError') {
        console.error('Failed to share pet', error)
        showError('Unable to share this pet right now.')
      }
    }
  }

  useEffect(() => {
    let isMounted = true

    const fetchPetData = async () => {
      setLoading(true)
      try {
        const response = await petService.getPetById(id)
        if (isMounted) {
          setPet(response.data.data || response.data.pet || response.data)
        }
        
        if (isAuth && user?.role === 'adopter') {
          try {
            const requests = await adoptionService.getUserRequests()
            const userRequests = requests.data.requests || requests.data.data || []
            const alreadyRequested = userRequests?.some(r => (r?.pet?._id || r?.pet) === id)
            if (isMounted && alreadyRequested) {
              setHasRequested(true)
            }
          } catch (e) {
            console.error('Failed to fetch user requests status', e)
          }
        }
      } catch (err) {
        console.error(err)
        if (isMounted) {
          setError('Failed to load pet details. The pet might have been removed.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchPetData()

    return () => {
      isMounted = false
    }
  }, [id, isAuth, user])

  return (
    <div className="w-full max-w-7xl mx-auto md:px-4 py-4 md:py-8">
      <Link to="/" className="inline-flex items-center text-gray-500 hover:text-gray-900 font-medium mb-6 px-4 md:px-0 transition-colors">
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        Back to pets
      </Link>

      <div className="bg-white md:rounded-[2.5rem] md:shadow-sm border-t md:border border-gray-100 overflow-hidden">
        {error ? (
          <div className="p-12 text-center text-red-500 font-bold">{error}</div>
        ) : (
        <AnimatePresence mode="wait">
          {loading ? (
            // Skeleton Layout
            <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col md:flex-row min-h-[600px] animate-pulse">
              <div className="w-full md:w-1/2 bg-gray-100 p-8 md:p-12">
                <div className="w-full h-[400px] bg-gray-200 rounded-[2rem]"></div>
              </div>
              <div className="w-full md:w-1/2 p-8 md:p-12 xl:p-16 flex flex-col justify-center">
                <div className="h-12 bg-gray-200 w-3/4 rounded-lg mb-4"></div>
                <div className="h-6 bg-gray-200 w-1/2 rounded-full mb-8"></div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10 py-6 border-y border-gray-100">
                  <div className="h-20 bg-gray-100 rounded-2xl"></div>
                  <div className="h-20 bg-gray-100 rounded-2xl"></div>
                  <div className="h-20 bg-gray-100 rounded-2xl"></div>
                  <div className="h-20 bg-gray-100 rounded-2xl"></div>
                </div>
                <div className="h-32 bg-gray-100 rounded-2xl mb-10"></div>
                <div className="h-16 bg-gray-200 rounded-full"></div>
              </div>
            </motion.div>
          ) : !pet ? (
            <motion.div key="not-found" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-20 text-center flex flex-col items-center justify-center min-h-[400px]">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Pet not found</h2>
              <p className="text-gray-500 mb-6">This pet might have been removed or the link is invalid.</p>
              <Link to="/browse-pets">
                <Button>Browse other pets</Button>
              </Link>
            </motion.div>
          ) : (
            // Real Content
            <motion.div key="content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col md:flex-row min-h-[600px]">
              
              {/* Left: Large Image */}
              <div className="w-full md:w-1/2 bg-gray-50 flex items-center justify-center p-6 md:p-12 relative overflow-hidden">
                <img 
                  src={pet?.image || 'https://via.placeholder.com/800x600?text=No+Image+Available'} 
                  alt={pet?.name || 'Pet'} 
                  className="w-full h-[400px] md:h-auto max-w-lg rounded-[2rem] object-cover shadow-[0_4px_20px_rgb(0,0,0,0.05)] relative z-10" 
                />
              </div>

              {/* Right: Details Card */}
              <div className="w-full md:w-1/2 p-6 md:p-12 xl:p-16 flex flex-col justify-center bg-white relative z-20">
                <div className="mb-8">
                  <div className="flex justify-between items-start mb-2">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">{pet?.name || 'Unknown Pet'}</h1>
                    <div className="flex gap-2">
                      <motion.button 
                        whileTap={{ scale: 0.8 }} 
                        onClick={() => toggleFavorite(pet?._id || pet?.id, pet)}
                        className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors shadow-sm border border-gray-100"
                      >
                        <svg className={`w-6 h-6 transition-colors ${favoritePets?.some(f => (f?._id || f?.id) === (pet?._id || pet?.id)) ? 'text-red-500 fill-current' : 'text-gray-400 hover:text-red-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                        </svg>
                      </motion.button>
                      <motion.button whileTap={{ scale: 0.8 }} onClick={handleShare} className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors shadow-sm border border-gray-100">
                        <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"></path>
                        </svg>
                      </motion.button>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 text-lg text-gray-600 font-medium mb-3">
                    <span className="text-gray-900 font-bold">{pet?.breed || 'Mixed Breed'}</span>
                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                    <span>{pet?.age || 'Age Unknown'}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-gray-500 font-medium">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    </svg>
                    {pet?.location || 'Location Unknown'} {pet?.distance ? `(${pet.distance})` : ''}
                  </div>
                </div>

                {/* Attributes Section */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10 border-y border-gray-100 py-6">
                  <div className="text-center rounded-2xl p-4 border border-gray-100">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-1">Gender</p>
                    <p className="font-extrabold text-gray-900 text-lg">{pet?.gender || 'Unknown'}</p>
                  </div>
                  <div className="text-center rounded-2xl p-4 border border-gray-100">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-1">Temperament</p>
                    <p className="font-extrabold text-gray-900 text-lg capitalize">{pet?.temperament || 'Friendly'}</p>
                  </div>
                  <div className="text-center rounded-2xl p-4 border border-gray-100">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-1">Activity</p>
                    <p className="font-extrabold text-gray-900 text-lg capitalize">{pet?.activityLevel || 'Medium'}</p>
                  </div>
                  <div className="text-center rounded-2xl p-4 border border-gray-100">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-1">Type</p>
                    <p className="font-extrabold text-gray-900 text-sm whitespace-nowrap capitalize">{pet?.type || 'Pet'}</p>
                  </div>
                </div>

                {/* Description */}
                <div className="mb-10">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">About {pet?.name || 'this pet'}</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {pet?.description || 'No description available for this pet.'}
                  </p>
                </div>

                {/* CTA */}
                <Button 
                  className={`w-full text-lg py-5 ${pet?.adopted || hasRequested ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={() => {
                    if (!hasRequested && !pet?.adopted) setIsModalOpen(true)
                  }}
                  disabled={hasRequested || pet?.adopted}
                >
                  {pet?.adopted ? 'Already Adopted' : hasRequested ? 'Request Sent' : 'Adopt This Pet'}
                </Button>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
        )}
      </div>

      {/* Floating Success Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-8 left-1/2 z-50 bg-gray-900 text-white px-6 py-4 rounded-full shadow-2xl flex items-center gap-3 font-bold"
          >
            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-sm">
              ✓
            </div>
            Adoption request sent successfully!
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isModalOpen && (
          <AdoptionModal 
            isOpen={isModalOpen} 
            onClose={() => setIsModalOpen(false)} 
            pet={pet}
            onSuccess={handleSuccess}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
