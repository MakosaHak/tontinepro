import { useLocation, useNavigate } from 'react-router-dom'
import { Home, Bell, User, Plus } from 'lucide-react'
import { useAppStore } from '@/store/appStore'

export default function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const notifications = useAppStore((s) => s.notifications)
  const unread = notifications.filter((n) => !n.read).length

  const tabs = [
    { path: '/dashboard', icon: Home, label: 'Accueil' },
    { path: '/notifications', icon: Bell, label: 'Alertes', badge: unread },
    { path: '/profil', icon: User, label: 'Profil' },
  ]

  const isActive = (path: string) => location.pathname === path

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 safe-bottom">
      <div className="flex items-center justify-around h-16 px-2 max-w-md mx-auto">
        {tabs.map((tab, i) => (
          <button
            key={tab.path}
            onClick={() => navigate(tab.path)}
            className={`flex flex-col items-center gap-0.5 flex-1 py-2 relative transition-all ${
              isActive(tab.path) ? 'text-[#1a5c3a]' : 'text-gray-400'
            }`}
          >
            <div className="relative">
              <tab.icon size={22} strokeWidth={isActive(tab.path) ? 2.5 : 1.8} />
              {tab.badge ? (
                <span className="absolute -top-1.5 -right-2 bg-[#e8621a] text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-0.5 font-display">
                  {tab.badge}
                </span>
              ) : null}
            </div>
            <span className={`text-[10px] font-semibold font-display ${isActive(tab.path) ? 'text-[#1a5c3a]' : 'text-gray-400'}`}>
              {tab.label}
            </span>
            {isActive(tab.path) && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-[#1a5c3a]" />
            )}
          </button>
        ))}

        {/* FAB */}
        <button
          type="button"
          onClick={() => navigate('/dashboard', { state: { openCreateTontine: true } })}
          className="flex flex-col items-center gap-0.5 flex-1 py-2"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#1a5c3a] flex items-center justify-center shadow-lg -mt-6 shadow-[#1a5c3a]/30">
            <Plus size={22} color="white" strokeWidth={2.5} />
          </div>
          <span className="text-[10px] font-semibold font-display text-[#1a5c3a] mt-0.5">Nouveau</span>
        </button>
      </div>
    </nav>
  )
}
