import { CreditCard, TrendingUp, X, ChevronRight } from 'lucide-react'
import { TontineIcon } from '@/lib/icons'
import { useAppStore, type Tontine } from '@/store/appStore'
import { useNavigate } from 'react-router-dom'

export type TontinePickerAction = 'cotiser' | 'tours'

interface TontinePickerModalProps {
  action: TontinePickerAction
  onClose: () => void
}

const config = {
  cotiser: {
    title: 'Cotiser pour quelle tontine ?',
    subtitle: 'Choisissez la tontine à laquelle vous voulez payer',
    icon: CreditCard,
    iconColor: '#1a5c3a',
    path: (id: string) => `/tontine/${id}/cotiser`,
  },
  tours: {
    title: 'Voir mon tour',
    subtitle: 'Choisissez la tontine dont vous voulez voir le calendrier',
    icon: TrendingUp,
    iconColor: '#f5a623',
    path: (id: string) => `/tontine/${id}/tours`,
  },
} as const

function userTontines(tontines: Tontine[], userName: string | undefined, userId: string | undefined) {
  if (!userName && !userId) return tontines
  return tontines.filter((t) =>
    t.members.some((m) => m.name === userName || m.id === userId)
  )
}

export default function TontinePickerModal({ action, onClose }: TontinePickerModalProps) {
  const navigate = useNavigate()
  const user = useAppStore((s) => s.user)
  const tontines = useAppStore((s) => s.tontines)
  const cfg = config[action]
  const Icon = cfg.icon

  const available = userTontines(tontines, user?.name, user?.id)

  const handleSelect = (id: string) => {
    navigate(cfg.path(id))
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-end">
      <div className="bg-white rounded-t-3xl w-full max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: cfg.iconColor + '18' }}
            >
              <Icon size={20} color={cfg.iconColor} />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-gray-900">{cfg.title}</h3>
              <p className="text-xs text-gray-400 font-semibold">{cfg.subtitle}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {available.length === 0 ? (
            <p className="text-center text-gray-400 font-semibold py-8">Aucune tontine disponible</p>
          ) : (
            available.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelect(t.id)}
                className="w-full bg-white rounded-2xl p-4 flex items-center gap-4 border-2 border-gray-100 hover:border-[#1a5c3a]/30 active:scale-98 transition-all shadow-sm text-left"
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: t.color + '15' }}
                >
                  <TontineIcon name={t.icon} size={22} color={t.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-bold text-gray-900 text-sm truncate">{t.name}</p>
                  <p className="text-xs text-gray-500 font-semibold mt-0.5">
                    {t.amount.toLocaleString('fr-FR')} F · {t.frequency === 'monthly' ? 'Mensuelle' : 'Hebdomadaire'}
                  </p>
                  <p className="text-xs text-[#1a5c3a] font-bold mt-1">
                    Échéance : {new Date(t.nextDue).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                  </p>
                </div>
                <ChevronRight size={18} className="text-gray-300 flex-shrink-0" />
              </button>
            ))
          )}
        </div>

        <div className="border-t border-gray-100 px-6 pt-4 pb-28">
          <button
            type="button"
            onClick={onClose}
            className="w-full h-12 border-2 border-gray-200 rounded-2xl font-display font-bold text-gray-600"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  )
}
