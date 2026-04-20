import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import { authService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotMode, setForgotMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingForgot, setLoadingForgot] = useState(false)
  
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const toast = useToast()

  // Show success message if redirected from registration
  useEffect(() => {
    if (location.state?.message) {
      toast.showSuccess(location.state.message)
      // Clear the state so it doesn't show again on refresh
      window.history.replaceState({}, document.title)
    }
  }, [location.state, toast])

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateEmail(email)) {
      toast.showError('Please enter a valid email address.')
      return
    }

    if (password.length < 6) {
      toast.showError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)

    try {
      const response = await login(email, password)
      const userData = response.data?.data?.user || response.data?.user || response.data?.data;
      
      toast.showSuccess('Successfully logged in! Welcome back.')
      
      const defaultDashboard = userData?.role === 'shelter' ? '/shelter-dashboard' : '/dashboard';
      const finalDestination = location.state?.from ? location.state.from : defaultDashboard;
      
      navigate(finalDestination, { replace: true })
    } catch (err) {
      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        'Login failed. Please verify your credentials.'

      toast.showError(backendMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleForgotSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateEmail(forgotEmail)) {
      toast.showError('Please enter a valid email address.')
      return
    }

    setLoadingForgot(true)

    try {
      const response = await authService.forgotPassword(forgotEmail)
      toast.showSuccess(response.data?.message || 'Password reset instructions have been sent.')
      setForgotMode(false)
    } catch (err) {
      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        'Unable to process password reset request.'

      toast.showError(backendMessage)
    } finally {
      setLoadingForgot(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="w-full max-w-md">
        <h1 className="text-3xl font-bold mb-6 text-center">
          {forgotMode ? 'Reset Password' : 'Login'}
        </h1>

        <form onSubmit={forgotMode ? handleForgotSubmit : handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={forgotMode ? forgotEmail : email}
              onChange={(e) => (forgotMode ? setForgotEmail(e.target.value) : setEmail(e.target.value))}
              placeholder="your@email.com"
              required
              className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige disabled:opacity-50"
              disabled={forgotMode ? loadingForgot : loading}
            />
          </div>

          {!forgotMode && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige disabled:opacity-50"
                disabled={loading}
              />
            </div>
          )}

          <Button 
            type="submit" 
            disabled={forgotMode ? loadingForgot : loading} 
            className="w-full flex justify-center items-center gap-2"
          >
            {forgotMode 
              ? (loadingForgot ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span> : 'Send reset link') 
              : (loading ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span> : 'Login')
            }
          </Button>
        </form>

        {!forgotMode ? (
          <div className="mt-4 text-right">
            <button
              type="button"
              className="text-sm text-primary hover:underline font-semibold"
              onClick={() => {
                setForgotMode(true)
                setForgotEmail('')
              }}
            >
              Forgot Password?
            </button>
          </div>
        ) : (
          <div className="mt-4 text-center">
            <button
              type="button"
              className="text-sm text-gray-600 hover:text-primary"
              onClick={() => {
                setForgotMode(false)
              }}
            >
              Back to login
            </button>
          </div>
        )}

        {!forgotMode && (
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary hover:underline font-semibold">
                Register here
              </Link>
            </p>
          </div>
        )}

        <div className="mt-4 text-center">
          <Link to="/" className="text-gray-600 hover:text-primary">
            Back to home
          </Link>
        </div>
      </Card>
    </div>
  )
}
