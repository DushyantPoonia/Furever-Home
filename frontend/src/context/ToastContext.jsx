import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import Toast from '../components/Toast'

const ToastContext = createContext()

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const addToast = useCallback((message, type = 'success', duration = 5000) => {
    const normalizedMessage = typeof message === 'string' ? message.trim() : ''
    if (!normalizedMessage) {
      return null
    }

    const id = Date.now() + Math.random()
    const toast = { id, message: normalizedMessage, type, duration }

    setToasts((prev) => {
      const recentDuplicate = prev.find(
        (item) => item.message === normalizedMessage && item.type === type
      )

      if (recentDuplicate) {
        return prev
      }

      return [...prev, toast]
    })

    return id
  }, [])

  const value = useMemo(() => ({
    showSuccess: (message, duration) => addToast(message, 'success', duration),
    showError: (message, duration) => addToast(message, 'error', duration),
    showWarning: (message, duration) => addToast(message, 'warning', duration),
    showInfo: (message, duration) => addToast(message, 'info', duration),
    addToast,
    removeToast,
  }), [addToast, removeToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed top-4 right-4 z-50 flex w-full max-w-sm flex-col gap-3">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            duration={toast.duration}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
