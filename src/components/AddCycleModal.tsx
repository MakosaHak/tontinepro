import { useMemo, useState } from 'react'
import { Calendar, User, Wallet, X, RotateCcw } from 'lucide-react'
import { useAppStore, type Tontine } from '@/store/appStore'

interface AddCycleModalProps {
  tontine: Tontine
  onClose: () => void
}

function nextDefaultDate(tontine: Tontine): string {
  const last = tontine.tours.at(-1)?.date
  const base = last ? new Date(last) : new Date()
  if (tontine.frequency === 'weekly') base.setDate(base.getDate() + 7)
  else base.setMonth(base.getMonth() + 1)
  return base.toISOString().split('T')[0]
}

export default function AddCycleModal({ tontine, onClose }: AddCycleModalProps) {
  const addContributionCycle = useAppStore((s) => s.addContributionCycle)
  const [memberId, setMemberId] = useState('')
  const [dueDate, setDueDate] = useState(nextDefaultDate(tontine))
  const [amountPerMember, setAmountPerMember] = useState(String(tontine.amount))
  const [label, setLabel] = useState('')
  const [startImmediately, setStartImmediately] = useState(!tontine.tours.some((t) => t.status === 'current'))
  const [error, setError] = useState('')

  const potAmount = useMemo(() => {
    const n = parseInt(amountPerMember.replace(/\s/g, ''), 10)
    if (Number.isNaN(n) || n <= 0) return 0
    return n * tontine.memberCount
  }, [amountPerMember, tontine.memberCount])

  const membersWithoutCurrentTour = tontine.members

  const handleSubmit = async () => {
    if (!memberId) {
      setError("Sélectionnez un bénéficiaire.")
      return
    }
    const amount = parseInt(amountPerMember.replace(/\s/g, ""), 10)
    if (Number.isNaN(amount) || amount <= 0) {
      setError("Indiquez une mise valide par membre.")
      return
    }
    if (!dueDate) {
      setError("Indiquez une date d'échéance.")
      return
    }

    try {
      await addContributionCycle(tontine.id, {
        memberId,
        dueDate,
        amountPerMember: amount,
        label: label.trim() || undefined,
        startImmediately,
      })
      onClose()
    } catch {
      setError("Impossible d'ajouter le cycle. Réessayez.")
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-end">
      <div className="bg-white rounded-t-3xl w-full max-h-[92vh] flex flex-col">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h3 className="font-display font-bold text-xl text-gray-900">Nouveau cycle de cotisation</h3>
            <p className="text-xs text-gray-400 font-semibold mt-0.5">{tontine.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center"
          >
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 flex items-center gap-1">
              <User size={12} /> Bénéficiaire du cycle
            </label>
            <select
              value={memberId}
              onChange={(e) => {
                setMemberId(e.target.value)
                setError('')
              }}
              className="w-full h-12 border-2 border-gray-200 rounded-2xl px-4 font-semibold text-gray-900 focus:border-[#1a5c3a] outline-none bg-white"
            >
              <option value="">Choisir un membre…</option>
              {membersWithoutCurrentTour.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 flex items-center gap-1">
              <Calendar size={12} /> Date limite de cotisation
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full h-12 border-2 border-gray-200 rounded-2xl px-4 font-semibold text-gray-900 focus:border-[#1a5c3a] outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 flex items-center gap-1">
              <Wallet size={12} /> Mise par membre (F CFA)
            </label>
            <input
              type="number"
              min={1}
              value={amountPerMember}
              onChange={(e) => setAmountPerMember(e.target.value)}
              className="w-full h-12 border-2 border-gray-200 rounded-2xl px-4 font-semibold text-gray-900 focus:border-[#1a5c3a] outline-none"
            />
          </div>

          <div className="bg-[#1a5c3a]/5 border border-[#1a5c3a]/15 rounded-2xl p-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Cagnotte totale estimée</p>
            <p className="font-display font-bold text-2xl text-[#1a5c3a]">
              {potAmount.toLocaleString('fr-FR')} F
            </p>
            <p className="text-xs text-gray-500 font-semibold mt-1">
              {tontine.memberCount} membres × {parseInt(amountPerMember || '0', 10).toLocaleString('fr-FR')} F
            </p>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">
              Libellé du cycle (optionnel)
            </label>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Ex : Cycle septembre 2026"
              className="w-full h-12 border-2 border-gray-200 rounded-2xl px-4 font-semibold text-gray-900 focus:border-[#1a5c3a] outline-none"
            />
          </div>

          <label className="flex items-start gap-3 bg-gray-50 rounded-2xl p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={startImmediately}
              onChange={(e) => setStartImmediately(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#1a5c3a]"
            />
            <div>
              <p className="font-display font-bold text-sm text-gray-900">Démarrer ce cycle immédiatement</p>
              <p className="text-xs text-gray-500 font-semibold mt-0.5">
                Le cycle en cours sera clôturé et les membres pourront cotiser pour ce nouveau tour.
              </p>
            </div>
          </label>

          {error && (
            <p className="text-sm font-bold text-[#c0392b] bg-red-50 rounded-xl px-4 py-3">{error}</p>
          )}
        </div>

        <div className="border-t border-gray-100 bg-white px-6 pt-4 pb-28 shadow-[0_-8px_24px_rgba(0,0,0,0.06)]">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 border-2 border-gray-200 rounded-2xl font-display font-bold text-gray-600"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="flex-1 h-12 bg-[#1a5c3a] rounded-2xl font-display font-bold text-white flex items-center justify-center gap-2"
            >
              <RotateCcw size={16} /> Créer le cycle
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
