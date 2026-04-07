import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button';
import { adoptionService } from '../services/api';

export default function AdoptionModal({ isOpen, onClose, pet, onSuccess }) {
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // If not open, don't render the wrapper at all
  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!message.trim()) {
      setError('Please provide a reason for adoption.');
      return;
    }

    setIsSubmitting(true);
    try {
      await adoptionService.createAdoptionRequest({
        petId: pet.id || pet._id,
        message: message.trim()
      });
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      // Typically API interceptors or status codes dictate the error message
      setError(err.response?.data?.message || 'Failed to send adoption request. You might need to log in first.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
      />

      {/* Modal Content */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-lg bg-white rounded-[2rem] shadow-2xl overflow-hidden"
      >
        <div className="p-6 md:p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Adopt {pet.name}</h2>
            <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>
          
          <p className="text-gray-600 font-medium mb-6 leading-relaxed">
            We're excited you want to bring <strong className="text-gray-900">{pet.name}</strong> home! Please write a short message to the shelter explaining why you'd be a great match.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="message" className="block text-sm font-bold text-gray-900 mb-2">Your Message</label>
              <textarea
                id="message"
                rows="4"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all resize-none font-medium text-gray-700 shadow-sm"
                placeholder={`Hi, I'd love to adopt ${pet.name} because...`}
              ></textarea>
              {error && <p className="mt-2 text-sm font-bold text-red-500">{error}</p>}
            </div>

            <div className="flex gap-4 pt-4">
              <Button variant="outline" className="flex-1" type="button" onClick={onClose}>
                Cancel
              </Button>
              <Button 
                className="flex-1" 
                type="submit" 
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending Request...' : 'Send Request'}
              </Button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
