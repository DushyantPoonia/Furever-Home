import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useFavorites } from '../context/FavoritesContext';
import { useToast } from '../context/ToastContext';
import { petService } from '../services/api';

export default function PetCard({ pet, index, showActions = false, onPetDeleted, onPetUpdated }) {
  const navigate = useNavigate();
  const { favoriteIds, toggleFavorite } = useFavorites();
  const { showSuccess, showError } = useToast();
  const [isAnimating, setIsAnimating] = useState(false);
  const petId = String(pet?._id || pet?.id || '');
  const isFavorite = favoriteIds.includes(petId);

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!window.confirm('Are you sure you want to delete this pet?')) return;

    try {
      await petService.delete(petId);
      showSuccess('Pet deleted successfully!');
      if (onPetDeleted) {
        onPetDeleted(petId);
      } else {
        window.location.reload();
      }
    } catch (error) {
      console.error('Error deleting pet:', error);
      showError('Failed to delete pet');
    }
  };

  const handleToggleAdopted = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await petService.update(petId, { adopted: !pet.adopted });
      showSuccess(`Pet marked as ${pet.adopted ? 'available' : 'adopted'}!`);
      if (onPetUpdated) {
        onPetUpdated(petId, { ...pet, adopted: !pet.adopted });
      } else {
        window.location.reload();
      }
    } catch (error) {
      console.error('Error updating pet status:', error);
      showError('Failed to update pet status');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: (index ?? 0) * 0.05, duration: 0.5, ease: "easeOut" }}
      whileHover={{ y: -6, scale: 1.02 }}
      className="relative bg-white rounded-[2rem] p-4 border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_12px_30px_rgb(0,0,0,0.06)] cursor-pointer flex flex-col"
    >
      
      {/* Favorite Button */}
      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.85 }}
        onClick={async (e) => {
          e.preventDefault();
          e.stopPropagation();

          setIsAnimating(true);

          try {
            await toggleFavorite(petId, pet);
          } catch (error) {
            console.error('Failed to update favorites:', error);
          } finally {
            setTimeout(() => setIsAnimating(false), 180);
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
              transition={{ type: "spring", stiffness: 500, damping: 20 }}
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
          fill={isFavorite ? "currentColor" : "none"} 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
        </svg>
      </motion.button>

      {/* Action Buttons for Shelter Users */}
      {showActions && (
        <div className="absolute top-6 left-6 z-10 flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              navigate(`/edit-pet/${petId}`);
            }}
            className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center shadow-[0_4px_15px_rgb(0,0,0,0.1)] transition-all duration-300"
            aria-label="Edit pet"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
            </svg>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleToggleAdopted}
            className={`w-10 h-10 rounded-full flex items-center justify-center shadow-[0_4px_15px_rgb(0,0,0,0.1)] transition-all duration-300 ${pet?.adopted ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
            aria-label={pet?.adopted ? 'Mark as available' : 'Mark as adopted'}
            title={pet?.adopted ? 'Mark as available' : 'Mark as adopted'}
          >
            {pet?.adopted ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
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
            onClick={handleDelete}
            className="w-10 h-10 rounded-full bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center shadow-[0_4px_15px_rgb(0,0,0,0.1)] transition-all duration-300"
            aria-label="Delete pet"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
            </svg>
          </motion.button>
        </div>
      )}

      {/* Image wrapping link */}
      <Link to={`/pet-details/${pet?._id || pet?.id}`} className="block flex-grow flex flex-col">
        <div className="w-full h-[220px] bg-slate-50 rounded-[1.5rem] overflow-hidden mb-5 relative group">
          <img 
            src={pet?.image || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"} 
            alt={pet?.name || 'Pet'} 
            className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          {pet?.adopted && (
            <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm text-emerald-600 font-bold px-3 py-1 rounded-lg shadow-sm text-sm border border-emerald-100">
              Adopted ✓
            </div>
          )}
        </div>

        {/* Content */}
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
            </svg>
            <span className="font-medium truncate text-gray-500">{pet?.distance || ''} {pet?.distance && pet?.location ? '•' : ''} {pet?.location || 'Location Unknown'}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
