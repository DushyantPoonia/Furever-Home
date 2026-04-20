import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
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

  const handleSearch = async (e) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchPets()
  }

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
        sort: sortBy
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

  useEffect(() => {
    fetchPets()
  }, [])

  const handlePageChange = (page) => {
    fetchPets(page)
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <Card className="gradient-primary text-white p-12">
        <h1 className="text-4xl font-bold mb-4">Find Your Perfect Pet</h1>
        <p className="text-lg mb-6">Browse our available pets and find your future companion</p>
      </Card>

      {/* Search & Filter Section */}
      <Card>
        <h2 className="text-2xl font-bold mb-6">Search Pets</h2>
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Search by name or breed
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="e.g., Golden Retriever"
                className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Pet Type
              </label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige"
              >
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
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Specific Breed
              </label>
              <input
                type="text"
                value={filterBreed}
                onChange={(e) => setFilterBreed(e.target.value)}
                placeholder="e.g., Labrador"
                className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Location
              </label>
              <input
                type="text"
                value={filterLocation}
                onChange={(e) => setFilterLocation(e.target.value)}
                placeholder="e.g., Downtown"
                className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige"
              />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-4">
              <label className="text-sm font-semibold text-gray-700">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-secondary rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige"
              >
                <option value="-createdAt">Newest First</option>
                <option value="createdAt">Oldest First</option>
                <option value="name">Name A-Z</option>
                <option value="-name">Name Z-A</option>
                <option value="age">Age (Youngest)</option>
                <option value="-age">Age (Oldest)</option>
              </select>
            </div>
            <Button type="submit" className="w-full sm:w-auto">
              Search
            </Button>
          </div>
        </form>
      </Card>

      {/* Pets Grid */}
      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Loading pets...</p>
        </div>
      ) : pets.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-gray-500 text-lg mb-4">No pets found matching your criteria.</p>
          <Button onClick={() => {
            setSearchTerm('')
            setFilterType('all')
            setFilterBreed('')
            setFilterLocation('')
            fetchPets(1)
          }}>Show All Pets</Button>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {pets.map((pet, index) => (
              <PetCard key={pet._id || pet.id} pet={pet} index={index} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <Button
                variant="outline"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="px-4 py-2 text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
