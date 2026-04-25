import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import DashboardShell, { DashboardPanel } from '../components/dashboard/DashboardShell'
import MessageCenter from '../components/dashboard/MessageCenter'
import ConfirmDialog from '../components/ConfirmDialog'
import SmartImage from '../components/SmartImage'
import { adoptionService, messageService, notificationService, petService } from '../services/api'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import { DEFAULT_AVATAR_PLACEHOLDER } from '../utils/placeholders'

const requestAvatarFallback = DEFAULT_AVATAR_PLACEHOLDER

function PawIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="currentColor">
      <ellipse cx="20" cy="18.5" rx="6.2" ry="9.1" transform="rotate(-26 20 18.5)"></ellipse>
      <ellipse cx="33" cy="14" rx="6.6" ry="9.8" transform="rotate(-4 33 14)"></ellipse>
      <ellipse cx="46.5" cy="19" rx="6.1" ry="8.9" transform="rotate(22 46.5 19)"></ellipse>
      <ellipse cx="14.5" cy="33.5" rx="5.8" ry="8.1" transform="rotate(-16 14.5 33.5)"></ellipse>
      <path d="M31.8 28.6c-9.4 0-16.9 7.6-16.9 18.2 0 6.1 3.9 10.9 10.7 10.9 3.7 0 5.5-1.6 5.5-1.6s1.9 1.6 5.9 1.6c6.8 0 11.7-4.9 11.7-11.2 0-10.5-7.8-17.9-16.9-17.9Z"></path>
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

function PlusIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v14m7-7H5" />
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

