import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Search, ChevronRight, Plus } from 'lucide-react'
import { TontineIcon } from '@/lib/icons'
import CreateTontineModal from '@/components/CreateTontineModal'
import { useAppStore } from '@/store/appStore'

export default function AllTontines() {
  const navigate = useNavigate()
  const { tontines, createTontineModalOpen, setCreateTontineModalOpen } = useAppStore()
  const [query, setQuery] = useState('')

  const filtered = tontines.filter((t) =>
    t.name.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-[#fdf8f3] pb-28">
      <div className="bg-[#1a5c3a] px-6 pt-14 pb-6 relative overflow-hidden">
        <div className="absolute inset-0 pattern-kente" />
        <div className="relative z-10">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-white/80 mb-4"
          >
            <ArrowLeft size={20} /> <span className="font-semibold text-sm">Retour</span>
          </button>
          <h1 className="font-display font-bold text-2xl text-white">Toutes mes tontines</h1>
          <p className="text-[#a3d9b5] text-sm">{tontines.length} tontine{tontines.length > 1 ? 's' : ''} enregistrée{tontines.length > 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="px-6 pt-4 space-y-4">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une tontine…"
            className="w-full h-12 bg-white border border-gray-200 rounded-2xl pl-12 pr-4 text-gray-900 font-semibold focus:border-[#1a5c3a] outline-none shadow-sm"
          />
        </div>

        <div className="space-y-3">
          {filtered.length === 0 && (
            <p className="text-center text-gray-400 font-semibold py-10">Aucune tontine trouvée</p>
          )}
          {filtered.map((t) => {
            const done = t.tours.filter((r) => r.status === 'done').length
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate(`/tontine/${t.id}`)}
                className="w-full bg-white rounded-2xl p-4 flex items-center gap-4 active:scale-98 transition-transform shadow-sm border border-gray-50 text-left"
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: t.color + '15' }}
                >
                  <TontineIcon name={t.icon} size={22} color={t.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display font-bold text-gray-900 text-sm truncate">{t.name}</p>
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                      style={{ color: t.color, backgroundColor: t.color + '15' }}
                    >
                      {t.status === 'active' ? 'Active' : 'Clôturée'}
                    </span>
                  </div>
                  <p className="text-gray-500 text-xs mt-1">
                    {t.memberCount} membres · {t.frequency === 'monthly' ? 'Mensuelle' : 'Hebdomadaire'} · {t.amount.toLocaleString('fr-FR')} F
                  </p>
                  <div className="mt-2 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        backgroundColor: t.color,
                        width: `${t.tours.length ? (done / t.tours.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{done}/{t.tours.length} tours effectués</p>
                </div>
                <ChevronRight size={16} className="text-gray-300 flex-shrink-0" />
              </button>
            )
          })}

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
    </div>
  )
}
