import { useEffect, useMemo, useState } from 'react'
import { messageService } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import SmartImage from '../SmartImage'

export default function MessageCenter({ requests = [], userRole = 'adopter' }) {
  const { showError, showSuccess, showInfo } = useToast()
  const [selectedRequestId, setSelectedRequestId] = useState('')
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [sending, setSending] = useState(false)

  const normalizedRequests = useMemo(
    () => requests.filter((request) => request?._id),
    [requests]
  )

  useEffect(() => {
    if (!selectedRequestId && normalizedRequests.length > 0) {
      setSelectedRequestId(normalizedRequests[0]._id)
    }
  }, [normalizedRequests, selectedRequestId])

  useEffect(() => {
    let isMounted = true

    const loadMessages = async () => {
      if (!selectedRequestId) {
        setMessages([])
        return
      }

      try {
        setLoadingMessages(true)
        const response = await messageService.getMessages(selectedRequestId)
        const fetched = response.data?.data || response.data?.messages || []
        if (isMounted) {
          setMessages(fetched)
        }
      } catch (error) {
        console.error('Failed to load messages', error)
        if (isMounted) {
          setMessages([])
        }
      } finally {
        if (isMounted) {
          setLoadingMessages(false)
        }
      }
    }

    loadMessages()
    const interval = setInterval(loadMessages, 15000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [selectedRequestId])

  const selectedRequest = normalizedRequests.find((request) => request._id === selectedRequestId)
  const otherPartyName = userRole === 'shelter'
    ? selectedRequest?.user?.name || 'Adopter'
    : selectedRequest?.shelter?.name || 'Shelter'

  const handleSend = async (e) => {
    e.preventDefault()
    const content = draft.trim()

    if (!selectedRequestId) {
      showInfo('Choose a conversation first.')
      return
    }

    if (!content) {
      return
    }

    setSending(true)
    try {
      const response = await messageService.sendMessage({
        adoptionRequestId: selectedRequestId,
        content,
      })
      const created = response.data?.data || response.data?.message || response.data
      setMessages((prev) => [...prev, created])
      setDraft('')
      showSuccess('Message sent.')
    } catch (error) {
      console.error('Failed to send message', error)
      showError(error.response?.data?.message || 'Unable to send the message right now.')
    } finally {
      setSending(false)
    }
  }

  if (normalizedRequests.length === 0) {
    return (
      <div className="rounded-[24px] border border-dashed border-[#ecdcca] bg-[#fffaf5] px-5 py-12 text-center">
        <p className="text-lg font-bold text-[#1f2937]">No conversations yet</p>
        <p className="mt-2 text-sm leading-7 text-[#7b8794]">
          Messages will appear here once there is an adoption request to discuss.
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="rounded-[28px] border border-[#eee5da] bg-[#fffdfa] p-4 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
        <h3 className="px-2 pb-3 text-lg font-extrabold tracking-tight text-[#1f2937]">Conversations</h3>
        <div className="space-y-2">
          {normalizedRequests.map((request) => {
            const active = request._id === selectedRequestId
            const title = userRole === 'shelter' ? request.user?.name : request.shelter?.name

            return (
              <button
                key={request._id}
                type="button"
                onClick={() => setSelectedRequestId(request._id)}
                className={`flex w-full items-center gap-3 rounded-[22px] border px-3 py-3 text-left transition duration-300 ${
                  active
                    ? 'border-[#ffcfaa] bg-[#fff2e6] shadow-sm'
                    : 'border-[#f0e8dd] bg-white hover:bg-[#fff7f1]'
                }`}
              >
                {request.pet?.image ? (
                  <SmartImage
                    src={request.pet?.image}
                    alt={request.pet?.name || 'Pet'}
                    className="h-14 w-14 rounded-2xl object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#fff6ea_0%,#eef8f1_100%)] text-[#ff8a1c]">
                    <svg className="h-6 w-6 -rotate-[14deg]" viewBox="0 0 64 64" fill="currentColor">
                      <ellipse cx="20" cy="18.5" rx="6.2" ry="9.1" transform="rotate(-26 20 18.5)"></ellipse>
                      <ellipse cx="33" cy="14" rx="6.6" ry="9.8" transform="rotate(-4 33 14)"></ellipse>
                      <ellipse cx="46.5" cy="19" rx="6.1" ry="8.9" transform="rotate(22 46.5 19)"></ellipse>
                      <ellipse cx="14.5" cy="33.5" rx="5.8" ry="8.1" transform="rotate(-16 14.5 33.5)"></ellipse>
                      <path d="M31.8 28.6c-9.4 0-16.9 7.6-16.9 18.2 0 6.1 3.9 10.9 10.7 10.9 3.7 0 5.5-1.6 5.5-1.6s1.9 1.6 5.9 1.6c6.8 0 11.7-4.9 11.7-11.2 0-10.5-7.8-17.9-16.9-17.9Z"></path>
                    </svg>
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#1f2937]">{title || 'Conversation'}</p>
                  <p className="truncate text-xs text-[#8a94a2]">{request.pet?.name || 'Pet'}</p>
                  <p className="mt-1 text-[11px] font-medium capitalize text-[#9ca3af]">{request.status}</p>
                </div>
              </button>
            )
          })}
        </div>
      </aside>

      <section className="rounded-[28px] border border-[#eee5da] bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
        <div className="flex items-center gap-4 border-b border-[#f1e7dc] pb-4">
          {selectedRequest?.pet?.image ? (
            <SmartImage
              src={selectedRequest?.pet?.image}
              alt={selectedRequest?.pet?.name || 'Pet'}
              className="h-16 w-16 rounded-2xl object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#fff6ea_0%,#eef8f1_100%)] text-[#ff8a1c]">
              <svg className="h-7 w-7 -rotate-[14deg]" viewBox="0 0 64 64" fill="currentColor">
                <ellipse cx="20" cy="18.5" rx="6.2" ry="9.1" transform="rotate(-26 20 18.5)"></ellipse>
                <ellipse cx="33" cy="14" rx="6.6" ry="9.8" transform="rotate(-4 33 14)"></ellipse>
                <ellipse cx="46.5" cy="19" rx="6.1" ry="8.9" transform="rotate(22 46.5 19)"></ellipse>
                <ellipse cx="14.5" cy="33.5" rx="5.8" ry="8.1" transform="rotate(-16 14.5 33.5)"></ellipse>
                <path d="M31.8 28.6c-9.4 0-16.9 7.6-16.9 18.2 0 6.1 3.9 10.9 10.7 10.9 3.7 0 5.5-1.6 5.5-1.6s1.9 1.6 5.9 1.6c6.8 0 11.7-4.9 11.7-11.2 0-10.5-7.8-17.9-16.9-17.9Z"></path>
              </svg>
            </div>
          )}
          <div>
            <p className="text-lg font-extrabold text-[#1f2937]">{otherPartyName}</p>
            <p className="text-sm text-[#8a94a2]">About {selectedRequest?.pet?.name || 'this pet'}</p>
          </div>
        </div>

        <div className="mt-5 space-y-3 rounded-[24px] bg-[#fffaf6] p-4">
          {loadingMessages ? (
            <div className="py-10 text-center text-sm text-[#8a94a2]">Loading messages...</div>
          ) : messages.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#8a94a2]">No messages yet. Start the conversation below.</div>
          ) : (
            messages.map((message) => {
              const mine = userRole === 'shelter'
                ? selectedRequest?.shelter?._id === message.sender?._id || selectedRequest?.shelter === message.sender?._id
                : selectedRequest?.user?._id === message.sender?._id || selectedRequest?.user === message.sender?._id

              return (
                <div key={message._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[78%] rounded-[22px] px-4 py-3 text-sm shadow-sm ${
                    mine ? 'bg-[#ff7f18] text-white' : 'bg-white text-[#374151]'
                  }`}>
                    <p className={`font-semibold ${mine ? 'text-white/90' : 'text-[#1f2937]'}`}>{message.sender?.name || 'You'}</p>
                    <p className="mt-1 leading-6">{message.content}</p>
                    <p className={`mt-2 text-[11px] ${mine ? 'text-white/75' : 'text-[#9ca3af]'}`}>
                      {new Date(message.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              )
            })
          )}
        </div>

        <form onSubmit={handleSend} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Message ${otherPartyName || 'them'}...`}
            className="flex-1 rounded-full border border-[#e5ddd2] bg-white px-5 py-3.5 text-sm outline-none focus:border-[#f3c69a] focus:shadow-sm"
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="rounded-full bg-[#ff7f18] px-6 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(249,115,22,0.2)] transition duration-300 hover:-translate-y-0.5 hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </form>
      </section>
    </div>
  )
}
