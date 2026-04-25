import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useFavorites } from '../context/FavoritesContext'
import { useToast } from '../context/ToastContext'
import { petService } from '../services/api'
import ConfirmDialog from './ConfirmDialog'
import SmartImage from './SmartImage'

export default function PetCard({ pet, index, showActions = false, onPetDeleted, onPetUpdated }) {
  const navigate = useNavigate()
  const { favoriteIds, toggleFavorite } = useFavorites()
  const { showSuccess, showError } = useToast()
  const [isAnimating, setIsAnimating] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const petId = String(pet?._id || pet?.id || '')
  const isFavorite = favoriteIds.includes(petId)

  const handleDelete = async () => {
    setDeleting(true)

    try {
      await petService.delete(petId)
      showSuccess('Pet deleted successfully.')
      setShowDeleteConfirm(false)
      if (onPetDeleted) {
        onPetDeleted(petId)
      } else {
        window.location.reload()
      }
    } catch (error) {
      console.error('Error deleting pet:', error)
      showError('Failed to delete pet')
    } finally {
      setDeleting(false)
    }
  }

  const handleToggleAdopted = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await petService.update(petId, { adopted: !pet.adopted })
      showSuccess(`Pet marked as ${pet.adopted ? 'available' : 'adopted'}.`)
      if (onPetUpdated) {
        onPetUpdated(petId, { ...pet, adopted: !pet.adopted })
      } else {
        window.location.reload()
      }
    } catch (error) {
      console.error('Error updating pet status:', error)
      showError('Failed to update pet status')
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: (index ?? 0) * 0.05, duration: 0.5, ease: 'easeOut' }}
        whileHover={{ y: -6, scale: 1.02 }}
        className="relative bg-white rounded-[2rem] p-4 border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_12px_30px_rgb(0,0,0,0.06)] cursor-pointer flex flex-col"
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.85 }}
          onClick={async (e) => {
            e.preventDefault()
            e.stopPropagation()

            setIsAnimating(true)

            try {
              await toggleFavorite(petId, pet)
            } catch (error) {
              console.error('Failed to update favorites:', error)
            } finally {
              setTimeout(() => setIsAnimating(false), 180)
            }
          }}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          className={`absolute top-6 right-6 z-10 w-11 h-11 rounded-full flex items-center justify-center shadow-[0_4px_15px_rgb(0,0,0,0.1)] transition-all duration-300 group ${
            isFavorite
              ? 'bg-red-50 text-red-500 ring-2 ring-red-100'
              : 'bg-white/90 text-gray-400 backdrop-blur-md hover:bg-white hover:text-red-400'
          }`}
        >
          <AnimatePresence>
            {isFavorite && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                className="absolute inset-0 bg-red-50 rounded-full"
              />
            )}
          </AnimatePresence>
          <AnimatePresence>
            {isAnimating && (
              <motion.span
                initial={{ scale: 0.6, opacity: 0.5 }}
                animate={{ scale: 1.5, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full border-2 border-red-200"
              />
            )}
          </AnimatePresence>
          <svg
            className={`w-5 h-5 relative z-10 transition-all duration-300 ${isFavorite ? 'text-red-500 fill-current scale-110' : 'text-gray-400 stroke-current group-hover:text-red-400'}`}
            fill={isFavorite ? 'currentColor' : 'none'}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 0 0 0 6.364L12 20.364l7.682-7.682a4.5 4.5 0 0 0-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 0 0-6.364 0z"></path>
          </svg>
        </motion.button>

        {showActions && (
          <div className="absolute top-6 left-6 z-10 flex gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                navigate(`/edit-pet/${petId}`)
              }}
              className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center shadow-[0_4px_15px_rgb(0,0,0,0.1)] transition-all duration-300"
              aria-label="Edit pet"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5m-1.414-9.414a2 2 0 1 1 2.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
              </svg>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleToggleAdopted}
              className={`w-10 h-10 rounded-full flex items-center justify-center shadow-[0_4px_15px_rgb(0,0,0,0.1)] transition-all duration-300 ${pet?.adopted ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
              aria-label={pet?.adopted ? 'Mark as available' : 'Mark as adopted'}
            >
              {pet?.adopted ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3z"></path>
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setShowDeleteConfirm(true)
              }}
              className="w-10 h-10 rounded-full bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center shadow-[0_4px_15px_rgb(0,0,0,0.1)] transition-all duration-300"
              aria-label="Delete pet"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0 1 16.138 21H7.862a2 2 0 0 1-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v3M4 7h16"></path>
              </svg>
            </motion.button>
          </div>
        )}

        <Link to={`/pet-details/${pet?._id || pet?.id}`} className="block flex-grow flex flex-col">
          <div className="w-full h-[220px] bg-slate-50 rounded-[1.5rem] overflow-hidden mb-5 relative group">
            {pet?.image ? (
              <>
                <SmartImage
                  src={pet?.image}
                  alt={pet?.name || 'Pet'}
                  className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#fff6ea_0%,#eef8f1_100%)] p-6 text-center">
                <div>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#ff8a1c] shadow-sm">
                    <svg className="h-7 w-7 -rotate-[14deg]" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
                      <ellipse cx="20" cy="18" rx="6.4" ry="8.1" transform="rotate(-24 20 18)"></ellipse>
                      <ellipse cx="34" cy="12" rx="6.3" ry="8.7" transform="rotate(-6 34 12)"></ellipse>
                      <ellipse cx="47" cy="19" rx="6.2" ry="8" transform="rotate(24 47 19)"></ellipse>
                      <ellipse cx="15" cy="33" rx="6.2" ry="7.8" transform="rotate(-18 15 33)"></ellipse>
                      <path d="M31.7 29.4c-8.7 0-15.6 7.2-15.6 17.3 0 5.8 3.8 10.4 10.2 10.4 3.5 0 5.2-1.5 5.2-1.5s1.8 1.5 5.6 1.5c6.3 0 10.8-4.6 10.8-10.6 0-10-7.3-17.1-16.2-17.1Z"></path>
                    </svg>
                  </div>
                  <p className="mt-3 text-sm font-bold text-[#374151]">No photo yet</p>
                  <p className="mt-1 text-xs text-[#8a94a2]">{pet?.name || 'This pet'} was added without an image.</p>
                </div>
              </div>
            )}
            {pet?.adopted && (
              <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm text-emerald-600 font-bold px-3 py-1 rounded-lg shadow-sm text-sm border border-emerald-100">
                Adopted
              </div>
            )}
          </div>

          <div className="px-2 pb-2 flex-grow flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-1">
                <h3 className="text-xl font-bold text-gray-900 tracking-tight">{pet?.name || 'Unknown Pet'}</h3>
                <span className="font-semibold text-gray-700 bg-gray-50 px-3 py-1 rounded-full text-[13px]">{pet?.age || 'Age Unknown'}</span>
              </div>
              <p className="text-gray-500 font-medium text-sm mb-4">{pet?.breed || 'Mixed Breed'}</p>
            </div>

            <div className="flex items-center gap-2 text-gray-400 text-sm border-t border-gray-100/80 pt-4">
              <svg className="w-4 h-4 flex-shrink-0 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657 13.414 20.9a1.998 1.998 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z"></path>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"></path>
              </svg>
              <span className="font-medium truncate text-gray-500">
                {pet?.distance || ''}
                {pet?.distance && pet?.location ? ' | ' : ''}
                {pet?.location || 'Location Unknown'}
              </span>
            </div>
          </div>
        </Link>
      </motion.div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete this pet?"
        description={`This will remove ${pet?.name || 'this pet'} from your listings. You can cancel now if you want to keep it.`}
        confirmLabel="Delete Pet"
        confirmVariant="primary"
        onCancel={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        isLoading={deleting}
      />
    </>
  )
}
