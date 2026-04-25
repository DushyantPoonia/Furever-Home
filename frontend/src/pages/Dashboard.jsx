import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import DashboardShell, { DashboardPanel } from '../components/dashboard/DashboardShell'
import MessageCenter from '../components/dashboard/MessageCenter'
import { adoptionService, messageService, petService } from '../services/api'
import { useFavorites } from '../context/FavoritesContext'
import { useAuth } from '../context/AuthContext'
import SmartImage from '../components/SmartImage'

function PawIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="currentColor">
      <circle cx="20" cy="18" r="6"></circle>
      <circle cx="40" cy="16" r="6"></circle>
      <circle cx="16" cy="34" r="6"></circle>
      <circle cx="44" cy="34" r="6"></circle>
      <path d="M31 28c-8.5 0-16 6.7-16 14.8C15 49.2 20.5 54 31 54s16-4.8 16-11.2C47 34.7 39.5 28 31 28z"></path>
    </svg>
  )
}

function HeartIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m12 20.5-1.45-1.32C5.4 14.5 2 11.42 2 7.65 2 4.57 4.42 2.15 7.5 2.15c1.74 0 3.41.81 4.5 2.09 1.09-1.28 2.76-2.09 4.5-2.09 3.08 0 5.5 2.42 5.5 5.5 0 3.77-3.4 6.85-8.55 11.54L12 20.5Z" />
    </svg>
  )
}

function DocumentIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6M9 8h2m2-5H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9l-6-6Z" />
    </svg>
  )
}

function ChatIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h8m-8 4h5m7 5-3.5-2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2Z" />
    </svg>
  )
}

function SparklesIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m12 3 1.8 4.7L18.5 9l-4.7 1.3L12 15l-1.8-4.7L5.5 9l4.7-1.3L12 3Zm6.5 10.5 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5ZM5 14l1.1 2.9L9 18l-2.9 1.1L5 22l-1.1-2.9L1 18l2.9-1.1L5 14Z" />
    </svg>
  )
}

function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-[24px] border border-dashed border-[#ecdcca] bg-[#fffaf5] px-5 py-12 text-center">
      <p className="text-lg font-bold text-[#1f2937]">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#7b8794]">{description}</p>
      {action}
    </div>
  )
}

