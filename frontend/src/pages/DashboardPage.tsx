import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import { LogOut, Bell, Settings, User } from 'lucide-react'

export function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) {
      navigate('/login')
    }
  }, [user, navigate])

  if (!user) {
    return null
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-forge-600 to-forge-700 rounded-lg flex items-center justify-center text-white font-bold">
            F
          </div>
          <h1 className="text-2xl font-bold text-forge-900">ForgeLink</h1>
        </div>

        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-gray-100 rounded-lg transition">
            <Bell size={20} className="text-gray-600" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition">
            <Settings size={20} className="text-gray-600" />
          </button>

          <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user.role}</p>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-forge-400 to-forge-600 rounded-full flex items-center justify-center text-white font-semibold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 overflow-y-auto">
          <div className="p-4">
            <div className="mb-6">
              <input
                type="text"
                placeholder="Search..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-forge-500 focus:border-transparent"
              />
            </div>

            {/* Rooms Section */}
            <div className="mb-6">
              <h3 className="text-xs uppercase font-bold text-gray-500 mb-3">
                Rooms
              </h3>
              <div className="space-y-1">
                <button className="w-full text-left px-3 py-2 bg-forge-100 text-forge-600 rounded-lg font-semibold">
                  # General
                </button>
              </div>
            </div>

            {/* Side Chats Section */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs uppercase font-bold text-gray-500">
                  Direct Messages
                </h3>
                <button className="text-lg text-gray-400 hover:text-gray-600">
                  +
                </button>
              </div>
              <p className="text-sm text-gray-500 text-center py-4">
                No direct messages yet
              </p>
            </div>
          </div>
        </aside>

        {/* Chat Area */}
        <main className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900"># General</h2>
              <p className="text-sm text-gray-500">General discussion room</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm">
                <span className="font-semibold text-gray-700">1</span>
                <span className="text-gray-500"> online</span>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <User size={48} className="mb-4 opacity-50" />
              <p className="text-lg font-semibold">Welcome to ForgeLink!</p>
              <p className="text-sm mt-1">
                Phase 1 scaffolding complete. Real-time messaging coming in Phase 2.
              </p>
            </div>
          </div>

          {/* Message Composer */}
          <div className="bg-white border-t border-gray-200 p-6">
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Type a message... (Phase 2)"
                disabled
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-forge-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
              />
              <button disabled className="px-4 py-3 bg-forge-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed">
                Send
              </button>
            </div>
          </div>
        </main>

        {/* Right Sidebar - Members */}
        <aside className="w-64 bg-white border-l border-gray-200 overflow-y-auto">
          <div className="p-4">
            <h3 className="text-sm uppercase font-bold text-gray-500 mb-4">
              Members
            </h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg">
                <div className="w-8 h-8 bg-gradient-to-br from-forge-400 to-forge-600 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-500">Online</p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
