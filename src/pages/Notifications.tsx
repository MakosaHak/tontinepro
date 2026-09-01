import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Bell, AlertCircle, Gift, Info, Clock } from 'lucide-react'
import { useAppStore } from '@/store/appStore'

const typeConfig = {
  reminder: { icon: Clock, color: '#1a5c3a', bg: '#1a5c3a15' },
  late: { icon: AlertCircle, color: '#e8621a', bg: '#e8621a15' },
  gain: { icon: Gift, color: '#f5a623', bg: '#f5a62320' },
  info: { icon: Info, color: '#2563eb', bg: '#2563eb15' },
}

export default function Notifications() {
  const navigate = useNavigate()
  const { notifications, markNotificationRead } = useAppStore()

  const unread = notifications.filter((n) => !n.read).length

  return (
    <div className="min-h-screen bg-[#fdf8f3] pb-28">
      {/* Header */}
      <div className="bg-[#1a5c3a] px-6 pt-14 pb-6 relative overflow-hidden">
        <div className="absolute inset-0 pattern-kente" />
        <div className="relative z-10">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-white/80 mb-4">
            <ArrowLeft size={20} /> <span className="font-semibold text-sm">Retour</span>
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display font-bold text-2xl text-white">Notifications</h1>
              <p className="text-[#a3d9b5] text-sm">{unread} non lue{unread > 1 ? 's' : ''}</p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center">
              <Bell size={22} color="white" />
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 pt-4 space-y-3">
        {notifications.map((n) => {
          const cfg = typeConfig[n.type]
          return (
            <button
              key={n.id}
              onClick={() => void markNotificationRead(n.id)}
              className={`w-full bg-white rounded-2xl p-4 flex items-start gap-4 shadow-sm border text-left transition-all active:scale-98 ${
                !n.read ? 'border-[#1a5c3a]/20' : 'border-gray-50'
              }`}
            >
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: cfg.bg }}>
                <cfg.icon size={20} style={{ color: cfg.color }} />
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-display font-bold text-gray-900 text-sm leading-snug">{n.title}</p>
                  {!n.read && (
                    <div className="w-2.5 h-2.5 rounded-full bg-[#e8621a] flex-shrink-0 mt-0.5" />
                  )}
                </div>
                <p className="text-xs text-gray-500 font-semibold mt-1 leading-relaxed">{n.body}</p>
                <p className="text-xs text-gray-300 font-semibold mt-1.5">
                  {new Date(n.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
