import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Button from '../components/Button'
import Card from '../components/Card'
import { petService } from '../services/api'
import { useToast } from '../context/ToastContext'

export default function AddPet() {
  const navigate = useNavigate()
  const { showSuccess, showError } = useToast()
  const [loading, setLoading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState(null)
  const [uploadedPreview, setUploadedPreview] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    breed: '',
    type: 'dog',
    description: '',
    image: '',
    location: ''
  })

  const activePreview = useMemo(() => uploadedPreview || formData.image.trim(), [formData.image, uploadedPreview])

  const buildPetPayload = () => {
    const imageUrl = formData.image.trim()

    return {
      ...formData,
      name: formData.name.trim(),
      breed: formData.breed.trim(),
      description: formData.description.trim(),
      image: uploadedPreview || imageUrl || '',
      location: formData.location.trim(),
      age: formData.age === '' ? undefined : Number(formData.age),
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) {
      setUploadedFile(null)
      setUploadedPreview('')
      return
    }

    if (!file.type.startsWith('image/')) {
      showError('Please upload a valid image file.')
      e.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setUploadedFile(file)
      setUploadedPreview(typeof reader.result === 'string' ? reader.result : '')
    }
    reader.onerror = () => {
      showError('Unable to read the selected image.')
    }
    reader.readAsDataURL(file)
  }

  const clearUploadedImage = () => {
    setUploadedFile(null)
    setUploadedPreview('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await petService.create(buildPetPayload())
      showSuccess('Pet added successfully!')
      navigate('/shelter-dashboard')
    } catch (error) {
      console.error('Error creating pet:', error)
      showError(error.response?.data?.message || 'Failed to add pet. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="pattern-hearts relative overflow-hidden rounded-[2.25rem] border border-white/70 bg-[linear-gradient(135deg,rgba(255,247,239,0.96)_0%,rgba(242,252,245,0.96)_100%)] px-8 py-8 shadow-[0_18px_42px_rgba(15,23,42,0.06)]">
        <div className="pattern-paws absolute inset-0 opacity-25"></div>
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-2">Add New Pet</h1>
        <p className="text-gray-500 font-medium text-lg">Add a sweet new face to your shelter.</p>
      </div>

      <Card className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Pet Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="bubble-input"
                placeholder="e.g., Max"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Age
              </label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                min="0"
                step="0.1"
                className="bubble-input"
                placeholder="e.g., 2.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Breed
              </label>
              <input
                type="text"
                name="breed"
                value={formData.breed}
                onChange={handleChange}
                className="bubble-input"
                placeholder="e.g., Golden Retriever"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Type *
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
                className="bubble-input"
              >
                <option value="dog">Dog</option>
                <option value="cat">Cat</option>
                <option value="bird">Bird</option>
                <option value="rabbit">Rabbit</option>
                <option value="hamster">Hamster</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Location
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="bubble-input"
              placeholder="e.g., Downtown Shelter"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Image URL
                </label>
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  className="bubble-input"
                  placeholder="https://example.com/pet-image.jpg"
                />
                <p className="mt-2 text-xs font-medium text-[#8a94a2]">You can use an image URL, upload a file, or leave both empty.</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Upload Image
                </label>
                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-[1.6rem] border border-dashed border-[#e7d8c6] bg-[#fffaf5] px-5 py-4 transition duration-300 hover:border-[#f3c69a] hover:bg-white">
                  <div>
                    <p className="text-sm font-bold text-[#374151]">{uploadedFile ? uploadedFile.name : 'Choose an image file'}</p>
                    <p className="mt-1 text-xs text-[#8a94a2]">PNG, JPG, WEBP and similar image types are supported.</p>
                  </div>
                  <span className="rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[#ff7f18] shadow-sm">Upload</span>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
                {uploadedPreview && (
                  <button type="button" onClick={clearUploadedImage} className="mt-3 text-sm font-bold text-[#ff7f18] transition duration-300 hover:text-orange-600">
                    Remove uploaded image
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-[1.8rem] border border-[#eee5da] bg-[linear-gradient(180deg,#fffdf9_0%,#fff7f1_100%)] p-4 shadow-[0_12px_26px_rgba(15,23,42,0.05)]">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#9ca3af]">Preview</p>
              <div className="mt-4 overflow-hidden rounded-[1.5rem] border border-[#f2e8dc] bg-white">
                {activePreview ? (
                  <img src={activePreview} alt="Pet preview" className="h-56 w-full object-cover" />
                ) : (
                  <div className="flex h-56 items-center justify-center bg-[linear-gradient(135deg,#fff4ea_0%,#eef8f1_100%)] text-center">
                    <div>
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">🐾</div>
                      <p className="mt-3 text-sm font-bold text-[#374151]">No image yet</p>
                      <p className="mt-1 px-4 text-xs text-[#8a94a2]">Paste a URL or upload a file to preview it here.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="bubble-input resize-none"
              placeholder="Tell us about this pet's personality, health, and special needs..."
            />
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1"
            >
              {loading ? 'Adding Pet...' : 'Add Pet'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/shelter-dashboard')}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
