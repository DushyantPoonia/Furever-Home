import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Button from '../components/Button'
import AdoptionModal from '../components/AdoptionModal'

export default function PetDetails() {
  const { id } = useParams()
  const [loading, setLoading] = useState(true)
  
  const [pet, setPet] = useState({
    id: id,
    name: "Luna",
    breed: "Golden Retriever",
    age: "2 yrs",
    location: "City Shelter, NY",
    distance: "2.5 miles",
    gender: "Female",
    vaccinated: "Yes",
    weight: "24 kg",
    certification: "AKC Registered",
    description: "Luna is a gentle and loving Golden Retriever who adores playing fetch and swimming. She is great with kids and other dogs. She has been fully health checked, spayed, and is looking for her forever family. Will you be the one to give her a loving home?",
    image: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80",
  })

  // Modal and Interactive States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [hasRequested, setHasRequested] = useState(false)
  const [showToast, setShowToast] = useState(false)

  const handleSuccess = () => {
    setHasRequested(true)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 3000)
  }

  // Simulate network fetch
  useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => {
      setLoading(false)
    }, 1000)
    return () => clearTimeout(timer)
  }, [id])

  return (
    <div className="w-full max-w-7xl mx-auto md:px-4 py-4 md:py-8">
      <Link to="/" className="inline-flex items-center text-gray-500 hover:text-gray-900 font-medium mb-6 px-4 md:px-0 transition-colors">
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        Back to pets
      </Link>

      <div className="bg-white md:rounded-[2.5rem] md:shadow-sm border-t md:border border-gray-100 overflow-hidden">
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
          ) : (
            // Real Content
            <motion.div key="content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col md:flex-row min-h-[600px]">
              
              {/* Left: Large Image */}
              <div className="w-full md:w-1/2 bg-gray-50 flex items-center justify-center p-6 md:p-12 relative overflow-hidden">
                <img 
                  src={pet.image} 
                  alt={pet.name} 
                  className="w-full h-[400px] md:h-auto max-w-lg rounded-[2rem] object-cover shadow-[0_4px_20px_rgb(0,0,0,0.05)] relative z-10" 
                />
              </div>

              {/* Right: Details Card */}
              <div className="w-full md:w-1/2 p-6 md:p-12 xl:p-16 flex flex-col justify-center bg-white relative z-20">
                <div className="mb-8">
                  <div className="flex justify-between items-start mb-2">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">{pet.name}</h1>
                    <motion.button whileTap={{ scale: 0.8 }} className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors">
                      <svg className="w-6 h-6 text-gray-400 hover:text-red-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                      </svg>
                    </motion.button>
                  </div>
                  
                  <div className="flex items-center gap-3 text-lg text-gray-600 font-medium mb-3">
                    <span className="text-gray-900 font-bold">{pet.breed}</span>
                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                    <span>{pet.age}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-gray-500 font-medium">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    </svg>
                    {pet.location} ({pet.distance})
                  </div>
                </div>

                {/* Attributes Section */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10 border-y border-gray-100 py-6">
                  <div className="text-center rounded-2xl p-4 border border-gray-100">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-1">Gender</p>
                    <p className="font-extrabold text-gray-900 text-lg">{pet.gender}</p>
                  </div>
                  <div className="text-center rounded-2xl p-4 border border-gray-100">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-1">Vaccinated</p>
                    <p className="font-extrabold text-gray-900 text-lg">{pet.vaccinated}</p>
                  </div>
                  <div className="text-center rounded-2xl p-4 border border-gray-100">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-1">Weight</p>
                    <p className="font-extrabold text-gray-900 text-lg">{pet.weight}</p>
                  </div>
                  <div className="text-center rounded-2xl p-4 border border-gray-100">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-1">Certified</p>
                    <p className="font-extrabold text-gray-900 text-sm whitespace-nowrap">{pet.certification}</p>
                  </div>
                </div>

                {/* Description */}
                <div className="mb-10">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">About {pet.name}</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {pet.description}
                  </p>
                </div>

                {/* CTA */}
                <Button 
                  className={`w-full text-lg py-5 ${hasRequested ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={() => {
                    if (!hasRequested) setIsModalOpen(true)
                  }}
                  disabled={hasRequested}
                >
                  {hasRequested ? 'Request Sent' : 'Adopt This Pet'}
                </Button>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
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
