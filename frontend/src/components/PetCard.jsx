import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { userService } from '../services/api';

export default function PetCard({ pet, index }) {
  const [isFavorite, setIsFavorite] = useState(false);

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
        whileTap={{ scale: 0.8 }}
        onClick={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          
          // Optimistic UI update
          const newFavState = !isFavorite;
          setIsFavorite(newFavState);
          
          try {
            if (newFavState) {
              await userService.addToFavorites(pet.id || pet._id);
            } else {
              await userService.removeFromFavorites(pet.id || pet._id);
            }
          } catch (error) {
            console.error('Failed to update favorites:', error);
            // Revert on failure
            setIsFavorite(!newFavState);
          }
        }}
        className="absolute top-6 right-6 z-10 w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-[0_4px_15px_rgb(0,0,0,0.1)] hover:bg-white transition-all duration-300 group"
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
        <svg 
          className={`w-5 h-5 relative z-10 transition-colors duration-300 ${isFavorite ? 'text-red-500 fill-current' : 'text-gray-400 stroke-current group-hover:text-red-400'}`} 
          fill={isFavorite ? "currentColor" : "none"} 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
        </svg>
      </motion.button>

      {/* Image wrapping link */}
      <Link to={`/pet-details/${pet.id}`} className="block flex-grow flex flex-col">
        <div className="w-full h-[220px] bg-slate-50 rounded-[1.5rem] overflow-hidden mb-5 relative group">
          <img 
            src={pet.image || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"} 
            alt={pet.name} 
            className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>

        {/* Content */}
        <div className="px-2 pb-2 flex-grow flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-xl font-bold text-gray-900 tracking-tight">{pet.name}</h3>
              <span className="font-semibold text-gray-700 bg-gray-50 px-3 py-1 rounded-full text-[13px]">{pet.age}</span>
            </div>
            <p className="text-gray-500 font-medium text-sm mb-4">{pet.breed}</p>
          </div>
          
          <div className="flex items-center gap-2 text-gray-400 text-sm border-t border-gray-100/80 pt-4">
            <svg className="w-4 h-4 flex-shrink-0 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
            </svg>
            <span className="font-medium truncate text-gray-500">{pet.distance} • {pet.location}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
