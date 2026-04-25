import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { notificationService } from '../services/api'

function BellIcon() {
  return (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0 1 18 14.158V11a6.002 6.002 0 0 0-4-5.659V5a2 2 0 1 0-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0a3 3 0 1 1-6 0" />
    </svg>
  )
}

function resolveNotificationTarget(notification, isShelter) {
  if (notification.type === 'message') {
    return isShelter ? '/shelter-dashboard/messages' : '/dashboard/messages'
  }

  if (notification.type === 'adoption_request') {
    return isShelter ? '/shelter-dashboard/requests' : '/dashboard/applications'
  }

  if (notification.type === 'adoption_status') {
    return isShelter ? '/shelter-dashboard/requests' : '/dashboard/applications'
  }

  return isShelter ? '/shelter-dashboard' : '/dashboard'
}

export default function NotificationBell({ userRole }) {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState([])
  const [showMenu, setShowMenu] = useState(false)
  const [loading, setLoading] = useState(true)

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications]
  )

  useEffect(() => {
    let isMounted = true

    const loadNotifications = async () => {
      try {
        const response = await notificationService.getNotifications({ limit: 6 })
        const fetched = response.data?.data?.notifications || response.data?.notifications || []
        if (isMounted) {
          setNotifications(fetched)
        }
      } catch (error) {
        console.error('Failed to load notifications', error)
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadNotifications()
    const interval = setInterval(loadNotifications, 20000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [])

  const handleOpenNotification = async (notification) => {
    try {
      if (!notification.isRead) {
        await notificationService.markAsRead(notification._id)
        setNotifications((prev) =>
          prev.map((item) => (item._id === notification._id ? { ...item, isRead: true } : item))
        )
      }
    } catch (error) {
      console.error('Failed to mark notification as read', error)
    } finally {
      setShowMenu(false)
      navigate(resolveNotificationTarget(notification, userRole === 'shelter'))
    }
  }

  const handleMarkAll = async () => {
    try {
      await notificationService.markAllAsRead()
      setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })))
    } catch (error) {
      console.error('Failed to mark notifications as read', error)
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setShowMenu((value) => !value)}
        className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-[#eee5da] bg-white text-[#5f6b76] shadow-[0_12px_26px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-0.5 hover:text-[#1f2937]"
        aria-label="Open notifications"
      >
        <BellIcon />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#ff7f18] px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className="absolute right-0 mt-3 w-[340px] rounded-[28px] border border-[#eee5da] bg-white p-3 shadow-[0_22px_48px_rgba(15,23,42,0.12)]"
          >
            <div className="flex items-center justify-between px-2 pb-3">
              <div>
                <p className="text-sm font-extrabold text-[#1f2937]">Notifications</p>
                <p className="text-xs text-[#9ca3af]">Regular updates about requests and messages.</p>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAll}
                  className="text-xs font-bold text-[#ff7f18] transition duration-300 hover:text-orange-600"
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-[360px] space-y-2 overflow-y-auto">
              {loading ? (
                <div className="rounded-3xl bg-[#fffaf6] px-4 py-10 text-center text-sm text-[#8a94a2]">Loading notifications...</div>
              ) : notifications.length === 0 ? (
                <div className="rounded-3xl bg-[#fffaf6] px-4 py-10 text-center text-sm text-[#8a94a2]">No notifications yet.</div>
              ) : (
                notifications.map((notification) => (
                  <button
                    key={notification._id}
                    type="button"
                    onClick={() => handleOpenNotification(notification)}
                    className={`block w-full rounded-[24px] border px-4 py-4 text-left transition duration-300 ${
                      notification.isRead
                        ? 'border-[#f0e8dd] bg-[#fffdfa] hover:bg-[#fff7f1]'
                        : 'border-[#ffd7b2] bg-[#fff6ec] hover:bg-[#fff1e3]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#1f2937]">{notification.title}</p>
                        <p className="mt-1 text-sm leading-6 text-[#6b7280]">{notification.message}</p>
                      </div>
                      {!notification.isRead && <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#ff7f18]"></span>}
                    </div>
                    <p className="mt-2 text-xs font-medium text-[#9ca3af]">
                      {new Date(notification.createdAt).toLocaleString()}
                    </p>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
