import { useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import { petService } from '../services/api'

export default function BrowsePets() {
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')

  const handleSearch = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await petService.getAll()
      setPets(response.data)
    } catch (error) {
      console.error('Error fetching pets:', error)
    } finally {
      setLoading(false)
    }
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                <option value="rabbit">Rabbits</option>
                <option value="bird">Birds</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button type="submit" className="w-full">
                Search
              </Button>
            </div>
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
          <p className="text-gray-500 text-lg mb-4">No pets found. Click Search to browse available pets.</p>
          <Button onClick={handleSearch}>Browse All Pets</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pets.map((pet) => (
            <Card key={pet._id}>
              <div className="mb-4">
                <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center text-4xl">
                  🐾
                </div>
              </div>
              <h3 className="text-xl font-bold mb-2">{pet.name}</h3>
              <p className="text-gray-600 mb-1">{pet.breed}</p>
              <p className="text-sm text-gray-500 mb-4">Age: {pet.age} years</p>
              <Link to={`/pet-details/${pet._id}`}>
                <Button className="w-full">View Details</Button>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