function PetGridCard({ pet, isFavorite, onToggleFavorite }) {
  const petId = String(pet._id || pet.id || '')

  return (
    <article className="group overflow-hidden rounded-[26px] border border-[#eee5da] bg-white shadow-[0_12px_30px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_42px_rgba(15,23,42,0.1)]">
      <div className="relative h-52 overflow-hidden">
        {pet.image ? (
          <SmartImage
            src={pet.image}
            alt={pet.name || 'Pet'}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#fff6ea_0%,#eef8f1_100%)] p-6 text-center">
            <div>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#ff8a1c] shadow-sm">
                <PawIcon className="h-7 w-7" />
              </div>
              <p className="mt-3 text-sm font-bold text-[#374151]">No photo yet</p>
              <p className="mt-1 text-xs text-[#8a94a2]">{pet.name || 'This pet'} was added without an image.</p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => onToggleFavorite(petId, pet)}
          className={`absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/70 shadow-sm backdrop-blur ${
            isFavorite ? 'bg-red-50 text-red-500' : 'bg-white/85 text-[#ff8a1c]'
          }`}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <HeartIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-extrabold tracking-tight text-[#1f2937]">{pet.name || 'Unknown Pet'}</h3>
            <p className="mt-1 text-sm font-medium text-[#8a94a2]">
              {pet.breed || 'Mixed Breed'}
              {pet.age ? ` | ${pet.age} yrs` : ''}
            </p>
          </div>
          <span className="rounded-full bg-[#e8f8ee] px-3 py-1 text-xs font-bold text-[#16a34a]">
            {pet.temperament || 'Friendly'}
          </span>
        </div>

        <Link
          to={`/pet-details/${petId}`}
          className="mt-5 inline-flex items-center justify-center rounded-full bg-[#ff7f18] px-4 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(249,115,22,0.24)] transition duration-300 hover:-translate-y-0.5 hover:bg-orange-500 hover:shadow-[0_16px_32px_rgba(249,115,22,0.3)]"
        >
          View Details
        </Link>
      </div>
    </article>
  )
}

function SectionHeading({ title, description, action }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-[#1f2937]">{title}</h2>
        <p className="mt-1 text-sm font-medium text-[#8a94a2]">{description}</p>
      </div>
      {action}
    </div>
  )
}

export default function Dashboard() {
  const location = useLocation()
  const { user } = useAuth()
  const { favoritePets, favoriteIds, toggleFavorite } = useFavorites()
  const [requests, setRequests] = useState([])
  const [pets, setPets] = useState([])
  const [messages, setMessages] = useState({ unreadCount: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        const [requestsRes, petsRes, messagesRes] = await Promise.all([
          adoptionService.getUserRequests(),
          petService.getPets({ limit: 12, sort: '-createdAt' }),
          messageService.getUnreadCount(),
        ])

        if (!isMounted) return

        setRequests(requestsRes.data?.data || requestsRes.data?.requests || [])
        setPets(petsRes.data?.data?.pets || petsRes.data?.pets || [])
        setMessages({ unreadCount: messagesRes.data?.data?.unreadCount || messagesRes.data?.unreadCount || 0 })
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchDashboardData()
    const interval = setInterval(fetchDashboardData, 15000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [])

  const availablePets = useMemo(() => pets.filter((pet) => !pet.adopted), [pets])
  const pendingRequests = requests.filter((request) => request.status === 'pending')
  const approvedRequests = requests.filter((request) => request.status === 'approved')

  const currentSection = (() => {
    if (location.pathname === '/dashboard/browse-pets') return 'browse'
    if (location.pathname === '/dashboard/applications') return 'applications'
    if (location.pathname === '/dashboard/saved-pets') return 'saved'
    if (location.pathname === '/dashboard/messages') return 'messages'
    if (location.pathname === '/dashboard/profile') return 'profile'
    return 'dashboard'
  })()

  const tabs = [
    { key: 'dashboard', label: 'Overview', to: '/dashboard', icon: <SparklesIcon className="h-4 w-4" /> },
    { key: 'browse', label: 'Browse Pets', to: '/dashboard/browse-pets', icon: <PawIcon className="h-4 w-4" /> },
    { key: 'applications', label: 'Applications', to: '/dashboard/applications', icon: <DocumentIcon className="h-4 w-4" /> },
    { key: 'saved', label: 'Saved Pets', to: '/dashboard/saved-pets', icon: <HeartIcon className="h-4 w-4" /> },
    { key: 'messages', label: 'Messages', to: '/dashboard/messages', icon: <ChatIcon className="h-4 w-4" /> },
    { key: 'profile', label: 'Profile', to: '/dashboard/profile', icon: <SparklesIcon className="h-4 w-4" /> },
  ]

  const stats = [
    {
      title: 'Saved Pets',
      value: favoritePets.length,
      note: 'Pets you bookmarked for later',
      icon: <HeartIcon className="h-6 w-6" />,
      iconWrap: 'bg-[#fff1f1] text-[#ef4444]',
    },
    {
      title: 'Applications',
      value: requests.length,
      note: 'Requests across your adoption journey',
      icon: <DocumentIcon className="h-6 w-6" />,
      iconWrap: 'bg-[#fff7df] text-[#e7a11a]',
    },
    {
      title: 'Pending',
      value: pendingRequests.length,
      note: 'Waiting on shelter review',
      icon: <PawIcon className="h-6 w-6" />,
      iconWrap: 'bg-[#fff2e2] text-[#ff8a1c]',
    },
    {
      title: 'Unread Messages',
      value: messages.unreadCount || 0,
      note: 'New updates from shelters',
      icon: <ChatIcon className="h-6 w-6" />,
      iconWrap: 'bg-[#eef2ff] text-[#6366f1]',
    },
  ]

  const renderMainPanel = () => {
    if (loading) {
      return (
        <DashboardPanel className="flex min-h-[280px] items-center justify-center">
          <div className="flex animate-pulse gap-2">
            <div className="h-3 w-3 rounded-full bg-orange-500"></div>
            <div className="h-3 w-3 rounded-full bg-orange-500"></div>
            <div className="h-3 w-3 rounded-full bg-orange-500"></div>
          </div>
        </DashboardPanel>
      )
    }

    if (currentSection === 'browse') {
      return (
        <DashboardPanel>
          <SectionHeading title="Browse Pets" description="Discover available pets in a cleaner, easier-to-scan layout." />
          {availablePets.length === 0 ? (
            <EmptyState title="No available pets right now" description="Check back soon for new arrivals." />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {availablePets.map((pet) => (
                <PetGridCard key={pet._id || pet.id} pet={pet} isFavorite={favoriteIds.includes(String(pet._id || pet.id))} onToggleFavorite={toggleFavorite} />
              ))}
            </div>
          )}
        </DashboardPanel>
      )
    }

    if (currentSection === 'applications') {
      return (
        <DashboardPanel>
          <SectionHeading title="My Applications" description="Track every request with clearer status labels and spacing." />
          <div className="space-y-4">
            {requests.length === 0 ? (
              <EmptyState title="No applications yet" description="Start browsing pets to submit your first adoption request." />
            ) : (
              requests.map((request) => (
                <div key={request._id} className="flex flex-col gap-4 rounded-[24px] border border-[#f1e7dc] bg-[#fffdfa] p-5 md:flex-row md:items-center md:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    {request.pet?.image ? (
                      <SmartImage src={request.pet?.image} alt={request.pet?.name || 'Pet'} className="h-16 w-16 rounded-2xl object-cover" />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#fff6ea_0%,#eef8f1_100%)] text-[#ff8a1c]">
                        <PawIcon className="h-6 w-6" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-[#1f2937]">{request.pet?.name || 'Unknown Pet'}</p>
                      <p className="mt-1 text-sm text-[#8a94a2]">
                        {request.pet?.breed || 'Pet'}
                        {request.shelter?.name ? ` | ${request.shelter.name}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${request.status === 'approved' ? 'bg-[#dcfce7] text-[#16a34a]' : request.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-[#fff7e3] text-[#e7a11a]'}`}>
                    {request.status === 'approved' ? 'Approved' : request.status === 'rejected' ? 'Rejected' : 'Pending'}
                  </span>
                </div>
              ))
            )}
          </div>
        </DashboardPanel>
      )
    }

    if (currentSection === 'saved') {
      return (
        <DashboardPanel>
          <SectionHeading title="Saved Pets" description="Your favorite pets, grouped into one focused list." />
          {favoritePets.length === 0 ? (
            <EmptyState title="No saved pets yet" description="Use the heart icon to save pets you want to revisit." />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {favoritePets.map((pet) => (
                <PetGridCard key={pet._id || pet.id} pet={pet} isFavorite={favoriteIds.includes(String(pet._id || pet.id))} onToggleFavorite={toggleFavorite} />
              ))}
            </div>
          )}
        </DashboardPanel>
      )
    }

    if (currentSection === 'messages') {
      return (
        <DashboardPanel>
          <SectionHeading title="Messages" description="Chat with shelters directly from your adoption requests." />
          <MessageCenter requests={requests} userRole="adopter" />
        </DashboardPanel>
      )
    }

    if (currentSection === 'profile') {
      return (
        <DashboardPanel>
          <SectionHeading title="Profile" description="A quick profile snapshot with a fast path to the full profile page." />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[24px] border border-[#f1e7dc] bg-[#fffdfa] p-6">
              <p className="text-sm font-semibold text-[#8a94a2]">Name</p>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-[#1f2937]">{user?.name || 'Adopter'}</p>
              <p className="mt-2 text-sm text-[#5f6b76]">{user?.email || 'No email available'}</p>
            </div>
            <div className="rounded-[24px] border border-[#f1e7dc] bg-[#fffdfa] p-6">
              <p className="text-sm font-semibold text-[#8a94a2]">Quick actions</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link to="/profile" className="inline-flex rounded-full bg-[#ff7f18] px-4 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(249,115,22,0.2)] transition duration-300 hover:-translate-y-0.5 hover:bg-orange-500">
                  Open full profile
                </Link>
                <Link to="/stories" className="inline-flex rounded-full border border-[#e5ddd2] bg-white px-4 py-2.5 text-sm font-bold text-[#4b5563] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#fff7f1]">
                  Community stories
                </Link>
              </div>
            </div>
          </div>
        </DashboardPanel>
      )
    }

    return (
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]">
        <DashboardPanel>
          <SectionHeading title="Available Pets" description="Fresh listings in a cleaner dashboard view." action={<Link to="/dashboard/browse-pets" className="text-sm font-bold text-[#ff7f18] transition duration-300 hover:text-orange-600">View all pets</Link>} />
          {availablePets.length === 0 ? (
            <EmptyState title="No pets available right now" description="Please check back soon for new companions." />
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {availablePets.slice(0, 4).map((pet) => (
                <PetGridCard key={pet._id || pet.id} pet={pet} isFavorite={favoriteIds.includes(String(pet._id || pet.id))} onToggleFavorite={toggleFavorite} />
              ))}
            </div>
          )}
        </DashboardPanel>

        <div className="space-y-6">
          <DashboardPanel>
            <SectionHeading title="My Applications" description="Recent progress from your latest requests." action={<Link to="/dashboard/applications" className="text-sm font-bold text-[#ff7f18] transition duration-300 hover:text-orange-600">View all</Link>} />
            <div className="space-y-3">
              {requests.length === 0 ? (
                <EmptyState title="No applications yet" description="Start browsing pets to submit your first request." action={<Link to="/dashboard/browse-pets" className="mt-5 inline-flex rounded-full bg-[#ff7f18] px-4 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(249,115,22,0.2)] transition duration-300 hover:-translate-y-0.5 hover:bg-orange-500">Browse pets</Link>} />
              ) : (
                requests.slice(0, 4).map((request) => (
                  <div key={request._id} className="rounded-[24px] border border-[#f1e7dc] bg-[#fffdfa] p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#1f2937]">{request.pet?.name || 'Unknown Pet'}</p>
                        <p className="mt-1 text-xs font-medium text-[#8a94a2]">{request.pet?.breed || 'Pet'}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${request.status === 'approved' ? 'bg-[#dcfce7] text-[#16a34a]' : request.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-[#fff7e3] text-[#e7a11a]'}`}>
                        {request.status === 'approved' ? 'Approved' : request.status === 'rejected' ? 'Rejected' : 'Pending'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </DashboardPanel>

          <DashboardPanel>
            <SectionHeading title="Next Steps" description="Helpful shortcuts to keep things moving." />
            <div className="space-y-3">
              {[
                { to: '/dashboard/browse-pets', title: 'Browse new pets', description: 'See fresh listings and compare your options.' },
                { to: '/dashboard/saved-pets', title: 'Review saved pets', description: 'Come back to pets you already shortlisted.' },
                { to: '/dashboard/messages', title: 'Message shelters', description: 'Keep each adoption conversation moving forward.' },
              ].map((item) => (
                <Link key={item.to} to={item.to} className="flex items-start justify-between gap-4 rounded-[24px] border border-[#f1e7dc] bg-[#fffdfa] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-[#f3c69a] hover:bg-[#fff7f1]">
                  <div>
                    <p className="text-sm font-bold text-[#1f2937]">{item.title}</p>
                    <p className="mt-1 text-sm leading-6 text-[#7b8794]">{item.description}</p>
                  </div>
                  <span className="text-lg font-bold text-[#ff7f18]">+</span>
                </Link>
              ))}
            </div>
          </DashboardPanel>
        </div>
      </div>
    )
  }

  return (
    <DashboardShell
      title={`Welcome back, ${user?.name || 'Adopter'}`}
      subtitle={currentSection === 'dashboard' ? 'Your pet picks, messages, and happy next steps all live here.' : 'Everything for your adoption journey, in one cozy spot.'}
      badge="Adopter Workspace"
      heroNote={`${approvedRequests.length} approved request${approvedRequests.length === 1 ? '' : 's'}`}
      heroAction={{ to: '/dashboard/browse-pets', label: 'Explore Pets' }}
      tabs={tabs}
      currentSection={currentSection}
      stats={stats}
    >
      {renderMainPanel()}
    </DashboardShell>
  )
}
