import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/Button';
import { useToast } from '../context/ToastContext';

// Mock data for the social feed
const initialStories = [
  {
    id: 1,
    authorName: 'Sarah Jenkins',
    authorAvatar: 'SJ',
    petName: 'Luna',
    timeAgo: '2 hours ago',
    image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80',
    content: "Bringing Luna home was the best decision I've ever made. She was shy at first, but now she owns the couch and our hearts! Thank you for matching us. ❤️🐾",
    likes: 124,
    comments: [
      { id: 1, author: 'Mike T.', text: 'So happy for you both!' },
      { id: 2, author: 'Shelter Admin', text: 'She looks so comfortable! Thanks for giving her a great home.' }
    ],
    hasLiked: false
  },
  {
    id: 2,
    authorName: 'David Chen',
    authorAvatar: 'DC',
    petName: 'Milo',
    timeAgo: '1 day ago',
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80',
    content: "Milo finally learned how to use his new scratching post instead of my armchair. Huge victory today! He's such a gentle giant.",
    likes: 89,
    comments: [],
    hasLiked: true
  },
  {
    id: 3,
    authorName: 'Emily Rodriguez',
    authorAvatar: 'ER',
    petName: 'Bella',
    timeAgo: '3 days ago',
    image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=800&q=80',
    content: "First trip to the dog park was a massive success. Bella made three new friends and slept the entire ride home. 😂",
    likes: 256,
    comments: [
      { id: 1, author: 'John D.', text: 'Those ears are too cute!' }
    ],
    hasLiked: false
  },
  {
    id: 4,
    authorName: 'Mark Foster',
    authorAvatar: 'MF',
    petName: 'Leo',
    timeAgo: '1 week ago',
    image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=800&q=80',
    content: "Happy 1 year adopt-a-versary to my best buddy Leo! Can't imagine life without this little orange menace waking me up at 5 AM for breakfast.",
    likes: 412,
    comments: [
      { id: 1, author: 'CatLover99', text: 'Orange cats are the absolute best!' },
      { id: 2, author: 'Sarah J.', text: 'Happy Anniversary Leo! 🎂' },
      { id: 3, author: 'Rescue Center', text: 'We love seeing these updates!' }
    ],
    hasLiked: false
  }
];

