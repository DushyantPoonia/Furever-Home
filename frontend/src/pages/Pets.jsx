import { useState, useEffect } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import { petService } from '../services/api'

export default function Pets() {
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchPets()
  }, [])

  const fetchPets = async () => {
    try {
      setLoading(true)
      const response = await petService.getAll()
      setPets(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load pets')
      console.error('Error fetching pets:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="text-center py-8">Loading...</div>
  if (error) return <div className="text-center py-8 text-red-600">{error}</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">My Pets</h1>
        <Button>Add New Pet</Button>
      </div>

      {pets.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-gray-500 text-lg">No pets yet. Add one to get started!</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pets.map((pet) => (
            <Card key={pet._id}>
              <h3 className="text-xl font-bold mb-2">{pet.name}</h3>
              <p className="text-gray-600 mb-2">{pet.breed}</p>
              <p className="text-sm text-gray-500 mb-4">Age: {pet.age} years</p>
              <div className="flex gap-2">
                <Button size="sm">Edit</Button>
                <Button size="sm" variant="outline">Remove</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
