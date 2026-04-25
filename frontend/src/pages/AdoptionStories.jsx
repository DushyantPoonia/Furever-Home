import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Button from '../components/Button'
import ConfirmDialog from '../components/ConfirmDialog'
import SmartImage from '../components/SmartImage'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { storyService } from '../services/api'

const fallbackStories = [
  {
    _id: 'seed-1',
    author: { _id: 'seed-author-1', name: 'Sarah Jenkins' },
    petName: 'Luna',
    createdAt: new Date().toISOString(),
    image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80',
    content: "Bringing Luna home was the best decision I've ever made. She was shy at first, but now she owns the couch and our hearts!",
    comments: [],
    likes: 124,
    viewerHasLiked: false,
  },
  {
    _id: 'seed-2',
    author: { _id: 'seed-author-2', name: 'David Chen' },
    petName: 'Milo',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80',
    content: 'Milo finally learned how to use his new scratching post instead of my armchair. Huge victory today!',
    comments: [],
    likes: 89,
    viewerHasLiked: false,
  },
]

const PawPrint = ({ className = 'h-5 w-5' }) => (
  <svg className={`${className} -rotate-[14deg]`} viewBox="0 0 64 64" fill="currentColor">
    <ellipse cx="20" cy="18" rx="6.4" ry="8.1" transform="rotate(-24 20 18)"></ellipse>
    <ellipse cx="34" cy="12" rx="6.3" ry="8.7" transform="rotate(-6 34 12)"></ellipse>
    <ellipse cx="47" cy="19" rx="6.2" ry="8" transform="rotate(24 47 19)"></ellipse>
    <ellipse cx="15" cy="33" rx="6.2" ry="7.8" transform="rotate(-18 15 33)"></ellipse>
    <path d="M31.7 29.4c-8.7 0-15.6 7.2-15.6 17.3 0 5.8 3.8 10.4 10.2 10.4 3.5 0 5.2-1.5 5.2-1.5s1.8 1.5 5.6 1.5c6.3 0 10.8-4.6 10.8-10.6 0-10-7.3-17.1-16.2-17.1Z"></path>
  </svg>
)

const HeartIcon = ({ filled = false }) => (
  <svg className="h-4 w-4" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m12 20.5-1.45-1.32C5.4 14.5 2 11.42 2 7.65 2 4.57 4.42 2.15 7.5 2.15c1.74 0 3.41.81 4.5 2.09 1.09-1.28 2.76-2.09 4.5-2.09 3.08 0 5.5 2.42 5.5 5.5 0 3.77-3.4 6.85-8.55 11.54L12 20.5Z" />
  </svg>
)

function formatRelativeDate(value) {
  const time = new Date(value).getTime()
  const diff = Date.now() - time
  const hour = 3600000
  const day = 24 * hour

  if (diff < hour) return 'Just now'
  if (diff < day) return `${Math.max(1, Math.floor(diff / hour))} hours ago`
  if (diff < 7 * day) return `${Math.max(1, Math.floor(diff / day))} days ago`
  return new Date(value).toLocaleDateString()
}