export default function AdoptionStories() {
  const { showInfo, showSuccess, showError } = useToast();
  const [stories, setStories] = useState(initialStories);
  const [activeCommentId, setActiveCommentId] = useState(null);
  const [newComment, setNewComment] = useState('');

  const handleShareStory = async (story = null) => {
    const shareText = story
      ? `${story.authorName}'s story about ${story.petName}: ${story.content}`
      : 'Read heartwarming pet adoption stories on Petttttpt.';

    try {
      if (navigator.share) {
        await navigator.share({
          title: story ? `${story.petName}'s Adoption Story` : 'Adoption Stories',
          text: shareText,
          url: window.location.href,
        });
        showSuccess('Story shared successfully.');
        return;
      }

      await navigator.clipboard.writeText(`${shareText}\n${window.location.href}`);
      showInfo('Story link copied to clipboard.');
    } catch (error) {
      if (error?.name !== 'AbortError') {
        console.error('Failed to share story', error);
        showError('Unable to share this story right now.');
      }
    }
  };

  const handleLike = (storyId) => {
    setStories(prev => prev.map(story => {
      if (story.id === storyId) {
        return {
          ...story,
          hasLiked: !story.hasLiked,
          likes: story.hasLiked ? story.likes - 1 : story.likes + 1
        };
      }
      return story;
    }));
  };

  const handleAddComment = (storyId, e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setStories(prev => prev.map(story => {
      if (story.id === storyId) {
        return {
          ...story,
          comments: [...story.comments, { id: Date.now(), author: 'You', text: newComment }]
        };
      }
      return story;
    }));
    setNewComment('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6 bg-gradient-to-r from-orange-50 to-orange-100 p-8 rounded-[2rem]">
        <div>
          <span className="inline-block px-4 py-1.5 rounded-full bg-orange-200 text-orange-700 font-bold text-sm tracking-wide mb-3">
            COMMUNITY
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-2">Adoption Stories</h1>
          <p className="text-gray-600 text-lg">See how our furry friends are thriving in their forever homes.</p>
        </div>
        <Button onClick={() => handleShareStory()} className="px-8 py-4 text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all">
          Share Your Story ✨
        </Button>
      </div>

      {/* Masonry Grid */}
      <div className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
        {stories.map(story => (
          <motion.div 
            key={story.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="break-inside-avoid bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden group"
          >
            {/* Header */}
            <div className="p-5 flex items-center justify-between border-b border-gray-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center font-bold text-orange-600 text-sm">
                  {story.authorAvatar}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 leading-tight">{story.authorName}</h3>
                  <p className="text-xs text-gray-500">{story.timeAgo}</p>
                </div>
              </div>
              <button onClick={() => handleShareStory(story)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 8a2 2 0 110-4 2 2 0 010 4zm0 6a2 2 0 110-4 2 2 0 010 4zm0 6a2 2 0 110-4 2 2 0 010 4z" /></svg>
              </button>
            </div>

            {/* Image */}
            <div className="relative overflow-hidden">
              <img 
                src={story.image} 
                alt={`${story.petName}'s adoption story`} 
                className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-gray-800 shadow-sm">
                🐾 {story.petName}
              </div>
            </div>

            {/* Content & Actions */}
            <div className="p-5">
              {/* Interaction Buttons */}
              <div className="flex items-center gap-4 mb-4">
                <button 
                  onClick={() => handleLike(story.id)}
                  className={`flex items-center gap-1.5 transition-colors ${story.hasLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
                >
                  <motion.svg whileTap={{ scale: 0.8 }} className={`w-7 h-7 ${story.hasLiked ? 'fill-current' : 'fill-none stroke-current stroke-2'}`} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </motion.svg>
                  <span className={`font-bold text-sm ${story.hasLiked ? 'text-red-500' : 'text-gray-600'}`}>{story.likes}</span>
                </button>
                
                <button 
                  onClick={() => setActiveCommentId(activeCommentId === story.id ? null : story.id)}
                  className="flex items-center gap-1.5 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-7 h-7 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span className="font-bold text-sm text-gray-600">{story.comments.length}</span>
                </button>
              </div>

              {/* Story Text */}
              <div className="mb-4 text-gray-800 text-sm leading-relaxed">
                <span className="font-bold mr-2">{story.authorName}</span>
                {story.content}
              </div>

              {/* Comments Section */}
              {story.comments.length > 0 && (
                <div className="space-y-2 mb-4">
                  {story.comments.slice(0, activeCommentId === story.id ? story.comments.length : 2).map(comment => (
                    <div key={comment.id} className="text-sm">
                      <span className="font-bold text-gray-900 mr-2">{comment.author}</span>
                      <span className="text-gray-600">{comment.text}</span>
                    </div>
                  ))}
                  {story.comments.length > 2 && activeCommentId !== story.id && (
                    <button 
                      onClick={() => setActiveCommentId(story.id)}
                      className="text-gray-400 text-sm font-medium hover:text-gray-600"
                    >
                      View all {story.comments.length} comments
                    </button>
                  )}
                </div>
              )}

              {/* Add Comment Input */}
              <AnimatePresence>
                {activeCommentId === story.id && (
                  <motion.form 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    onSubmit={(e) => handleAddComment(story.id, e)}
                    className="flex gap-2 items-center mt-4 border-t border-gray-50 pt-4"
                  >
                    <input 
                      type="text" 
                      placeholder="Add a comment..." 
                      className="flex-1 text-sm outline-none bg-transparent"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      autoFocus
                    />
                    <button 
                      type="submit" 
                      disabled={!newComment.trim()}
                      className="text-orange-500 font-bold text-sm disabled:opacity-50"
                    >
                      Post
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
