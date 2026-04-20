import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'adopter',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { register } = useAuth()

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      const { confirmPassword, ...userData } = formData
      console.log('[Register submit payload]', {
        ...userData,
        password: '[REDACTED]',
      })

      const response = await register(userData)
      console.log('[Register success response]', response.data)
      
      const registeredUserData = response.data?.data?.user || response.data?.user || response.data?.data;
      const destination = registeredUserData?.role === 'shelter' ? '/shelter-dashboard' : '/dashboard';
      
      navigate(destination, { replace: true })
    } catch (err) {
      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        err.message

      setError(backendMessage || 'Registration failed. Please try again.')
      console.error('Registration error details:', {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="w-full max-w-md">
        <h1 className="text-3xl font-bold mb-6 text-center">Create Account</h1>

        {error && (
          <div className="mb-4 p-4 bg-accent bg-opacity-10 border border-accent text-accent rounded-2xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              required
              className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
              required
              className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="(555) 123-4567"
              className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Account Type
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige cursor-pointer"
            >
              <option value="adopter">Adopter (Looking for a pet)</option>
              <option value="shelter">Shelter (Rehoming pets)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Confirm Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              required
              className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Creating account...' : 'Register'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline font-semibold">
              Login here
            </Link>
          </p>
        </div>

        <div className="mt-4 text-center">
          <Link to="/" className="text-gray-600 hover:text-primary">
            Back to home
          </Link>
        </div>
      </Card>
    </div>
  )
}
