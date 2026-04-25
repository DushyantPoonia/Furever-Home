import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/Button'
import PetCard from '../components/PetCard'
import SmartImage from '../components/SmartImage'
import { useFavorites } from '../context/FavoritesContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { adoptionService, petService, userService } from '../services/api'
import { DEFAULT_AVATAR_PLACEHOLDER } from '../utils/placeholders'

const avatarFallback = DEFAULT_AVATAR_PLACEHOLDER

function ProfileInfoCard({ title, description, user, dashboardPath, onUserUpdated }) {
  const { showError, showSuccess } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    avatar: user?.avatar || '',
  })

  useEffect(() => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      location: user?.location || '',
      avatar: user?.avatar || '',
    })
    setAvatarPreview('')
  }, [user])

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0]

    if (!file) {
      setAvatarPreview('')
      return
    }

    if (!file.type.startsWith('image/')) {
      showError('Please upload a valid profile image.')
      e.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const value = typeof reader.result === 'string' ? reader.result : ''
      setAvatarPreview(value)
      setFormData((prev) => ({ ...prev, avatar: value }))
    }
    reader.onerror = () => {
      showError('Unable to read the selected profile image.')
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const response = await userService.updateProfile(formData)
      const updatedUser = response.data?.data || response.data?.user || response.data
      onUserUpdated(updatedUser)
      showSuccess('Profile updated successfully.')
      setIsEditing(false)
      setAvatarPreview('')
    } catch (error) {
      console.error('Failed to update profile', error)
      showError(error.response?.data?.message || 'Unable to update profile right now.')
    } finally {
      setIsSaving(false)
    }
  }

  const stats = [
    { label: 'Role', value: user?.role === 'shelter' ? 'Shelter' : 'Adopter' },
    { label: 'Email', value: user?.email || 'Not added' },
    { label: 'Phone', value: user?.phone || 'Not added' },
  ]

  return (
    <section className="rounded-[34px] border border-[#ece5d9] bg-[linear-gradient(135deg,#fff6e9_0%,#fcfaf4_48%,#ebf7ef_100%)] p-6 shadow-[0_18px_42px_rgba(15,23,42,0.06)] md:p-8">
      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
        <div className="rounded-[30px] bg-white/75 p-6 shadow-sm">
          <div className="flex flex-col items-center text-center">
            <SmartImage src={avatarPreview || user?.avatar} fallbackSrc={avatarFallback} alt={user?.name || 'User'} className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-sm" />
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1f2937]">{title}</h1>
              <p className="mt-2 text-sm leading-7 text-[#6b7280]">{description}</p>
          </div>

          <div className="mt-6 grid gap-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-[22px] border border-[#f0e8dd] bg-white px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9ca3af]">{stat.label}</p>
                <p className="mt-1 text-sm font-semibold text-[#1f2937]">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <Link to={dashboardPath}>
              <Button variant="outline" className="w-full">Open Dashboard</Button>
            </Link>
            <Link to="/browse-pets">
              <Button className="w-full">{user?.role === 'shelter' ? 'Browse Public Pets' : 'Browse Pets'}</Button>
            </Link>
          </div>
        </div>

        <div className="rounded-[30px] border border-[#eee5da] bg-white/95 p-6 shadow-[0_16px_38px_rgba(15,23,42,0.06)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[#1f2937]">Account Details</h2>
              <p className="mt-1 text-sm text-[#8a94a2]">A few details so everyone can find you faster.</p>
            </div>
            <Button
              variant={isEditing ? 'secondary' : 'outline'}
              type="button"
              onClick={() => {
                if (isEditing) {
                  setFormData({
                    name: user?.name || '',
                    email: user?.email || '',
                    phone: user?.phone || '',
                    location: user?.location || '',
                    avatar: user?.avatar || '',
                  })
                  setAvatarPreview('')
                }
                setIsEditing((prev) => !prev)
              }}
            >
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </Button>
          </div>

          <form onSubmit={handleSave} className="mt-6 grid gap-4 md:grid-cols-2">
            {isEditing && (
              <div className="md:col-span-2 grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#374151]">Profile Image URL</label>
                    <input
                      type="url"
                      value={formData.avatar}
                      onChange={(e) => {
                        setAvatarPreview('')
                        setFormData((prev) => ({ ...prev, avatar: e.target.value }))
                      }}
                      className="bubble-input"
                      placeholder="https://example.com/profile-photo.jpg"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#374151]">Upload Profile Photo</label>
                    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-[1.6rem] border border-dashed border-[#e7d8c6] bg-[#fffaf5] px-5 py-4 transition duration-300 hover:border-[#f3c69a] hover:bg-white">
                      <div>
                        <p className="text-sm font-bold text-[#374151]">Choose a profile photo</p>
                        <p className="mt-1 text-xs text-[#8a94a2]">URL or upload both work.</p>
                      </div>
                      <span className="rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[#ff7f18] shadow-sm">Upload</span>
                      <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                    </label>
                  </div>
                </div>

                <div className="rounded-[1.8rem] border border-[#eee5da] bg-[linear-gradient(180deg,#fffdf9_0%,#fff7f1_100%)] p-4 shadow-[0_12px_26px_rgba(15,23,42,0.05)]">
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#9ca3af]">Preview</p>
                  <div className="mt-4 flex justify-center rounded-[1.5rem] border border-[#f2e8dc] bg-white px-6 py-8">
                    <SmartImage src={avatarPreview || formData.avatar} fallbackSrc={avatarFallback} alt="Profile preview" className="h-24 w-24 rounded-full object-cover shadow-sm" />
                  </div>
                </div>
              </div>
            )}

            {[
              { label: 'Name', name: 'name', type: 'text', disabled: !isEditing },
              { label: 'Email', name: 'email', type: 'email', disabled: true },
              { label: 'Phone', name: 'phone', type: 'tel', disabled: !isEditing },
              { label: 'Location', name: 'location', type: 'text', disabled: !isEditing },
            ].map((field) => (
              <div key={field.name}>
                <label className="mb-2 block text-sm font-semibold text-[#374151]">{field.label}</label>
                <input
                  type={field.type}
                  value={formData[field.name]}
                  onChange={(e) => setFormData((prev) => ({ ...prev, [field.name]: e.target.value }))}
                  className="bubble-input"
                  disabled={field.disabled}
                />
              </div>
            ))}

            {isEditing && (
              <div className="md:col-span-2">
                <Button type="submit" className="w-full" disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  )
}

function AdopterProfile({ user, onUserUpdated }) {
  const { favoritePets, isLoaded } = useFavorites()
  const [requests, setRequests] = useState([])
  const [loadingRequests, setLoadingRequests] = useState(true)

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const response = await adoptionService.getUserRequests()
        setRequests(response.data?.requests || response.data?.data || [])
      } catch (error) {
        console.error('Failed to fetch requests', error)
      } finally {
        setLoadingRequests(false)
      }
    }

    fetchRequests()
  }, [])

  return (
    <div className="space-y-10">
      <ProfileInfoCard
        title="My Profile"
        description="Your favorites, requests, and details in one cozy place."
        user={user}
        dashboardPath="/dashboard"
        onUserUpdated={onUserUpdated}
      />

      <section className="rounded-[30px] border border-[#eee5da] bg-white p-6 shadow-[0_16px_38px_rgba(15,23,42,0.06)]">
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#1f2937]">Saved Favorites</h2>
          <p className="mt-1 text-sm text-[#8a94a2]">Pets you love are collected here so you can compare them later.</p>
        </div>

        {!isLoaded ? (
          <div className="py-12 text-center text-gray-500">Loading your favorites...</div>
        ) : favoritePets.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-[#ecdcca] bg-[#fffaf5] px-5 py-12 text-center">
            <p className="text-lg font-bold text-[#1f2937]">No favorite pets yet</p>
            <p className="mt-2 text-sm leading-7 text-[#7b8794]">Tap the heart icon on any pet card to save it here.</p>
            <Link to="/browse-pets" className="mt-5 inline-flex">
              <Button>Explore Pets</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoritePets.map((pet, index) => (
              <PetCard key={pet._id || pet.id} pet={pet} index={index} />
            ))}
          </div>
        )}
      </section>

      <section className="rounded-[30px] border border-[#eee5da] bg-white p-6 shadow-[0_16px_38px_rgba(15,23,42,0.06)]">
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#1f2937]">My Adoption Requests</h2>
          <p className="mt-1 text-sm text-[#8a94a2]">Track the latest updates from shelters and revisit the pets you applied for.</p>
        </div>

        {loadingRequests ? (
          <div className="py-12 text-center text-gray-500">Loading your requests...</div>
        ) : requests.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-[#ecdcca] bg-[#fffaf5] px-5 py-12 text-center">
            <p className="text-lg font-bold text-[#1f2937]">No adoption requests yet</p>
            <p className="mt-2 text-sm leading-7 text-[#7b8794]">Start browsing pets to send your first request.</p>
            <Link to="/browse-pets" className="mt-5 inline-flex">
              <Button>Find a Pet</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <div key={request._id} className="bg-[#fffdfa] border border-[#f1e7dc] p-5 rounded-[24px] flex flex-col md:flex-row items-center gap-5">
                <SmartImage
                  src={request.pet?.image}
                  fallbackSrc="https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=150&q=80"
                  alt={request.pet?.name || 'Pet'}
                  className="w-24 h-24 rounded-2xl object-cover bg-gray-200"
                />
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{request.pet?.name || 'Unknown Pet'}</h3>
                  <p className="text-gray-500 mb-2">Shelter: {request.shelter?.name || 'Unknown Shelter'}</p>
                  <p className="text-sm text-gray-400">Requested on: {new Date(request.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-bold capitalize ${
                  request.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                  request.status === 'approved' ? 'bg-green-100 text-green-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {request.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function ShelterProfile({ user, onUserUpdated }) {
  const [pets, setPets] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [petsRes, reqRes] = await Promise.all([
          petService.getPets({ owner: user?.id || user?._id }),
          adoptionService.getShelterRequests(),
        ])

        setPets(petsRes.data?.data?.pets || petsRes.data?.pets || [])
        setRequests(reqRes.data?.requests || reqRes.data?.data?.requests || reqRes.data?.data || [])
      } catch (error) {
        console.error('Failed to fetch shelter data:', error)
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      fetchData()
    }
  }, [user])

  const adoptedPetsCount = pets.filter((pet) => pet.adopted).length
  const pendingRequestsCount = requests.filter((request) => request.status === 'pending').length

  const summaryCards = useMemo(() => [
    { label: 'Total Pets', value: pets.length },
    { label: 'Adopted Pets', value: adoptedPetsCount },
    { label: 'Pending Requests', value: pendingRequestsCount },
  ], [pets.length, adoptedPetsCount, pendingRequestsCount])

  return (
    <div className="space-y-10">
      <ProfileInfoCard
        title="Shelter Profile"
        description="Your shelter details and pet updates, all tucked in neatly."
        user={user}
        dashboardPath="/shelter-dashboard"
        onUserUpdated={onUserUpdated}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {summaryCards.map((card) => (
          <div key={card.label} className="rounded-[28px] border border-[#eee5da] bg-white p-6 shadow-[0_16px_38px_rgba(15,23,42,0.06)]">
            <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-[#9ca3af]">{card.label}</h3>
            <p className="mt-3 text-3xl font-extrabold text-[#1f2937]">{card.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-[30px] border border-[#eee5da] bg-white p-6 shadow-[0_16px_38px_rgba(15,23,42,0.06)]">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#1f2937]">My Pets</h2>
            <p className="mt-1 text-sm text-[#8a94a2]">A quick view of the pets currently listed under your shelter.</p>
          </div>
          <Link to="/add-pet">
            <Button variant="secondary">Add Pet</Button>
          </Link>
        </div>

        {loading ? (
          <div className="animate-pulse flex gap-4 overflow-hidden">
            <div className="w-64 h-80 bg-gray-200 rounded-3xl"></div>
            <div className="w-64 h-80 bg-gray-200 rounded-3xl"></div>
            <div className="w-64 h-80 bg-gray-200 rounded-3xl"></div>
          </div>
        ) : pets.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-[#ecdcca] bg-[#fffaf5] px-5 py-12 text-center">
            <p className="text-lg font-bold text-[#1f2937]">No pets added yet</p>
            <p className="mt-2 text-sm leading-7 text-[#7b8794]">Add your first pet to start receiving adoption requests.</p>
            <Link to="/add-pet" className="mt-5 inline-flex">
              <Button>Add Your First Pet</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {pets.map((pet, idx) => (
              <PetCard key={pet._id || pet.id} pet={pet} index={idx} showActions />
            ))}
          </div>
        )}
      </section>

      <section className="rounded-[30px] border border-[#eee5da] bg-white p-6 shadow-[0_16px_38px_rgba(15,23,42,0.06)]">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#1f2937]">Recent Requests</h2>
            <p className="mt-1 text-sm text-[#8a94a2]">The latest requests from adopters interested in your pets.</p>
          </div>
          <Link to="/shelter-dashboard/requests">
            <Button variant="outline">View All</Button>
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="h-20 bg-gray-200 rounded-2xl animate-pulse"></div>
            <div className="h-20 bg-gray-200 rounded-2xl animate-pulse"></div>
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-[#ecdcca] bg-[#fffaf5] px-5 py-12 text-center">
            <p className="text-lg font-bold text-[#1f2937]">No requests received yet</p>
            <p className="mt-2 text-sm leading-7 text-[#7b8794]">Once adopters start applying, their requests will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {requests.slice(0, 3).map((request) => (
              <div key={request._id} className="bg-[#fffdfa] border border-[#f1e7dc] p-5 rounded-[24px] shadow-sm flex items-center gap-4">
                <SmartImage
                  src={request.pet?.image}
                  fallbackSrc="https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=150&q=80"
                  className="w-16 h-16 rounded-xl object-cover bg-gray-100 border border-gray-50"
                  alt={request.pet?.name || 'Pet'}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold text-gray-900 truncate">{request.pet?.name || 'Unknown Pet'}</p>
                  <p className="text-sm font-medium text-gray-500 truncate mb-2">By {request.user?.name || 'Unknown User'}</p>
                  <span className={`inline-block px-3 py-1 text-[11px] font-bold rounded-full uppercase tracking-wider ${
                    request.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                    request.status === 'approved' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {request.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default function Profile() {
  const { user, updateUser } = useAuth()

  if (!user) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-pulse flex gap-2">
          <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
          <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
          <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
        </div>
      </div>
    )
  }

  return user.role === 'shelter'
    ? <ShelterProfile user={user} onUserUpdated={updateUser} />
    : <AdopterProfile user={user} onUserUpdated={updateUser} />
}
