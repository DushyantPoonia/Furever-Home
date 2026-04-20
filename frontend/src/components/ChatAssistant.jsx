import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

const PREDEFINED_RESPONSES = [
  {
    keywords: ['which', 'best', 'for me', 'help', 'don\'t know', 'dont know', 'quiz'],
    reply: "I'd love to help you find your perfect match! The best way is to take our quick **Pet Personality Quiz**. It takes less than a minute! ✨",
    action: { label: "Take the Quiz", url: "/personality-match" }
  },
  {
    keywords: ['apartment', 'condo', 'small', 'flat'],
    reply: "Living in an apartment? No problem! Cats, small dogs (like Pugs or French Bulldogs), and birds are usually great fits for smaller spaces. Would you like to browse them?",
    action: { label: "Browse Pets", url: "/browse-pets" }
  },
  {
    keywords: ['kids', 'children', 'family', 'toddler'],
    reply: "Aww, adding a furry friend to the family! 👨‍👩‍👧‍👦 Golden Retrievers, Beagles, and many mixed breeds are famously great with kids. Want to see our kid-friendly pets?",
    action: { label: "Browse Kid-Friendly", url: "/browse-pets" }
  },
  {
    keywords: ['active', 'run', 'hike', 'hiking', 'exercise', 'outdoor'],
    reply: "An active lifestyle calls for an active companion! 🏃‍♂️ Energetic dogs like Border Collies, Huskies, or Terriers would love to join your adventures.",
    action: { label: "Find Active Pets", url: "/browse-pets" }
  },
  {
    keywords: ['hello', 'hi', 'hey', 'greetings', 'sup'],
    reply: "Hi there! 🐾 I'm Paws, your virtual adoption assistant. How can I help you find your new best friend today?"
  },
  {
    keywords: ['yes', 'sure', 'ok', 'okay', 'yeah', 'yep', 'please'],
    reply: "Awesome! Let's get started. You can either browse all our pets or take the personality quiz to find your perfect match. What sounds better?",
    action: { label: "Take Quiz", url: "/personality-match" }
  },
  {
    keywords: ['no', 'nope', 'nah', 'not now'],
    reply: "No worries! Take your time. I'm always here if you have any questions about adoption, breeds, or the process! 🐶🐱"
  },
  {
    keywords: ['thank', 'thanks', 'thx', 'appreciate'],
    reply: "You're very welcome! Let me know if there's anything else I can help you with! ❤️🐾"
  },
  {
    keywords: ['dog', 'puppy', 'dogs', 'puppies'],
    reply: "Dogs are incredible companions! We have many dogs looking for homes, from energetic puppies to calm seniors.",
    action: { label: "Browse Dogs", url: "/browse-pets" }
  },
  {
    keywords: ['cat', 'kitten', 'cats', 'kittens'],
    reply: "Cats make wonderful, loving pets (and they're great for apartments!). We have sweet cats waiting for you.",
    action: { label: "Browse Cats", url: "/browse-pets" }
  }
];

const DEFAULT_REPLIES = [
  "That's wonderful! 🐾 Every pet is unique. If you're not sure where to start, I highly recommend our **Personality Match Quiz**!",
  "I see! Tell me more about what kind of pet you're looking for. Do you have a big yard or an apartment?",
  "Interesting! Have you considered taking our match quiz? It takes into account your lifestyle and suggests the perfect pets.",
  "Got it. Our shelter has many different types of pets. Would you like to browse them all to see if any catch your eye?"
];

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, sender: 'bot', text: "Hi there! 🐾 I'm your pet adoption assistant. How can I help you today?", isTyping: false }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, isOpen]);

  const handleSend = (e) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: inputValue.trim()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate thinking/typing delay
    setTimeout(() => {
      generateBotResponse(userMessage.text.toLowerCase());
    }, 1000 + Math.random() * 1000);
  };

  const generateBotResponse = (text) => {
    let matchFound = false;
    
    for (const rule of PREDEFINED_RESPONSES) {
      if (rule.keywords.some(keyword => text.includes(keyword))) {
        setMessages(prev => [...prev, {
          id: Date.now(),
          sender: 'bot',
          text: rule.reply,
          action: rule.action
        }]);
        matchFound = true;
        break;
      }
    }

    if (!matchFound) {
      // Pick a random default reply so it doesn't loop identically
      const randomReply = DEFAULT_REPLIES[Math.floor(Math.random() * DEFAULT_REPLIES.length)];
      setMessages(prev => [...prev, {
        id: Date.now(),
        sender: 'bot',
        text: randomReply,
        action: randomReply.includes("Quiz") ? { label: "Take Quiz", url: "/personality-match" } : { label: "Browse Pets", url: "/browse-pets" }
      }]);
    }
    
    setIsTyping(false);
  };

  const handleQuickReply = (text) => {
    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      generateBotResponse(text.toLowerCase());
    }, 1000);
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full shadow-2xl flex items-center justify-center text-3xl z-50 hover:scale-110 transition-transform border-4 border-white"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        {isOpen ? '✕' : '🐾'}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 250, damping: 25 }}
            className="fixed bottom-28 right-6 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden z-50 h-[500px]"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl backdrop-blur-sm">
                  🐶
                </div>
                <div>
                  <h3 className="font-extrabold text-lg leading-tight">Paws Assistant</h3>
                  <p className="text-orange-100 text-xs font-medium">Online • Ready to help</p>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50 flex flex-col gap-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                      msg.sender === 'user' 
                        ? 'bg-orange-500 text-white rounded-tr-sm shadow-md' 
                        : 'bg-white text-gray-800 border border-gray-100 rounded-tl-sm shadow-sm'
                    }`}
                  >
                    {/* Simple markdown bold parsing for **text** */}
                    {msg.text.split('**').map((chunk, i) => i % 2 === 1 ? <strong key={i}>{chunk}</strong> : chunk)}
                  </motion.div>
                  
                  {msg.action && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 }}
                      className="mt-2"
                    >
                      <Link 
                        to={msg.action.url}
                        onClick={() => setIsOpen(false)}
                        className="inline-block px-4 py-2 bg-orange-100 hover:bg-orange-200 text-orange-700 text-xs font-bold rounded-xl transition-colors shadow-sm"
                      >
                        {msg.action.label} →
                      </Link>
                    </motion.div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex items-start">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-white border border-gray-100 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1.5"
                  >
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: 0 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: 0.2 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: 0.4 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                  </motion.div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions (only if no messages beyond greeting) */}
            {messages.length === 1 && !isTyping && (
              <div className="px-4 pb-2 bg-gray-50 flex flex-wrap gap-2">
                <button onClick={() => handleQuickReply("Which pet is best for me?")} className="text-xs bg-white border border-gray-200 px-3 py-1.5 rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors shadow-sm">Which pet is best for me?</button>
                <button onClick={() => handleQuickReply("I live in an apartment")} className="text-xs bg-white border border-gray-200 px-3 py-1.5 rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors shadow-sm">I live in an apartment</button>
                <button onClick={() => handleQuickReply("I have kids")} className="text-xs bg-white border border-gray-200 px-3 py-1.5 rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors shadow-sm">I have kids</button>
              </div>
            )}

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-100">
              <form onSubmit={handleSend} className="flex gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask me anything..."
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isTyping}
                  className="w-10 h-10 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:bg-gray-300 text-white rounded-xl flex items-center justify-center transition-colors shadow-sm"
                >
                  <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
