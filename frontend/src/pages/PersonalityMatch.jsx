import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import PetCard from '../components/PetCard';
import { matchService } from '../services/api';
import { useToast } from '../context/ToastContext';

const QUESTIONS = [
  {
    id: 'lifestyle',
    question: 'How would you describe your lifestyle?',
    options: [
      { value: 'active', label: 'Active (Hiking, running, outdoors)', icon: '🏃‍♂️' },
      { value: 'calm', label: 'Calm (Reading, watching TV, relaxing)', icon: '🛋️' }
    ]
  },
  {
    id: 'housing',
    question: 'What type of home do you live in?',
    options: [
      { value: 'apartment', label: 'Apartment / Condo', icon: '🏢' },
      { value: 'house', label: 'House (with or without yard)', icon: '🏡' }
    ]
  },
  {
    id: 'kids',
    question: 'Are there children in your home?',
    options: [
      { value: 'yes', label: 'Yes, kids at home', icon: '👶' },
      { value: 'no', label: 'No children', icon: '🧑‍🤝‍🧑' }
    ]
  },
  {
    id: 'time',
    question: 'How much free time do you have daily for a pet?',
    options: [
      { value: 'high', label: 'More than 3 hours', icon: '⏰' },
      { value: 'medium', label: '1 to 3 hours', icon: '⏳' },
      { value: 'low', label: 'Less than 1 hour', icon: '⏱️' }
    ]
  },
  {
    id: 'experience',
    question: 'What is your experience level with pets?',
    options: [
      { value: 'beginner', label: 'First-time owner', icon: '🌱' },
      { value: 'experienced', label: 'Experienced owner', icon: '🌟' }
    ]
  }
];

export default function PersonalityMatch() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [results, setResults] = useState(null);
  const { showError } = useToast();

  const handleSelect = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    
    // Automatically go to next step after a short delay
    if (currentStep < QUESTIONS.length - 1) {
      setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, 400);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await matchService.matchPets(answers);
      setResults(response.data.data.matches || response.data.matches);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Match error:', error);
      showError('Failed to find matches. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setAnswers({});
    setResults(null);
  };

  if (results) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto py-8"
      >
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full bg-orange-100 text-orange-600 font-bold text-sm tracking-wide mb-4">
            YOUR PERFECT MATCHES
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 tracking-tight">
            Recommended for You ✨
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            Based on your personality and lifestyle, these pets are the most likely to thrive in your home.
          </p>
        </div>

        {results.length > 0 ? (
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pt-4"
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.15 } }
            }}
          >
            {results.map((match, index) => (
              <motion.div
                key={match.pet?._id || match.pet?.id || index}
                variants={{
                  hidden: { opacity: 0, y: 30, scale: 0.95 },
                  visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 100 } }
                }}
                className="relative group flex flex-col"
              >
                {/* Match Percentage Badge */}
                <div className="absolute -top-3 -right-3 z-20 bg-gradient-to-br from-green-400 to-emerald-600 text-white font-extrabold text-sm px-4 py-2 rounded-full shadow-lg border-4 border-[#F9FAFB] transform rotate-6 group-hover:scale-110 transition-transform">
                  {match.matchPercentage}% Match ✨
                </div>
                
                <div className="flex-grow">
                  <PetCard pet={match.pet} />
                </div>

                {/* Tags */}
                {match.tags && match.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2 justify-center">
                    {match.tags.map(tag => (
                      <span key={tag} className="bg-white text-orange-600 text-xs font-bold px-3 py-1.5 rounded-full border border-orange-100 shadow-sm flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span> {tag}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 bg-white rounded-[2.5rem] shadow-sm border border-gray-100"
          >
            <div className="text-6xl mb-4">🥺</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No Perfect Matches Found</h3>
            <p className="text-gray-500 mb-6">We couldn't find a perfect match right now, but there are always new pets arriving!</p>
            <Button onClick={handleReset} variant="outline">Try Again</Button>
          </motion.div>
        )}

        <div className="mt-16 text-center">
          <Button onClick={handleReset} variant="outline" className="mr-4">
            Retake Quiz
          </Button>
          <Button onClick={() => navigate('/browse-pets')}>
            Browse All Pets
          </Button>
        </div>
      </motion.div>
    );
  }

  const currentQuestion = QUESTIONS[currentStep];
  const progress = ((currentStep) / QUESTIONS.length) * 100;

  return (
    <div className="max-w-3xl mx-auto py-12">
      <div className="text-center mb-12">
        <span className="inline-block px-4 py-1.5 rounded-full bg-orange-100 text-orange-600 font-bold text-sm tracking-wide mb-4">
          PET PERSONALITY MATCH
        </span>
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
          Find Your Perfect Companion
        </h1>
        <p className="text-lg text-gray-500">
          Answer a few quick questions about your lifestyle, and we'll match you with pets that fit right in!
        </p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm font-bold text-gray-400 mb-2">
            <span>Question {currentStep + 1} of {QUESTIONS.length}</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-orange-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
              {currentQuestion.question}
            </h2>

            <div className="space-y-4">
              {currentQuestion.options.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleSelect(currentQuestion.id, option.value)}
                  className={`w-full flex items-center p-6 rounded-2xl border-2 transition-all duration-200 text-left ${
                    answers[currentQuestion.id] === option.value
                      ? 'border-orange-500 bg-orange-50 shadow-md ring-4 ring-orange-500/10'
                      : 'border-gray-100 hover:border-orange-200 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-3xl mr-4">{option.icon}</span>
                  <span className={`text-lg font-bold ${
                    answers[currentQuestion.id] === option.value ? 'text-orange-900' : 'text-gray-700'
                  }`}>
                    {option.label}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-10 flex justify-between items-center">
          <button
            onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
            disabled={currentStep === 0 || isSubmitting}
            className="text-gray-400 hover:text-gray-900 font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Previous
          </button>
          
          {currentStep === QUESTIONS.length - 1 ? (
            <Button
              onClick={handleSubmit}
              disabled={Object.keys(answers).length < QUESTIONS.length || isSubmitting}
              className="px-8"
            >
              {isSubmitting ? 'Matching...' : 'Find Matches ✨'}
            </Button>
          ) : (
            <Button
              onClick={() => setCurrentStep(prev => prev + 1)}
              disabled={!answers[currentQuestion.id]}
              variant="outline"
            >
              Next →
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
