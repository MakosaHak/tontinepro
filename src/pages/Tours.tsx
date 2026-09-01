import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Shuffle, CheckCircle, Clock, RotateCcw } from 'lucide-react'
import { canManageTontine, isTontineAdmin } from '@/lib/tontineUtils'
import { useAppStore } from '@/store/appStore'
import AddCycleModal from '@/components/AddCycleModal'

export default function Tours() {
  const { id } = useParams()
  const navigate = useNavigate()
  const tontines = useAppStore((s) => s.tontines)
  const user = useAppStore((s) => s.user)
  const t = tontines.find((x) => x.id === id)
  const [shuffled, setShuffled] = useState(false)
  const [showAddCycle, setShowAddCycle] = useState(false)

  if (!t) return null

  const canManage = canManageTontine(t, user)
  const isAdmin = isTontineAdmin(t, user)

  const statusConfig = {
    done: { icon: CheckCircle, color: '#1a5c3a', bg: '#1a5c3a15', label: 'Distribué', lineColor: '#1a5c3a' },
    current: { icon: Clock, color: '#f5a623', bg: '#f5a62320', label: 'En cours', lineColor: '#f5a623' },
    upcoming: { icon: Clock, color: '#94a3b8', bg: '#f1f5f9', label: 'À venir', lineColor: '#e2e8f0' },
  }

  const done = t.tours.filter((r) => r.status === 'done').length

  return (
    <div className="min-h-screen bg-[#fdf8f3] pb-28">
      <div className="bg-[#f5a623] px-6 pt-14 pb-6 relative overflow-hidden">
        <div className="absolute inset-0 pattern-kente opacity-30" />
        <div className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full bg-white/15" />
        <div className="relative z-10">
          <button onClick={() => navigate(`/tontine/${id}`)} className="flex items-center gap-2 text-white/80 mb-4">
            <ArrowLeft size={20} /> <span className="font-semibold text-sm">Retour</span>
          </button>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="font-display font-bold text-2xl text-white">Calendrier des Tours</h1>
              <p className="text-white/70 text-sm">{done}/{t.tours.length} tours effectués</p>
            </div>
            {canManage && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCycle(true)}
                  className="flex items-center gap-1.5 bg-[#1a5c3a] text-white font-bold text-xs px-3 py-2.5 rounded-2xl font-display shadow-lg"
                >
                  <RotateCcw size={14} /> Cycle
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setShuffled(true)}
                    className="flex items-center gap-1.5 bg-white/20 text-white font-bold text-xs px-3 py-2.5 rounded-2xl font-display"
                  >
                    <Shuffle size={14} /> Tirage
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="px-6 pt-4">
        {shuffled && (
          <div className="bg-[#1a5c3a]/10 border border-[#1a5c3a]/20 rounded-2xl p-4 mb-4 flex items-center gap-3">
            <CheckCircle size={20} color="#1a5c3a" />
            <p className="text-[#1a5c3a] font-bold text-sm">Tirage au sort effectué ! L'ordre a été mis à jour.</p>
          </div>
        )}

        {canManage && (
          <button
            type="button"
            onClick={() => setShowAddCycle(true)}
            className="w-full mb-4 border-2 border-dashed border-[#1a5c3a]/30 rounded-2xl p-4 flex items-center justify-center gap-2 text-[#1a5c3a] font-display font-bold text-sm active:scale-98 transition-transform"
          >
            <RotateCcw size={18} /> Ajouter un nouveau cycle de cotisation
          </button>
        )}

        <div className="bg-white rounded-2xl p-4 mb-5 shadow-sm">
          <div className="flex justify-between text-xs font-bold text-gray-400 mb-2">
            <span>Progression</span>
            <span>{Math.round((done / t.tours.length) * 100)}%</span>
          </div>
          <div className="bg-gray-100 rounded-full h-3 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#f5a623] transition-all"
              style={{ width: `${(done / t.tours.length) * 100}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-2 font-semibold">
            {t.tours.length - done} bénéficiaires restants · Cagnotte de {(t.amount * t.memberCount).toLocaleString('fr-FR')} F / tour
          </p>
        </div>

        <div className="relative">
          <div className="absolute left-[27px] top-0 bottom-0 w-0.5 bg-gray-200" />

          <div className="space-y-3">
            {t.tours.map((tour) => {
              const sc = statusConfig[tour.status]
              const isCurrent = tour.status === 'current'
              return (
                <div key={tour.id} className="flex items-start gap-4 relative">
                  <div
                    className={`w-14 h-14 rounded-2xl flex-shrink-0 flex items-center justify-center z-10 border-2 ${
                      isCurrent ? 'border-[#f5a623] shadow-lg shadow-[#f5a623]/30' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: sc.bg }}
                  >
                    <img src={tour.memberAvatar} alt={tour.memberName} className="w-10 h-10 rounded-xl object-cover" />
                  </div>

                  <div
                    className={`flex-1 bg-white rounded-2xl p-4 shadow-sm border ${
                      isCurrent ? 'border-[#f5a623]/40' : 'border-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-display font-bold text-gray-900 text-sm">{tour.memberName}</p>
                        <p className="text-xs text-gray-400 font-semibold mt-0.5">
                          {new Date(tour.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                        </p>
                      </div>
                      <div className="text-right">
                        <div
                          className="flex items-center gap-1 px-2 py-0.5 rounded-full mb-1"
                          style={{ backgroundColor: sc.bg }}
                        >
                          <sc.icon size={10} style={{ color: sc.color }} />
                          <span className="text-xs font-bold" style={{ color: sc.color }}>{sc.label}</span>
                        </div>
                        <p className="font-display font-bold text-sm" style={{ color: isCurrent ? '#f5a623' : '#1a5c3a' }}>
                          {tour.amount.toLocaleString('fr-FR')} F
                        </p>
                      </div>
                    </div>
                    {isCurrent && (
                      <div className="mt-2 pt-2 border-t border-[#f5a623]/20 flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-[#f5a623] animate-pulse" />
                        <span className="text-xs font-bold text-[#f5a623]">Tour en cours — Cagnotte en attente de distribution</span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {showAddCycle && <AddCycleModal tontine={t} onClose={() => setShowAddCycle(false)} />}
    </div>
  )
}