export default function ShelterDashboard() {
  const location = useLocation()
  const { showSuccess, showError } = useToast()
  const { user, logout } = useAuth()
  const [pets, setPets] = useState([])
  const [requests, setRequests] = useState([])
  const [messages, setMessages] = useState({ unreadCount: 0 })
  const [notifications, setNotifications] = useState({ unreadCount: 0 })
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const pendingRequestsCount = requests.filter((request) => request.status === 'pending').length
  const approvedRequestsCount = requests.filter((request) => request.status === 'approved').length

  const shelterSummary = useMemo(() => {
    const locationName = user?.location || pets.find((pet) => pet.location)?.location || 'Jaipur, Rajasthan'
    const memberSince = user?.createdAt
      ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
      : 'Jan 2024'

    return {
      name: user?.name || 'Paw Haven Shelter',
      location: locationName,
      memberSince,
    }
  }, [pets, user])

  useEffect(() => {
    if (user?.id || user?._id) {
      fetchDashboardData()
    }
  }, [user?.id, user?._id])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const [petsRes, reqRes, msgRes, notifRes] = await Promise.all([
        petService.getPets({ owner: user?.id || user?._id }),
        adoptionService.getShelterRequests(),
        messageService.getUnreadCount(),
        notificationService.getUnreadCount(),
      ])

      setPets(petsRes.data?.data?.pets || petsRes.data?.pets || [])
      setRequests(reqRes.data?.data?.requests || reqRes.data?.requests || reqRes.data?.data || [])
      setMessages({ unreadCount: msgRes.data?.data?.unreadCount || msgRes.data?.unreadCount || 0 })
      setNotifications({ unreadCount: notifRes.data?.data?.unreadCount || notifRes.data?.unreadCount || 0 })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      showError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (requestId, status) => {
    setUpdatingId(requestId)
    try {
      await adoptionService.updateRequestStatus(requestId, status)
      setRequests((prev) => prev.map((req) => (req._id === requestId ? { ...req, status } : req)))
      showSuccess(`Request ${status} successfully.`)
    } catch (error) {
      console.error('Error updating request status:', error)
      showError(error.response?.data?.message || 'Failed to update request status')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleDeletePet = async () => {
    if (!deleteTarget) return

    try {
      await petService.delete(deleteTarget._id)
      setPets((prev) => prev.filter((pet) => String(pet._id) !== String(deleteTarget._id)))
      showSuccess('Pet deleted successfully.')
      setDeleteTarget(null)
    } catch (error) {
      console.error('Error deleting pet:', error)
      showError(error.response?.data?.message || 'Failed to delete pet')
    }
  }

  const handleToggleAdopted = async (pet) => {
    try {
      await petService.update(pet._id, { adopted: !pet.adopted })
      setPets((prev) => prev.map((item) => (item._id === pet._id ? { ...item, adopted: !item.adopted } : item)))
      showSuccess(`Pet marked as ${pet.adopted ? 'available' : 'adopted'}.`)
    } catch (error) {
      console.error('Error updating pet status:', error)
      showError(error.response?.data?.message || 'Failed to update pet status')
    }
  }

  const handleLogout = () => {
    logout()
  }

  const currentSection = (() => {
    if (location.pathname === '/shelter-dashboard/my-pets') return 'pets'
    if (location.pathname === '/shelter-dashboard/requests') return 'requests'
    if (location.pathname === '/shelter-dashboard/messages') return 'messages'
    if (location.pathname === '/shelter-dashboard/profile') return 'profile'
    return 'dashboard'
  })()

  const tabs = [
    { key: 'dashboard', label: 'Overview', to: '/shelter-dashboard', icon: <PawIcon className="h-4 w-4" /> },
    { key: 'pets', label: 'My Pets', to: '/shelter-dashboard/my-pets', icon: <DocumentIcon className="h-4 w-4" /> },
    { key: 'requests', label: 'Requests', to: '/shelter-dashboard/requests', icon: <PawIcon className="h-4 w-4" /> },
    { key: 'messages', label: 'Messages', to: '/shelter-dashboard/messages', icon: <ChatIcon className="h-4 w-4" /> },
    { key: 'profile', label: 'Profile', to: '/shelter-dashboard/profile', icon: <PawIcon className="h-4 w-4" /> },
  ]

  const stats = [
    { title: 'Total Pets', value: pets.length, note: 'All listings under your shelter', icon: <PawIcon className="h-6 w-6" />, iconWrap: 'bg-[#fff2e2] text-[#ff8a1c]' },
    { title: 'Pending Requests', value: pendingRequestsCount, note: 'Awaiting your response', icon: <DocumentIcon className="h-6 w-6" />, iconWrap: 'bg-[#fff7df] text-[#e7a11a]' },
    { title: 'Approved', value: approvedRequestsCount, note: 'Successful approvals so far', icon: <PawIcon className="h-6 w-6" />, iconWrap: 'bg-[#e8f8ee] text-[#16a34a]' },
    { title: 'Unread Updates', value: (messages.unreadCount || 0) + (notifications.unreadCount || 0), note: 'Messages and notifications combined', icon: <ChatIcon className="h-6 w-6" />, iconWrap: 'bg-[#eef2ff] text-[#6366f1]' },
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

    if (currentSection === 'pets') {
      return (
        <DashboardPanel>
          <SectionHeading title="My Pets" description="Manage all shelter listings with cleaner cards and clearer actions." action={<Link to="/add-pet" className="inline-flex items-center gap-2 rounded-full bg-[#ff7f18] px-4 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(249,115,22,0.24)] transition duration-300 hover:-translate-y-0.5 hover:bg-orange-500"><PlusIcon className="h-4 w-4" />Add Pet</Link>} />
          {pets.length === 0 ? (
            <EmptyState title="No pets added yet" description="Add your first pet to start receiving adoption requests." action={<Link to="/add-pet" className="mt-5 inline-flex rounded-full bg-[#ff7f18] px-4 py-2.5 text-sm font-bold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-orange-500">Add your first pet</Link>} />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {pets.map((pet) => (
                <article key={pet._id} className="overflow-hidden rounded-[26px] border border-[#eee5da] bg-white shadow-[0_12px_30px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_42px_rgba(15,23,42,0.1)]">
                  <div className="relative h-52 overflow-hidden">
                    {pet.image ? (
                      <SmartImage src={pet.image} alt={pet.name || 'Pet'} className="h-full w-full object-cover transition duration-500 hover:scale-105" />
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
                    <button type="button" onClick={() => handleToggleAdopted(pet)} className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ${pet.adopted ? 'bg-[#e0e7ff] text-[#4f46e5]' : 'bg-[#dcfce7] text-[#16a34a]'}`}>
                      {pet.adopted ? 'Adopted' : 'Available'}
                    </button>
                  </div>
                  <div className="p-5">
                    <h3 className="text-xl font-extrabold tracking-tight text-[#1f2937]">{pet.name || 'Unknown Pet'}</h3>
                    <p className="mt-1 text-sm text-[#8a94a2]">
                      {pet.breed || 'Mixed Breed'}
                      {pet.age ? ` | ${pet.age} yrs` : ''}
                    </p>
                    <div className="mt-5 flex items-center gap-3">
                      <button type="button" onClick={() => navigate(`/edit-pet/${pet._id}`)} className="rounded-full border border-[#e5ddd2] bg-white px-4 py-2 text-sm font-bold text-[#374151] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#fff7f1]">Edit</button>
                      <button type="button" onClick={() => setDeleteTarget(pet)} className="rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-red-600 transition duration-300 hover:-translate-y-0.5 hover:bg-red-100">Delete</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </DashboardPanel>
      )
    }

    if (currentSection === 'requests') {
      return (
        <DashboardPanel>
          <SectionHeading title="Requests" description="Review incoming requests in a more organized approval queue." />
          <div className="space-y-4">
            {requests.length === 0 ? (
              <EmptyState title="No requests yet" description="Incoming adoption requests will appear here." />
            ) : (
              requests.map((request) => (
                <div key={request._id} className="rounded-[24px] border border-[#f1e7dc] bg-[#fffdfa] p-5">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                      <SmartImage src={request.user?.avatar} fallbackSrc={requestAvatarFallback} alt={request.user?.name || 'User'} className="h-12 w-12 rounded-full object-cover" />
                      <div className="min-w-0">
                        <p className="truncate text-base font-bold text-[#1f2937]">{request.user?.name || 'Unknown User'}</p>
                        <p className="mt-1 text-sm text-[#8a94a2]">Interested in {request.pet?.name || 'Unknown Pet'}</p>
                        <p className="mt-2 text-xs font-medium text-[#9ca3af]">{new Date(request.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-3 md:items-end">
                      <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${request.status === 'approved' ? 'bg-[#dcfce7] text-[#16a34a]' : request.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-[#fff7e3] text-[#e7a11a]'}`}>
                        {request.status === 'approved' ? 'Approved' : request.status === 'rejected' ? 'Rejected' : 'Pending'}
                      </span>

                      {request.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => handleStatusUpdate(request._id, 'approved')} disabled={updatingId === request._id} className="rounded-full bg-[#e7f7ec] px-4 py-2 text-sm font-bold text-[#16a34a] transition duration-300 hover:-translate-y-0.5 hover:bg-[#d8f1e0] disabled:transform-none">Approve</button>
                          <button type="button" onClick={() => handleStatusUpdate(request._id, 'rejected')} disabled={updatingId === request._id} className="rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-red-600 transition duration-300 hover:-translate-y-0.5 hover:bg-red-100 disabled:transform-none">Reject</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </DashboardPanel>
      )
    }

    if (currentSection === 'messages') {
      return (
        <DashboardPanel>
          <SectionHeading title="Messages" description="Chat with adopters directly around each adoption request." />
          <MessageCenter requests={requests} userRole="shelter" />
        </DashboardPanel>
      )
    }

    if (currentSection === 'profile') {
      return (
        <DashboardPanel>
          <SectionHeading title="Shelter Profile" description="The essentials of your shelter account, arranged for easier reading." />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[24px] border border-[#f1e7dc] bg-[#fffdfa] p-6">
              <p className="text-sm font-semibold text-[#8a94a2]">Shelter Name</p>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-[#1f2937]">{shelterSummary.name}</p>
              <p className="mt-2 text-sm text-[#5f6b76]">{shelterSummary.location}</p>
              <p className="mt-2 text-sm text-[#5f6b76]">Member since {shelterSummary.memberSince}</p>
            </div>
            <div className="rounded-[24px] border border-[#f1e7dc] bg-[#fffdfa] p-6">
              <p className="text-sm font-semibold text-[#8a94a2]">Quick actions</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link to="/profile" className="inline-flex rounded-full bg-[#ff7f18] px-4 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(249,115,22,0.2)] transition duration-300 hover:-translate-y-0.5 hover:bg-orange-500">Open full profile</Link>
                <Link to="/add-pet" className="inline-flex rounded-full border border-[#e5ddd2] bg-white px-4 py-2.5 text-sm font-bold text-[#4b5563] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#fff7f1]">Add new pet</Link>
                <button type="button" onClick={handleLogout} className="inline-flex rounded-full bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 transition duration-300 hover:-translate-y-0.5 hover:bg-red-100">Logout</button>
              </div>
            </div>
          </div>
        </DashboardPanel>
      )
    }

    return (
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.95fr)]">
        <DashboardPanel>
          <SectionHeading title="My Pets" description="Your most recent listings, without the old isolated dashboard shell." action={<Link to="/shelter-dashboard/my-pets" className="text-sm font-bold text-[#ff7f18] transition duration-300 hover:text-orange-600">View all pets</Link>} />
          {pets.length === 0 ? (
            <EmptyState title="No pets listed yet" description="Add your first pet to start receiving requests from adopters." action={<Link to="/add-pet" className="mt-5 inline-flex rounded-full bg-[#ff7f18] px-4 py-2.5 text-sm font-bold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-orange-500">Add pet</Link>} />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {pets.slice(0, 3).map((pet) => (
                <article key={pet._id} className="overflow-hidden rounded-[26px] border border-[#eee5da] bg-white shadow-[0_12px_30px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_42px_rgba(15,23,42,0.1)]">
                  <div className="relative h-52 overflow-hidden">
                    {pet.image ? (
                      <SmartImage src={pet.image} alt={pet.name || 'Pet'} className="h-full w-full object-cover" />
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
                    <button type="button" onClick={() => handleToggleAdopted(pet)} className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ${pet.adopted ? 'bg-[#e0e7ff] text-[#4f46e5]' : 'bg-[#dcfce7] text-[#16a34a]'}`}>
                      {pet.adopted ? 'Adopted' : 'Available'}
                    </button>
                  </div>
                  <div className="p-5">
                    <h3 className="text-xl font-extrabold tracking-tight text-[#1f2937]">{pet.name || 'Unknown Pet'}</h3>
                    <p className="mt-1 text-sm text-[#8a94a2]">
                      {pet.breed || 'Mixed Breed'}
                      {pet.age ? ` | ${pet.age} yrs` : ''}
                    </p>
                    <div className="mt-5 flex items-center gap-3">
                      <button type="button" onClick={() => navigate(`/edit-pet/${pet._id}`)} className="rounded-full border border-[#e5ddd2] bg-white px-4 py-2 text-sm font-bold text-[#374151] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#fff7f1]">Edit</button>
                      <button type="button" onClick={() => setDeleteTarget(pet)} className="rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-red-600 transition duration-300 hover:-translate-y-0.5 hover:bg-red-100">Delete</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </DashboardPanel>

        <div className="space-y-6">
          <DashboardPanel>
            <SectionHeading title="Shelter Summary" description="A compact snapshot of your account." />
            <div className="space-y-4 text-sm text-[#5f6b76]">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9ca3af]">Shelter</p>
                <p className="mt-1 text-base font-bold text-[#1f2937]">{shelterSummary.name}</p>
              </div>
              <div className="border-t border-[#f1e7dc] pt-4">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9ca3af]">Location</p>
                <p className="mt-1">{shelterSummary.location}</p>
              </div>
              <div className="border-t border-[#f1e7dc] pt-4">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9ca3af]">Member Since</p>
                <p className="mt-1">{shelterSummary.memberSince}</p>
              </div>
            </div>
          </DashboardPanel>

          <DashboardPanel>
            <SectionHeading title="Recent Requests" description="Latest adoption interest from adopters." action={<Link to="/shelter-dashboard/requests" className="text-sm font-bold text-[#ff7f18] transition duration-300 hover:text-orange-600">View all</Link>} />
            <div className="space-y-3">
              {requests.slice(0, 3).length === 0 ? (
                <EmptyState title="No requests yet" description="Incoming requests will appear here." />
              ) : (
                requests.slice(0, 3).map((request) => (
                  <div key={request._id} className="rounded-[24px] border border-[#f1e7dc] bg-[#fffdfa] p-4">
                    <div className="flex items-start gap-3">
                      <SmartImage src={request.user?.avatar} fallbackSrc={requestAvatarFallback} alt={request.user?.name || 'User'} className="h-11 w-11 rounded-full object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#1f2937]">{request.user?.name || 'Unknown User'}</p>
                        <p className="mt-1 text-xs text-[#8a94a2]">Interested in {request.pet?.name || 'Unknown Pet'}</p>
                        <div className="mt-3 flex items-center justify-between gap-3">
                          <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${request.status === 'approved' ? 'bg-[#dcfce7] text-[#16a34a]' : request.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-[#fff7e3] text-[#e7a11a]'}`}>
                            {request.status === 'approved' ? 'Approved' : request.status === 'rejected' ? 'Rejected' : 'Pending'}
                          </span>
                          <span className="text-[11px] font-medium text-[#9ca3af]">{new Date(request.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </DashboardPanel>
        </div>
      </div>
    )
  }

  return (
    <>
      <DashboardShell
        title={`Welcome back, ${user?.name || 'Shelter'}`}
        subtitle={currentSection === 'dashboard' ? 'Your pets, requests, and shelter updates are all gathered here.' : 'Manage every little shelter task from one calm workspace.'}
        badge="Shelter Workspace"
        heroNote={`${pendingRequestsCount} pending request${pendingRequestsCount === 1 ? '' : 's'}`}
        heroAction={{ to: '/add-pet', label: 'Add New Pet' }}
        tabs={tabs}
        currentSection={currentSection}
        stats={stats}
      >
        {renderMainPanel()}
      </DashboardShell>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete this pet?"
        description={`This will remove ${deleteTarget?.name || 'this pet'} from your shelter listings. You can keep it by cancelling now.`}
        confirmLabel="Delete Pet"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeletePet}
      />
    </>
  )
}