export default function AdoptionStories() {
  const { showInfo, showSuccess, showError } = useToast()
  const { user } = useAuth()
  const [stories, setStories] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCommentId, setActiveCommentId] = useState(null)
  const [commentDrafts, setCommentDrafts] = useState({})
  const [menuStoryId, setMenuStoryId] = useState(null)
  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const [postForm, setPostForm] = useState({ petName: '', title: '', image: '', content: '' })
  const [storyUploadPreview, setStoryUploadPreview] = useState('')
  const [storyUploadName, setStoryUploadName] = useState('')
  const [submittingPost, setSubmittingPost] = useState(false)
  const [submittingCommentId, setSubmittingCommentId] = useState(null)
  const [likingStoryId, setLikingStoryId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const visibleStories = useMemo(() => stories, [stories])

  const loadStories = async () => {
    try {
      setLoading(true)
      const response = await storyService.getStories()
      const fetchedStories = response.data?.data?.stories || response.data?.stories || []
      setStories(fetchedStories.length > 0 ? fetchedStories : fallbackStories)
    } catch (error) {
      console.error('Failed to load stories', error)
      setStories(fallbackStories)
      showError('Unable to load stories from the server right now.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStories()
  }, [])

  const resetPostForm = () => {
    setPostForm({ petName: '', title: '', image: '', content: '' })
    setStoryUploadPreview('')
    setStoryUploadName('')
  }

  const handleStoryFileChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) {
      setStoryUploadPreview('')
      setStoryUploadName('')
      return
    }

    if (!file.type.startsWith('image/')) {
      showError('Please upload a valid image file.')
      e.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setStoryUploadPreview(typeof reader.result === 'string' ? reader.result : '')
      setStoryUploadName(file.name)
    }
    reader.onerror = () => {
      showError('Unable to read the selected image.')
    }
    reader.readAsDataURL(file)
  }

  const handleCopyStoryLink = async (storyId) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/stories#${storyId}`)
      showInfo('Story link copied to clipboard.')
    } catch (error) {
      console.error('Failed to copy story link', error)
      showError('Unable to copy the story link right now.')
    } finally {
      setMenuStoryId(null)
    }
  }

  const handleCreateStory = async (e) => {
    e.preventDefault()
    if (!user) {
      showInfo('Log in to share your story.')
      return
    }

    if (!postForm.petName.trim() || !postForm.content.trim()) {
      showError('Pet name and story content are required.')
      return
    }

    setSubmittingPost(true)
    try {
      const image = storyUploadPreview || postForm.image.trim() || ''
      const response = await storyService.createStory({ ...postForm, image })
      const createdStory = response.data?.data?.story || response.data?.story
      setStories((prev) => [createdStory, ...prev.filter((story) => story._id !== createdStory._id)])
      resetPostForm()
      setIsPostModalOpen(false)
      showSuccess('Your story has been posted.')
    } catch (error) {
      console.error('Failed to create story', error)
      showError(error.response?.data?.message || 'Unable to post your story right now.')
    } finally {
      setSubmittingPost(false)
    }
  }

  const handleAddComment = async (storyId, e) => {
    e.preventDefault()
    const text = commentDrafts[storyId]?.trim()
    if (!text) return

    setSubmittingCommentId(storyId)
    try {
      const response = await storyService.addComment(storyId, { text })
      const updatedStory = response.data?.data?.story || response.data?.story
      setStories((prev) => prev.map((story) => (story._id === storyId ? updatedStory : story)))
      setCommentDrafts((prev) => ({ ...prev, [storyId]: '' }))
      showSuccess('Comment added.')
    } catch (error) {
      console.error('Failed to add comment', error)
      showError(error.response?.data?.message || 'Unable to save your comment right now.')
    } finally {
      setSubmittingCommentId(null)
    }
  }

  const handleDeleteComment = async (storyId, commentId) => {
    try {
      const response = await storyService.deleteComment(storyId, commentId)
      const updatedStory = response.data?.data?.story || response.data?.story
      setStories((prev) => prev.map((story) => (story._id === storyId ? updatedStory : story)))
      showSuccess('Comment deleted.')
    } catch (error) {
      console.error('Failed to delete comment', error)
      showError(error.response?.data?.message || 'Unable to delete this comment right now.')
    }
  }

  const handleToggleLike = async (storyId) => {
    if (!user) {
      showInfo('Log in to like stories.')
      return
    }

    setLikingStoryId(storyId)
    try {
      const response = await storyService.toggleLike(storyId)
      const updatedStory = response.data?.data?.story || response.data?.story
      setStories((prev) => prev.map((story) => (story._id === storyId ? updatedStory : story)))
    } catch (error) {
      console.error('Failed to toggle like', error)
      showError(error.response?.data?.message || 'Unable to update the like right now.')
    } finally {
      setLikingStoryId(null)
    }
  }

  const handleDeleteStory = async () => {
    if (!deleteTarget) return

    try {
      await storyService.deleteStory(deleteTarget.storyId)
      setStories((prev) => prev.filter((story) => story._id !== deleteTarget.storyId))
      showSuccess('Story deleted.')
    } catch (error) {
      console.error('Failed to delete story', error)
      showError(error.response?.data?.message || 'Unable to delete this story right now.')
    } finally {
      setDeleteTarget(null)
      setMenuStoryId(null)
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="pattern-hearts relative mb-12 overflow-hidden rounded-[2rem] border border-[#efe5db] bg-[linear-gradient(135deg,#fff6ea_0%,#fdf8ee_42%,#ebf8f0_100%)] p-8 shadow-[0_18px_40px_rgba(15,23,42,0.05)]">
        <div className="pointer-events-none absolute inset-0 pattern-paws opacity-20" aria-hidden="true"></div>
        <div className="pointer-events-none absolute left-8 top-10 text-[#f7b27d] opacity-[0.16]"><PawPrint /></div>
        <div className="pointer-events-none absolute right-10 top-8 text-4xl text-[#f2a9a9] opacity-[0.14]">+</div>
        <div className="pointer-events-none absolute right-[28%] bottom-5 text-[#b7dcbc] opacity-[0.16]"><PawPrint /></div>
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-28 w-28 rounded-full bg-[#fff0d9] opacity-50 blur-2xl"></div>
        <div className="pointer-events-none absolute right-1/4 top-0 h-24 w-24 rounded-full bg-[#dff3e5] opacity-50 blur-2xl"></div>

        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-sm font-bold tracking-wide text-[#ff8a1c] shadow-sm">
              <PawPrint /> COMMUNITY
            </span>
            <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-[#1f2937] md:text-5xl">Furever Home Stories</h1>
            <p className="text-lg font-medium text-[#6b7280]">Happy tails, tiny moments, big love.</p>
          </div>
          <Button onClick={() => setIsPostModalOpen(true)} className="px-8 py-4 text-lg shadow-lg hover:shadow-xl">
            Share Your Story
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-gray-500">Loading stories...</div>
      ) : (
        <div className="columns-1 gap-8 space-y-8 md:columns-2 lg:columns-3">
          {visibleStories.map((story) => {
            const canDelete = user && story.author?._id && String(story.author._id) === String(user._id || user.id)

            return (
              <motion.article
                key={story._id}
                id={story._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group relative break-inside-avoid overflow-hidden rounded-[2rem] border border-[#eee5da] bg-white shadow-[0_10px_24px_rgba(15,23,42,0.05)] transition-all duration-300 hover:shadow-[0_18px_32px_rgba(15,23,42,0.08)]"
              >
                <div className="flex items-center justify-between border-b border-[#f7efe6] p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ffe8d4] text-sm font-bold text-[#ff8a1c]">
                      {(story.author?.name || 'U').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold leading-tight text-[#1f2937]">{story.author?.name || 'Unknown User'}</h3>
                      <p className="text-xs text-[#9ca3af]">{formatRelativeDate(story.createdAt)}</p>
                    </div>
                  </div>

                  <div className="relative">
                    <button onClick={() => setMenuStoryId((prev) => (prev === story._id ? null : story._id))} className="rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-600">
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm0 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm0 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" /></svg>
                    </button>

                    {menuStoryId === story._id && (
                      <div className="absolute right-0 top-10 z-20 w-44 overflow-hidden rounded-2xl border border-[#eee5da] bg-white shadow-lg">
                        <button onClick={() => handleCopyStoryLink(story._id)} className="block w-full px-4 py-3 text-left text-sm font-semibold text-[#374151] transition-colors hover:bg-[#fff9f2]">
                          Copy story link
                        </button>
                        {canDelete && (
                          <button onClick={() => setDeleteTarget({ storyId: story._id })} className="block w-full px-4 py-3 text-left text-sm font-semibold text-red-500 transition-colors hover:bg-red-50">
                            Delete post
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {story.image ? (
                  <div className="relative overflow-hidden">
                    <SmartImage src={story.image} alt={`${story.petName}'s adoption story`} className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#1f2937] shadow-sm backdrop-blur-sm">
                      {story.petName}
                    </div>
                  </div>
                ) : (
                  <div className="pattern-paws relative overflow-hidden border-b border-[#f7efe6] bg-[linear-gradient(135deg,#fffaf5_0%,#eef8f1_100%)] px-5 py-5">
                    <div className="pointer-events-none absolute inset-0 opacity-25" aria-hidden="true"></div>
                    <div className="relative flex items-center gap-3 text-[#6b7280]">
                      <div className="rounded-full bg-white/90 p-3 text-[#ff8a1c] shadow-sm">
                        <PawPrint className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff8a1c]">Photo-free story</p>
                        <p className="text-sm font-semibold">Just words, waggles, and happy updates.</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-5">
                  {story.title && <h4 className="mb-2 text-lg font-extrabold text-[#1f2937]">{story.title}</h4>}

                  <div className="mb-4 text-sm leading-relaxed text-[#4b5563]">
                    <span className="mr-2 font-bold text-[#1f2937]">{story.author?.name || 'Unknown User'}</span>
                    {story.content}
                  </div>

                  <div className="mb-4 flex items-center gap-4 border-b border-[#f7efe6] pb-4 text-sm font-semibold">
                    <button
                      onClick={() => handleToggleLike(story._id)}
                      disabled={likingStoryId === story._id}
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-2 transition-colors ${story.viewerHasLiked ? 'bg-red-50 text-red-500' : 'bg-[#fff7f1] text-[#ff8a1c] hover:bg-[#fff0e3]'} disabled:opacity-60`}
                    >
                      <HeartIcon filled={story.viewerHasLiked} />
                      <span>{story.likes || 0}</span>
                    </button>
                    <button onClick={() => setActiveCommentId(activeCommentId === story._id ? null : story._id)} className="text-[#ff8a1c] transition-colors hover:text-orange-600">
                      Comments ({story.comments?.length || 0})
                    </button>
                  </div>

                  {story.comments?.length > 0 && (
                    <div className="mb-4 space-y-2">
                      {story.comments.slice(0, activeCommentId === story._id ? story.comments.length : 2).map((comment) => {
                        const canDeleteComment = user && (String(comment.user?._id) === String(user._id || user.id) || String(story.author?._id) === String(user._id || user.id))

                        return (
                          <div key={comment._id} className="flex items-start justify-between gap-3 text-sm">
                            <div>
                              <span className="mr-2 font-bold text-[#1f2937]">{comment.user?.name || 'Unknown User'}</span>
                              <span className="text-[#6b7280]">{comment.text}</span>
                            </div>
                            {canDeleteComment && (
                              <button onClick={() => handleDeleteComment(story._id, comment._id)} className="text-xs font-bold text-red-500 transition duration-300 hover:text-red-600">
                                Delete
                              </button>
                            )}
                          </div>
                        )
                      })}
                      {story.comments.length > 2 && activeCommentId !== story._id && (
                        <button onClick={() => setActiveCommentId(story._id)} className="text-sm font-medium text-[#9ca3af] transition-colors hover:text-[#6b7280]">
                          View all {story.comments.length} comments
                        </button>
                      )}
                    </div>
                  )}

                  <AnimatePresence>
                    {activeCommentId === story._id && (
                      <motion.form
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        onSubmit={(e) => handleAddComment(story._id, e)}
                        className="mt-4 flex items-center gap-2 border-t border-[#f7efe6] pt-4"
                      >
                        <input
                          type="text"
                          placeholder="Add a comment..."
                          className="bubble-input flex-1 text-sm"
                          value={commentDrafts[story._id] || ''}
                          onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [story._id]: e.target.value }))}
                          autoFocus
                        />
                        <button type="submit" disabled={!commentDrafts[story._id]?.trim() || submittingCommentId === story._id} className="rounded-full bg-[#ff7f18] px-4 py-2 text-sm font-bold text-white disabled:opacity-50">
                          {submittingCommentId === story._id ? 'Saving...' : 'Post'}
                        </button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </motion.article>
            )
          })}
        </div>
      )}

      <AnimatePresence>
        {isPostModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 overflow-y-auto bg-black/40 p-4">
            <div className="flex min-h-full items-start justify-center py-6 sm:py-10">
              <motion.div initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.96 }} className="max-h-[calc(100vh-3rem)] w-full max-w-2xl overflow-y-auto rounded-[2rem] bg-white p-6 shadow-2xl sm:max-h-[calc(100vh-5rem)] sm:p-8">
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#1f2937]">Share Your Story</h2>
                  <p className="mt-1 text-sm text-[#9ca3af]">Tell one sweet little update, with or without a photo.</p>
                </div>
                <button onClick={() => setIsPostModalOpen(false)} className="text-xl text-gray-400 transition-colors hover:text-gray-600">x</button>
              </div>

              <form onSubmit={handleCreateStory} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#374151]">Pet Name</label>
                    <input type="text" value={postForm.petName} onChange={(e) => setPostForm((prev) => ({ ...prev, petName: e.target.value }))} className="bubble-input" placeholder="Luna" />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#374151]">Title</label>
                    <input type="text" value={postForm.title} onChange={(e) => setPostForm((prev) => ({ ...prev, title: e.target.value }))} className="bubble-input" placeholder="Our first walk" />
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
                  <div className="space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#374151]">Image URL</label>
                      <input type="url" value={postForm.image} onChange={(e) => setPostForm((prev) => ({ ...prev, image: e.target.value }))} className="bubble-input" placeholder="https://example.com/story-image.jpg" />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#374151]">Upload Photo</label>
                      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-[1.6rem] border border-dashed border-[#e7d8c6] bg-[#fffaf5] px-5 py-4 transition duration-300 hover:border-[#f3c69a] hover:bg-white">
                        <div>
                          <p className="text-sm font-bold text-[#374151]">{storyUploadName || 'Choose a story photo'}</p>
                          <p className="mt-1 text-xs text-[#8a94a2]">URL, upload, or no image all work.</p>
                        </div>
                        <span className="rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[#ff7f18] shadow-sm">Upload</span>
                        <input type="file" accept="image/*" onChange={handleStoryFileChange} className="hidden" />
                      </label>
                      {storyUploadPreview && (
                        <button type="button" onClick={() => { setStoryUploadPreview(''); setStoryUploadName('') }} className="mt-3 text-sm font-bold text-[#ff7f18] transition duration-300 hover:text-orange-600">
                          Remove uploaded photo
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="rounded-[1.8rem] border border-[#eee5da] bg-[linear-gradient(180deg,#fffdf9_0%,#fff7f1_100%)] p-4 shadow-[0_12px_26px_rgba(15,23,42,0.05)]">
                    <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#9ca3af]">Preview</p>
                    <div className="mt-4 overflow-hidden rounded-[1.5rem] border border-[#f2e8dc] bg-white">
                      {storyUploadPreview || postForm.image.trim() ? (
                        <img src={storyUploadPreview || postForm.image.trim()} alt="Story preview" className="h-52 w-full object-cover" />
                      ) : (
                        <div className="flex h-52 items-center justify-center bg-[linear-gradient(135deg,#fff4ea_0%,#eef8f1_100%)] text-center">
                          <div>
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#ff8a1c] shadow-sm">
                              <PawPrint className="h-7 w-7" />
                            </div>
                            <p className="mt-3 text-sm font-bold text-[#374151]">No image</p>
                            <p className="mt-1 px-4 text-xs text-[#8a94a2]">You can post the story without a photo too.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#374151]">Story</label>
                  <textarea value={postForm.content} onChange={(e) => setPostForm((prev) => ({ ...prev, content: e.target.value }))} rows={6} className="bubble-input resize-none" placeholder="Tell everyone how your pet is doing..." />
                </div>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                  <Button type="submit" className="flex-1" disabled={submittingPost}>{submittingPost ? 'Posting...' : 'Post Story'}</Button>
                  <Button type="button" variant="outline" className="flex-1" onClick={() => setIsPostModalOpen(false)}>Cancel</Button>
                </div>
              </form>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete this post?"
        description="This removes the story forever. Keep it if you still love it."
        confirmLabel="Delete Post"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteStory}
      />
    </div>
  )
}
