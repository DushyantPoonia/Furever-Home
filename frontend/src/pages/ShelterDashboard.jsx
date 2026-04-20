import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Button from '../components/Button'
import PetCard from '../components/PetCard'
import { petService, adoptionService, messageService, notificationService } from '../services/api'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'

export default function ShelterDashboard() {
  const { showSuccess, showError } = useToast()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [pets, setPets] = useState([])
  const [requests, setRequests] = useState([])
  const [messages, setMessages] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('pets')
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    if (user?.id || user?._id) {
      fetchDashboardData()
    }
  }, [user?.id, user?._id])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const [petsRes, reqRes, msgRes, notifRes] = await Promise.all([
        petService.getPets({ owner: user?.id || user?._id }), 
        adoptionService.getShelterRequests(),
        messageService.getUnreadCount(),
        notificationService.getUnreadCount()
      ])

      setPets(petsRes.data.pets || petsRes.data.data?.pets || [])
      setRequests(reqRes.data.requests || reqRes.data.data?.requests || reqRes.data.data || [])
      setMessages({ unreadCount: msgRes.data.unreadCount || msgRes.data.data?.unreadCount || 0 })
      setNotifications({ unreadCount: notifRes.data.unreadCount || notifRes.data.data?.unreadCount || 0 })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      showError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (requestId, status) => {
    setUpdatingId(requestId);
    try {
      await adoptionService.updateRequestStatus(requestId, status)
      showSuccess(`Request ${status} successfully!`)
      setRequests(prev => prev.map(req => req._id === requestId ? { ...req, status } : req))
    } catch (error) {
      console.error('Error updating request status:', error)
      showError('Failed to update request status')
    } finally {
      setUpdatingId(null);
    }
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-pulse flex gap-2">
          <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
          <div className="w-3 h-3 bg-orange-500 rounded-full animation-delay-200"></div>
          <div className="w-3 h-3 bg-orange-500 rounded-full animation-delay-400"></div>
        </div>
      </div>
    )
  }

  const pendingRequestsCount = requests.filter(r => r.status === 'pending').length;
  const approvedRequestsCount = requests.filter(r => r.status === 'approved').length;

  return (
    <div className="relative flex flex-col lg:flex-row gap-6 xl:gap-8">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-12 top-20 h-44 w-44 rounded-full bg-[#DDF3E4] opacity-10 blur-2xl"></div>
        <div className="absolute right-0 top-8 h-52 w-52 rounded-full bg-[#FFE7D2] opacity-[0.12] blur-3xl"></div>
        <svg className="absolute left-[18%] top-8 h-12 w-12 text-[#E9A46C] opacity-[0.08]" viewBox="0 0 64 64" fill="currentColor">
          <circle cx="20" cy="18" r="6"></circle>
          <circle cx="40" cy="16" r="6"></circle>
          <circle cx="16" cy="34" r="6"></circle>
          <circle cx="44" cy="34" r="6"></circle>
          <path d="M31 28c-8.5 0-16 6.7-16 14.8C15 49.2 20.5 54 31 54s16-4.8 16-11.2C47 34.7 39.5 28 31 28z"></path>
        </svg>
      </div>
      {/* Sidebar - Floating Card Design */}
      <div className="w-full lg:w-[250px] xl:w-[270px] flex-shrink-0 relative z-10">
        <div className="bg-white/90 rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-50 p-4 flex flex-col gap-2 sticky top-24 backdrop-blur-sm">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all font-semibold text-[15px] ${
              activeTab === 'dashboard'
                ? 'bg-[#F97316] text-white shadow-md shadow-orange-500/20'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" /></svg>
            Dashboard
          </button>

          <button
            onClick={() => setActiveTab('pets')}
            className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all font-semibold text-[15px] ${
              activeTab === 'pets'
                ? 'bg-[#F97316] text-white shadow-md shadow-orange-500/20'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" /></svg>
            My Pets
          </button>

          <button
            onClick={() => setActiveTab('requests')}
            className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all font-semibold text-[15px] ${
              activeTab === 'requests'
                ? 'bg-[#F97316] text-white shadow-md shadow-orange-500/20'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            Requests
          </button>

          <Link to="/add-pet" className="w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all font-semibold text-[15px] text-gray-500 hover:bg-gray-50 hover:text-gray-900">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
            Add Pet
          </Link>

          <div className="my-2 border-t border-gray-100"></div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all font-semibold text-[15px] text-gray-500 hover:bg-red-50 hover:text-red-600"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col gap-6 xl:gap-8 relative z-10">
        
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-[#FFF5EC] to-[#F1FAF4] rounded-[24px] px-6 py-8 sm:px-8 xl:px-10 relative overflow-hidden flex items-center justify-between shadow-sm border border-white/60">
          <div className="absolute -left-8 bottom-0 h-28 w-28 rounded-full bg-white opacity-20"></div>
          <div className="absolute right-24 top-4 text-[#F5B8B8] opacity-[0.1] text-5xl">♥</div>
          <div className="relative z-10 max-w-lg">
            <h1 className="text-[32px] leading-tight font-extrabold text-[#111827] tracking-tight mb-2">
              Welcome back,<br/>
              {user?.name || 'Paw Haven Shelter'} <span className="text-[#F97316]">👋</span>
            </h1>
            <p className="text-gray-500 font-medium text-[17px]">
              Here's what's happening with your pets today.
            </p>
          </div>
          
          <div className="hidden md:block absolute right-0 bottom-0 top-0 w-[38%]">
            <img 
              src="/images/hero_illustration.png" 
              alt="Pets illustration" 
              className="absolute right-0 bottom-0 h-[118%] object-contain object-right-bottom mix-blend-multiply opacity-90 drop-shadow-[0_20px_40px_rgba(0,0,0,0.08)]"
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-5">
          <div className="bg-white/92 rounded-[20px] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-50 p-5 xl:p-6 flex items-center justify-between hover:scale-[1.02] transition-transform duration-300 backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#FFF0E6] flex items-center justify-center text-[#F97316] text-2xl shadow-inner">
                🐾
              </div>
              <div className="flex flex-col">
                <span className="text-gray-900 font-bold text-[15px] mb-1">Total Pets</span>
                <span className="text-[#F97316] font-extrabold text-2xl leading-none">{pets.length}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white/92 rounded-[20px] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-50 p-5 xl:p-6 flex items-center justify-between hover:scale-[1.02] transition-transform duration-300 backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#FFF8E6] flex items-center justify-center text-[#F59E0B] text-2xl shadow-inner">
                ⏳
              </div>
              <div className="flex flex-col">
                <span className="text-gray-900 font-bold text-[15px] mb-1">Pending Requests</span>
                <span className="text-gray-500 font-extrabold text-2xl leading-none">{pendingRequestsCount}</span>
              </div>
            </div>
          </div>

          <div className="bg-white/92 rounded-[20px] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-50 p-5 xl:p-6 flex items-center justify-between hover:scale-[1.02] transition-transform duration-300 backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#E5F5ED] flex items-center justify-center text-[#059669] text-2xl shadow-inner">
                ✓
              </div>
              <div className="flex flex-col">
                <span className="text-gray-900 font-bold text-[15px] mb-1">Approved</span>
                <span className="text-gray-500 font-extrabold text-2xl leading-none">{approvedRequestsCount}</span>
              </div>
            </div>
          </div>

          <div className="bg-white/92 rounded-[20px] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-50 p-5 xl:p-6 flex items-center justify-between hover:scale-[1.02] transition-transform duration-300 relative backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#EEF2FF] flex items-center justify-center text-[#4F46E5] text-2xl shadow-inner">
                ✉️
              </div>
              <div className="flex flex-col">
                <span className="text-gray-900 font-bold text-[15px] mb-1">Unread Messages</span>
                <span className="text-gray-500 font-extrabold text-2xl leading-none">{messages.unreadCount || 0}</span>
              </div>
            </div>
            {messages.unreadCount > 0 && (
              <div className="absolute right-6 top-6 bg-[#F97316] text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shadow-md">
                {messages.unreadCount}
              </div>
            )}
          </div>
        </div>

        {/* Main Content Area (Tabs & Body) */}
        <div className="flex flex-col gap-6">
          
          {/* Tabs */}
          <div className="flex gap-6 border-b border-gray-200 px-2">
            <button
              onClick={() => setActiveTab('pets')}
              className={`pb-4 text-[15px] font-bold transition-all relative ${
                activeTab === 'pets' || activeTab === 'dashboard'
                  ? 'text-[#F97316]'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              My Pets
              {(activeTab === 'pets' || activeTab === 'dashboard') && (
                <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#F97316] rounded-t-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`pb-4 text-[15px] font-bold transition-all relative flex items-center gap-2 ${
                activeTab === 'requests'
                  ? 'text-[#F97316]'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              Requests
              <span className="bg-gray-100 text-gray-600 py-0.5 px-2.5 rounded-full text-xs font-bold">
                {pendingRequestsCount}
              </span>
              {activeTab === 'requests' && (
                <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#F97316] rounded-t-full" />
              )}
            </button>
          </div>

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-2xl font-extrabold text-[#111827]">
              {activeTab === 'requests' ? 'Adoption Requests' : 'My Pets'}
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/add-pet">
                <button className="bg-[#F97316] hover:bg-orange-600 text-white rounded-full px-6 py-2.5 font-bold shadow-[0_4px_14px_rgba(249,115,22,0.3)] transition-all flex items-center gap-2 text-[14px]">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                  Add New Pet
                </button>
              </Link>
              <button 
                onClick={() => setActiveTab('requests')}
                className="bg-[#E5F5ED] hover:bg-[#d1ecd0] text-[#059669] rounded-full px-6 py-2.5 font-bold transition-all flex items-center gap-2 text-[14px]"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
                View Requests
              </button>
              <button 
                onClick={() => setActiveTab('pets')}
                className="bg-[#EEF2FF] hover:bg-[#e0e7ff] text-[#4F46E5] rounded-full px-6 py-2.5 font-bold transition-all flex items-center gap-2 text-[14px]"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                Manage
              </button>
            </div>
          </div>

          {/* Dynamic Content */}
          <AnimatePresence mode="wait">
            {(activeTab === 'pets' || activeTab === 'dashboard') && (
              <motion.div
                key="pets"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full"
              >
                {pets.length === 0 ? (
                  <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgb(0,0,0,0.02)] border border-gray-50 py-16 px-8 text-center flex flex-col items-center">
                    <img 
                      src="/images/empty_state.png" 
                      alt="No pets" 
                      className="w-64 h-auto object-contain mb-8 mix-blend-multiply opacity-90"
                    />
                    <h3 className="text-2xl font-extrabold text-[#111827] mb-3">No pets yet!</h3>
                    <p className="text-gray-500 font-medium text-[16px] mb-8 max-w-md mx-auto">
                      Start by adding your first pet and help them find a home ❤️
                    </p>
                    <Link to="/add-pet">
                      <button className="bg-[#F97316] hover:bg-orange-600 text-white rounded-full px-8 py-3.5 font-bold shadow-[0_6px_20px_rgba(249,115,22,0.3)] transition-all flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                        Add Your First Pet
                      </button>
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {pets.map((pet, index) => (
                      <PetCard key={pet._id} pet={pet} index={index} showActions />
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'requests' && (
              <motion.div
                key="requests"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5"
              >
                {requests.length === 0 ? (
                  <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgb(0,0,0,0.02)] border border-gray-50 py-16 px-8 text-center flex flex-col items-center">
                    <div className="text-6xl mb-6 opacity-30">📬</div>
                    <h3 className="text-2xl font-extrabold text-[#111827] mb-3">No pending requests</h3>
                    <p className="text-gray-500 font-medium">When someone applies to adopt a pet, you'll see it here.</p>
                  </div>
                ) : (
                  <div className="grid gap-5">
                    {requests.map((req) => (
                      <div
                        key={req._id}
                        className="bg-white border border-gray-50 p-6 md:p-8 rounded-[24px] shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-md transition-all duration-300"
                      >
                        <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-orange-50 text-[#F97316] rounded-2xl flex items-center justify-center font-bold text-2xl shadow-inner border border-orange-100">
                              {req.user?.name ? req.user.name.charAt(0).toUpperCase() : 'U'}
                            </div>
                            <div>
                              <h3 className="text-[19px] font-bold text-[#111827]">{req.user?.name || 'Unknown User'}</h3>
                              <p className="text-[14px] font-medium text-gray-500">{req.user?.email || 'No email provided'}</p>
                              <p className="text-[13px] text-gray-400 mt-0.5">{new Date(req.createdAt).toLocaleString()}</p>
                            </div>
                          </div>
                          <span className={`px-4 py-1.5 rounded-full text-[13px] font-bold capitalize shadow-sm ${
                            req.status === 'pending' ? 'bg-[#FFF8E6] text-[#D97706] border border-amber-100' :
                            req.status === 'approved' ? 'bg-[#E5F5ED] text-[#059669] border border-green-100' :
                            'bg-red-50 text-red-600 border border-red-100'
                          }`}>
                            {req.status === 'pending' ? '⏳ Pending' : req.status === 'approved' ? '🎉 Approved' : '✕ Rejected'}
                          </span>
                        </div>

                        <div className="bg-[#F8F9FB] rounded-[20px] p-5 md:p-6 mb-8 border border-gray-100">
                          <div className="flex items-center gap-5 mb-5">
                            <img
                              src={req.pet?.image || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=150&q=80"}
                              alt="pet"
                              className="w-[72px] h-[72px] rounded-[16px] object-cover bg-white shadow-sm border border-gray-100"
                            />
                            <div>
                              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">Interested in</span>
                              <h4 className="text-[18px] font-extrabold text-[#111827]">{req.pet?.name || 'Unknown Pet'}</h4>
                            </div>
                          </div>
                          {req.message && (
                            <div className="pl-5 border-l-2 border-[#F97316] py-1">
                              <p className="text-gray-600 italic text-[15px] leading-relaxed">"{req.message}"</p>
                            </div>
                          )}
                        </div>

                        <div className="flex gap-4">
                          <button
                            onClick={() => handleStatusUpdate(req._id, 'approved')}
                            className={`flex-1 rounded-full py-3 font-bold text-[15px] transition-all shadow-sm ${
                              req.status === 'approved' 
                                ? 'bg-[#059669] text-white shadow-[#059669]/20' 
                                : 'bg-[#E5F5ED] text-[#059669] hover:bg-[#d1ecd0]'
                            }`}
                            disabled={req.status !== 'pending' || updatingId === req._id}
                          >
                            {updatingId === req._id ? 'Updating...' : req.status === 'approved' ? 'Approved ✓' : 'Approve Application'}
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(req._id, 'rejected')}
                            className={`flex-1 rounded-full py-3 font-bold text-[15px] transition-all shadow-sm ${
                              req.status === 'rejected' 
                                ? 'bg-red-50 text-red-600 border border-red-200' 
                                : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
                            }`}
                            disabled={req.status !== 'pending' || updatingId === req._id}
                          >
                            {updatingId === req._id ? 'Updating...' : req.status === 'rejected' ? 'Rejected ✕' : 'Decline Application'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
