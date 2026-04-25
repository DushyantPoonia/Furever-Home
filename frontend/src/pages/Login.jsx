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
  const { showSuccess, showError } = useToast()

  useEffect(() => {
    const message = location.state?.message

    if (message) {
      showSuccess(message)
      navigate(location.pathname, { replace: true, state: {} })
    }
  }, [location.pathname, location.state?.message, navigate, showSuccess])

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateEmail(email)) {
      showError('Please enter a valid email address.')
      return
    }

    if (password.length < 6) {
      showError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)

    try {
      const response = await login(email, password)
      const userData = response.data?.data?.user || response.data?.user || response.data?.data
      
      showSuccess('Successfully logged in! Welcome back.')
      
      const defaultDashboard = userData?.role === 'shelter' ? '/shelter-dashboard' : '/dashboard'
      const finalDestination = location.state?.from ? location.state.from : defaultDashboard
      
      navigate(finalDestination, { replace: true })
    } catch (err) {
      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        'Login failed. Please verify your credentials.'

      showError(backendMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleForgotSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateEmail(forgotEmail)) {
      showError('Please enter a valid email address.')
      return
    }

    setLoadingForgot(true)

    try {
      const response = await authService.forgotPassword(forgotEmail)
      showSuccess(response.data?.message || 'Password reset instructions have been sent.')
      setForgotMode(false)
    } catch (err) {
      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        'Unable to process password reset request.'

      showError(backendMessage)
    } finally {
      setLoadingForgot(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-6xl items-center justify-center py-6">
      <Card className="pattern-hearts w-full max-w-md border border-[#eee5da] bg-white/95 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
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
              className="bubble-input"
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
                placeholder="Password"
                required
                className="bubble-input"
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
