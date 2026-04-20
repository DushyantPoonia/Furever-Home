import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import PetCard from '../components/PetCard'
import { useFavorites } from '../context/FavoritesContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { adoptionService, petService, userService } from '../services/api'

function ProfileDetailsCard({ title, user, dashboardPath, allowInlineEdit = false, onUserUpdated }) {
  const { showError, showSuccess } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  })

  useEffect(() => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    })
  }, [user])

  const handleSave = async (e) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const response = await userService.updateProfile(formData)
      const updatedUser = response.data?.data || response.data?.user || response.data
      onUserUpdated(updatedUser)
      showSuccess('Profile updated successfully.')
      setIsEditing(false)
    } catch (error) {
      console.error('Failed to update profile', error)
      showError(error.response?.data?.message || 'Unable to update profile right now.')
    } finally {
      setIsSaving(false)
    }
  }

  const renderInput = (label, name, type = 'text', disabled = false) => (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
      <input
        type={type}
        value={formData[name]}
        onChange={(e) => setFormData((prev) => ({ ...prev, [name]: e.target.value }))}
        className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige disabled:opacity-70"
        disabled={disabled}
        readOnly={disabled}
      />
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">{title}</h1>
        {allowInlineEdit && (
          <Button
            variant={isEditing ? 'secondary' : 'outline'}
            type="button"
            onClick={() => {
              if (isEditing) {
                setFormData({
                  name: user?.name || '',
                  email: user?.email || '',
                  phone: user?.phone || '',
                })
              }
              setIsEditing((prev) => !prev)
            }}
          >
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </Button>
        )}
      </div>

      <Card>
        <h2 className="text-2xl font-bold mb-6">User Information</h2>
        <form onSubmit={handleSave} className="space-y-4">
          {renderInput('Name', 'name', 'text', !isEditing)}
          {renderInput('Email', 'email', 'email', true)}
          {renderInput('Phone', 'phone', 'tel', !isEditing)}

          {isEditing && (
            <Button type="submit" className="w-full" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          )}
        </form>
      </Card>

      <Card>
        <h2 className="text-2xl font-bold mb-4">Account Actions</h2>
        <div className="flex gap-4 flex-wrap">
          <Link to={dashboardPath}>
            <Button variant="secondary">Go to Dashboard</Button>
          </Link>
          <Link to="/browse-pets">
            <Button variant="outline">Browse Pets</Button>
          </Link>
        </div>
      </Card>
    </div>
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
    <div className="space-y-8">
      <ProfileDetailsCard title="My Profile" user={user} dashboardPath="/dashboard" onUserUpdated={onUserUpdated} />

      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center text-xl text-red-500">
            Favorite
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Saved Favorites</h2>
            <p className="text-gray-500">Pets you like are saved here in your profile.</p>
          </div>
        </div>

        {!isLoaded ? (
          <Card className="text-center py-12">
            <p className="text-gray-500">Loading your favorites...</p>
          </Card>
        ) : favoritePets.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-gray-500 text-lg mb-4">No favorite pets yet. Tap the heart icon on any pet card to save it here.</p>
            <Link to="/browse-pets">
              <Button>Explore Pets</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {favoritePets.map((pet, index) => (
              <PetCard key={pet._id || pet.id} pet={pet} index={index} />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-xl">
            Requests
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">My Adoption Requests</h2>
            <p className="text-gray-500">Track the status of your pet adoption applications.</p>
          </div>
        </div>

        {loadingRequests ? (
          <Card className="text-center py-12">
            <p className="text-gray-500">Loading your requests...</p>
          </Card>
        ) : requests.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-gray-500 text-lg mb-4">You haven&apos;t submitted any adoption requests yet.</p>
            <Link to="/browse-pets">
              <Button>Find a Pet to Adopt</Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => (
              <div key={req._id} className="bg-white border border-gray-100 p-6 rounded-[2rem] shadow-sm flex flex-col md:flex-row items-center gap-6">
                <img
                  src={req.pet?.image || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=150&q=80'}
                  alt={req.pet?.name || 'Pet'}
                  className="w-24 h-24 rounded-2xl object-cover bg-gray-200"
                />
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{req.pet?.name || 'Unknown Pet'}</h3>
                  <p className="text-gray-500 mb-2">Shelter: {req.shelter?.name || 'Unknown Shelter'}</p>
                  <p className="text-sm text-gray-400">Requested on: {new Date(req.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center">
                  <span className={`px-4 py-2 rounded-full text-sm font-bold capitalize ${
                    req.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                    req.status === 'approved' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {req.status}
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

function ShelterProfile({ user, onUserUpdated }) {
  const [pets, setPets] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [petsRes, reqRes] = await Promise.all([
          petService.getPets({ owner: user?.id || user?._id }),
          adoptionService.getShelterRequests()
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

  const handlePetDeleted = (petId) => {
    setPets((current) => current.filter((pet) => String(pet._id || pet.id) !== String(petId)))
  }

  const handlePetUpdated = (petId, updatedPet) => {
    setPets((current) =>
      current.map((pet) => String(pet._id || pet.id) === String(petId) ? updatedPet : pet)
    )
  }

  return (
    <div className="space-y-8">
      <ProfileDetailsCard
        title="Shelter Profile"
        user={user}
        dashboardPath="/shelter-dashboard"
        allowInlineEdit
        onUserUpdated={onUserUpdated}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-gray-100 rounded-[1.5rem] p-6 shadow-sm">
          <h3 className="text-gray-500 font-bold text-sm mb-1">Total Pets</h3>
          <p className="text-2xl font-extrabold text-gray-900">{pets.length}</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-[1.5rem] p-6 shadow-sm">
          <h3 className="text-gray-500 font-bold text-sm mb-1">Adopted Pets</h3>
          <p className="text-2xl font-extrabold text-gray-900">{adoptedPetsCount}</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-[1.5rem] p-6 shadow-sm">
          <h3 className="text-gray-500 font-bold text-sm mb-1">Pending Requests</h3>
          <p className="text-2xl font-extrabold text-gray-900">{pendingRequestsCount}</p>
        </div>
      </div>

      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-extrabold text-gray-900">My Pets</h2>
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
          <div className="bg-white border border-gray-100 rounded-[2rem] text-center py-12 shadow-sm">
            <p className="text-gray-500 font-medium text-lg mb-4">No pets added yet.</p>
            <Link to="/add-pet">
              <Button>Add Your First Pet</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {pets.map((pet, idx) => (
              <PetCard
                key={pet._id || pet.id}
                pet={pet}
                index={idx}
                showActions
                onPetDeleted={handlePetDeleted}
                onPetUpdated={handlePetUpdated}
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-extrabold text-gray-900">Recent Requests</h2>
          <Link to="/shelter-dashboard">
            <Button variant="outline">View All</Button>
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="h-20 bg-gray-200 rounded-2xl animate-pulse"></div>
            <div className="h-20 bg-gray-200 rounded-2xl animate-pulse"></div>
          </div>
        ) : requests.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-[2rem] text-center py-12 shadow-sm">
            <p className="text-gray-500 font-medium text-lg">No requests received yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {requests.slice(0, 3).map((req) => (
              <div key={req._id} className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                <img
                  src={req.pet?.image || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=150&q=80'}
                  className="w-16 h-16 rounded-xl object-cover bg-gray-100 border border-gray-50"
                  alt={req.pet?.name || 'Pet'}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold text-gray-900 truncate">{req.pet?.name || 'Unknown Pet'}</p>
                  <p className="text-sm font-medium text-gray-500 truncate mb-2">By {req.user?.name || 'Unknown User'}</p>
                  <span className={`inline-block px-3 py-1 text-[11px] font-bold rounded-full uppercase tracking-wider ${
                    req.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                    req.status === 'approved' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {req.status}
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
          <div className="w-3 h-3 bg-orange-500 rounded-full animation-delay-200"></div>
          <div className="w-3 h-3 bg-orange-500 rounded-full animation-delay-400"></div>
        </div>
      </div>
    )
  }

  return user.role === 'shelter'
    ? <ShelterProfile user={user} onUserUpdated={updateUser} />
    : <AdopterProfile user={user} onUserUpdated={updateUser} />
}
