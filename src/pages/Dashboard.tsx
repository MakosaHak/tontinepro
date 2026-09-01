import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, CreditCard, Calendar, TrendingUp, ChevronRight, Plus } from 'lucide-react'
import { Hand, TontineIcon } from '@/lib/icons'
import CreateTontineModal from '@/components/CreateTontineModal'
import TontinePickerModal, { type TontinePickerAction } from '@/components/TontinePickerModal'
import { useAppStore } from '@/store/appStore'

function fmt(n: number) {
  return n.toLocaleString('fr-FR') + ' F'
}

export default function Dashboard() {
  const location = useLocation()
  const { user, tontines, createTontineModalOpen, setCreateTontineModalOpen } = useAppStore()
  const navigate = useNavigate()
  const [pickerAction, setPickerAction] = useState<TontinePickerAction | null>(null)

  useEffect(() => {
    if (location.state?.openCreateTontine) {
      setCreateTontineModalOpen(true)
      navigate('/dashboard', { replace: true, state: {} })
    }
  }, [location.state, navigate, setCreateTontineModalOpen])

  const totalBalance = tontines.reduce((s, t) => s + t.totalCollected, 0)
  const totalCotise = tontines.reduce((s, t) => s + t.amount, 0)
  const nextTontine = [...tontines].sort((a, b) => new Date(a.nextDue).getTime() - new Date(b.nextDue).getTime())[0]

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Bonjour'
    if (h < 18) return 'Bon après-midi'
    return 'Bonsoir'
  }

  return (
    <div className="min-h-screen bg-[#fdf8f3] pb-28">
      {/* Header */}
      <div className="bg-[#1a5c3a] px-6 pt-14 pb-24 relative overflow-hidden">
        <div className="absolute inset-0 pattern-kente" />
        <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-[#f5a623]/15" />
        <div className="absolute bottom-4 right-12 w-16 h-16 rounded-full bg-[#e8621a]/15" />
        <div className="absolute top-16 left-2 w-8 h-8 rotate-12 bg-[#f5a623]/10 rounded-lg" />

        <div className="relative z-10 flex items-center justify-between mb-8">
          <div>
            <p className="text-[#a3d9b5] text-sm font-semibold">{greeting()},</p>
            <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
              {user?.name?.split(' ')[0]}
              <Hand size={22} className="text-[#f5a623]" />
            </h1>
          </div>
          <img
            src={user?.avatar}
            alt={user?.name}
            className="w-11 h-11 rounded-full border-2 border-[#f5a623] object-cover"
          />
        </div>

        {/* Summary card */}
        <div className="relative z-10 bg-white/10 backdrop-blur-sm rounded-3xl p-5 border border-white/20">
          <p className="text-[#a3d9b5] text-xs font-bold uppercase tracking-wider mb-1">Épargne totale gérée</p>
          <p className="font-display text-3xl font-bold text-white mb-4">{fmt(totalBalance)}</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/10 rounded-2xl p-3">
              <p className="text-[#a3d9b5] text-xs font-semibold mb-0.5">Ma cotisation</p>
              <p className="font-display text-lg font-bold text-white">{fmt(totalCotise)}</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-3">
              <p className="text-[#a3d9b5] text-xs font-semibold mb-0.5">Prochain paiement</p>
              <p className="font-display text-lg font-bold text-[#f5a623]">
                {nextTontine ? new Date(nextTontine.nextDue).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '—'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content shifted up */}
      <div className="px-6 -mt-12 relative z-10">
        {/* Next Tour card */}
        {nextTontine && (
          <div className="bg-white rounded-3xl shadow-xl p-5 mb-5 border border-gray-50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#f5a623]/15 flex items-center justify-center">
                  <Calendar size={16} color="#f5a623" />
                </div>
                <p className="font-display font-bold text-gray-900 text-sm">Prochain Bénéficiaire</p>
              </div>
              <span className="text-xs font-bold text-[#1a5c3a] bg-[#1a5c3a]/10 px-2.5 py-1 rounded-full">
                {nextTontine.name.split(' ')[1]}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <img
                src={nextTontine.currentBeneficiaryAvatar}
                alt={nextTontine.currentBeneficiary}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-[#f5a623]/30"
              />
              <div className="flex-1">
                <p className="font-display font-bold text-xl text-gray-900">{nextTontine.currentBeneficiary}</p>
                <p className="text-gray-500 text-sm">
                  Cagnotte de <span className="font-bold text-[#1a5c3a]">{fmt(nextTontine.amount * nextTontine.memberCount)}</span>
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Le {new Date(nextTontine.nextDue).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={() => setPickerAction('cotiser')}
            className="bg-[#1a5c3a] rounded-2xl p-4 flex items-center gap-3 active:scale-97 transition-transform shadow-lg shadow-[#1a5c3a]/15"
          >
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <CreditCard size={20} color="white" />
            </div>
            <div className="text-left">
              <p className="font-display font-bold text-white text-sm">Cotiser</p>
              <p className="text-white/60 text-xs">Payer maintenant</p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setPickerAction('tours')}
            className="bg-[#f5a623] rounded-2xl p-4 flex items-center gap-3 active:scale-97 transition-transform shadow-lg shadow-[#f5a623]/20"
          >
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <TrendingUp size={20} color="white" />
            </div>
            <div className="text-left">
              <p className="font-display font-bold text-white text-sm">Mon Tour</p>
              <p className="text-white/70 text-xs">Calendrier</p>
            </div>
          </button>
        </div>

        {/* My tontines */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-gray-900 text-lg">Mes Tontines</h2>
          <button
            type="button"
            onClick={() => navigate('/tontines')}
            className="text-[#1a5c3a] text-sm font-bold flex items-center gap-0.5"
          >
            Tout voir <ChevronRight size={14} />
          </button>
        </div>

        <div className="space-y-3">
          {tontines.map((t) => (
            <button
              key={t.id}
              onClick={() => navigate(`/tontine/${t.id}`)}
              className="w-full bg-white rounded-2xl p-4 flex items-center gap-4 active:scale-98 transition-transform shadow-sm border border-gray-50"
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: t.color + '15' }}
              >
                <TontineIcon name={t.icon} size={22} color={t.color} />
              </div>
              <div className="flex-1 text-left">
                <div className="flex items-center justify-between">
                  <p className="font-display font-bold text-gray-900 text-sm">{t.name}</p>
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{ color: t.color, backgroundColor: t.color + '15' }}
                  >
                    {t.status === 'active' ? 'Active' : 'Clôturée'}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-gray-500 text-xs">{t.memberCount} membres · {t.frequency === 'monthly' ? 'Mensuelle' : 'Hebdomadaire'}</p>
                  <ChevronRight size={16} className="text-gray-300" />
                </div>
                <div className="mt-2 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ backgroundColor: t.color, width: `${Math.min((t.tours.filter(r => r.status === 'done').length / t.tours.length) * 100, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{t.tours.filter(r => r.status === 'done').length}/{t.tours.length} tours effectués</p>
              </div>
            </button>
          ))}

          {/* Add tontine */}
          <button
            type="button"
            onClick={() => setCreateTontineModalOpen(true)}
            className="w-full border-2 border-dashed border-[#1a5c3a]/30 rounded-2xl p-4 flex items-center justify-center gap-2 text-[#1a5c3a] active:scale-98 transition-transform"
          >
            <Plus size={20} />
            <span className="font-display font-bold text-sm">Créer une tontine</span>
          </button>
        </div>
      </div>

      {createTontineModalOpen && (
        <CreateTontineModal onClose={() => setCreateTontineModalOpen(false)} />
      )}

      {pickerAction && (
        <TontinePickerModal action={pickerAction} onClose={() => setPickerAction(null)} />
      )}
    </div>
  )
}
