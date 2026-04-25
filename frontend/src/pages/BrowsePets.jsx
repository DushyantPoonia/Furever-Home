import { useEffect, useState } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import PetCard from '../components/PetCard'
import { petService } from '../services/api'

export default function BrowsePets() {
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterBreed, setFilterBreed] = useState('')
  const [filterLocation, setFilterLocation] = useState('')
  const [sortBy, setSortBy] = useState('-createdAt')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const fetchPets = async (page = 1) => {
    setLoading(true)
    try {
      const params = {
        page,
        limit: 12,
        search: searchTerm,
        type: filterType !== 'all' ? filterType : undefined,
        breed: filterBreed,
        location: filterLocation,
        sort: sortBy,
      }

      const response = await petService.getPets(params)
      const backendPets = response.data?.data?.pets || response.data?.pets || []
      const pagination = response.data?.data?.pagination || response.data?.pagination || {}

      setPets(backendPets)
      setTotalPages(pagination.pages || 1)
      setCurrentPage(page)
    } catch (error) {
      console.error('Error fetching pets:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchPets(1)
  }

  useEffect(() => {
    fetchPets()
  }, [])

  const handlePageChange = (page) => {
    fetchPets(page)
  }

  return (
    <div className="space-y-8">
      <Card className="pattern-hearts relative overflow-hidden border border-[#eee5da] bg-[linear-gradient(135deg,#fff6ea_0%,#fcfaf4_48%,#ebf8f0_100%)] p-12 text-[#1f2937]">
        <div className="pointer-events-none absolute inset-0 pattern-paws opacity-20"></div>
        <div className="pointer-events-none absolute right-10 top-6 h-24 w-24 rounded-full bg-[#dff3e5] opacity-50 blur-3xl"></div>
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-20 w-20 rounded-full bg-[#fff0d9] opacity-50 blur-2xl"></div>
        <div className="relative z-10">
          <h1 className="mb-3 text-4xl font-bold">Find Your Perfect Pet</h1>
          <p className="text-lg text-[#6b7280]">Cute faces, soft paws, and your next best friend.</p>
        </div>
      </Card>

      <Card className="pattern-paws relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="mb-6 text-2xl font-bold">Search Pets</h2>
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">Search by name or breed</label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="e.g., Golden Retriever"
                  className="bubble-input"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">Pet Type</label>
                <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="bubble-input">
                  <option value="all">All Types</option>
                  <option value="dog">Dogs</option>
                  <option value="cat">Cats</option>
                  <option value="bird">Birds</option>
                  <option value="rabbit">Rabbits</option>
                  <option value="hamster">Hamsters</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">Specific Breed</label>
                <input
                  type="text"
                  value={filterBreed}
                  onChange={(e) => setFilterBreed(e.target.value)}
                  placeholder="e.g., Labrador"
                  className="bubble-input"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">Location</label>
                <input
                  type="text"
                  value={filterLocation}
                  onChange={(e) => setFilterLocation(e.target.value)}
                  placeholder="e.g., Downtown"
                  className="bubble-input"
                />
              </div>
            </div>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <label className="text-sm font-semibold text-gray-700">Sort by:</label>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="bubble-input px-3 py-2">
                  <option value="-createdAt">Newest First</option>
                  <option value="createdAt">Oldest First</option>
                  <option value="name">Name A-Z</option>
                  <option value="-name">Name Z-A</option>
                  <option value="age">Age (Youngest)</option>
                  <option value="-age">Age (Oldest)</option>
                </select>
              </div>
              <Button type="submit" className="w-full sm:w-auto">Search</Button>
            </div>
          </form>
        </div>
      </Card>

      {loading ? (
        <div className="py-12 text-center">
          <p className="text-gray-500">Loading pets...</p>
        </div>
      ) : pets.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="mb-4 text-lg text-gray-500">No pets found matching your criteria.</p>
          <Button
            onClick={() => {
              setSearchTerm('')
              setFilterType('all')
              setFilterBreed('')
              setFilterLocation('')
              fetchPets(1)
            }}
          >
            Show All Pets
          </Button>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pets.map((pet, index) => (
              <PetCard key={pet._id || pet.id} pet={pet} index={index} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <Button variant="outline" onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>
                Previous
              </Button>
              <span className="px-4 py-2 text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              <Button variant="outline" onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}>
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
