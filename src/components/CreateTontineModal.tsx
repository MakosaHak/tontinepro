import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Users, Wallet, Calendar, Palette } from 'lucide-react'
import { TontineIcon, type TontineIconName } from '@/lib/icons'
import { TONTINE_COLORS, TONTINE_ICON_OPTIONS } from '@/lib/tontineUtils'
import { useAppStore } from '@/store/appStore'

interface CreateTontineModalProps {
  onClose: () => void
}

function defaultDueDate(frequency: 'weekly' | 'monthly'): string {
  const d = new Date()
  if (frequency === 'weekly') d.setDate(d.getDate() + 7)
  else d.setMonth(d.getMonth() + 1)
  return d.toISOString().split('T')[0]
}

export default function CreateTontineModal({ onClose }: CreateTontineModalProps) {
  const navigate = useNavigate()
  const user = useAppStore((s) => s.user)
  const addTontine = useAppStore((s) => s.addTontine)

  const [name, setName] = useState('')
  const [amount, setAmount] = useState('10000')
  const [frequency, setFrequency] = useState<'weekly' | 'monthly'>('monthly')
  const [firstDueDate, setFirstDueDate] = useState(defaultDueDate('monthly'))
  const [icon, setIcon] = useState<TontineIconName>('users')
  const [color, setColor] = useState<string>(TONTINE_COLORS[0])
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  const handleFrequencyChange = (f: 'weekly' | 'monthly') => {
    setFrequency(f)
    setFirstDueDate(defaultDueDate(f))
  }

  const handleSubmit = async () => {
    if (!user) return
    if (!name.trim()) {
      setError("Indiquez un nom pour la tontine.")
      return
    }
    const parsedAmount = parseInt(amount.replace(/\s/g, ""), 10)
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Indiquez une mise valide par membre.")
      return
    }
    if (!firstDueDate) {
      setError("Indiquez la date du premier cycle.")
      return
    }

    try {
      const id = await addTontine({
        name: name.trim(),
        amount: parsedAmount,
        frequency,
        icon,
        color,
        firstDueDate,
        description: description.trim() || undefined,
      })
      onClose()
      navigate(`/tontine/${id}`)
    } catch {
      setError("Impossible de créer la tontine. Réessayez.")
    }
  }

  const parsedAmount = parseInt(amount.replace(/\s/g, ''), 10) || 0

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-end">
      <div className="bg-white rounded-t-3xl w-full max-h-[92vh] flex flex-col">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h3 className="font-display font-bold text-xl text-gray-900">Créer une tontine</h3>
            <p className="text-xs text-gray-400 font-semibold mt-0.5">Vous serez administrateur</p>
          </div>
          <button type="button" onClick={onClose} className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 flex items-center gap-1">
              <Users size={12} /> Nom de la tontine
            </label>
            <input
              value={name}
              onChange={(e) => { setName(e.target.value); setError('') }}
              placeholder="Ex : Tontine Amis du Bureau"
              className="w-full h-12 border-2 border-gray-200 rounded-2xl px-4 font-semibold text-gray-900 focus:border-[#1a5c3a] outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">Description (optionnel)</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex : Épargne entre collègues"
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
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full h-12 border-2 border-gray-200 rounded-2xl px-4 font-semibold text-gray-900 focus:border-[#1a5c3a] outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">Fréquence</label>
            <div className="flex bg-gray-100 rounded-2xl p-1">
              <button
                type="button"
                onClick={() => handleFrequencyChange('monthly')}
                className={`flex-1 py-2.5 rounded-xl font-display font-bold text-sm transition-all ${frequency === 'monthly' ? 'bg-white text-[#1a5c3a] shadow-sm' : 'text-gray-500'}`}
              >
                Mensuelle
              </button>
              <button
                type="button"
                onClick={() => handleFrequencyChange('weekly')}
                className={`flex-1 py-2.5 rounded-xl font-display font-bold text-sm transition-all ${frequency === 'weekly' ? 'bg-white text-[#1a5c3a] shadow-sm' : 'text-gray-500'}`}
              >
                Hebdomadaire
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 flex items-center gap-1">
              <Calendar size={12} /> Date du premier cycle
            </label>
            <input
              type="date"
              value={firstDueDate}
              onChange={(e) => setFirstDueDate(e.target.value)}
              className="w-full h-12 border-2 border-gray-200 rounded-2xl px-4 font-semibold text-gray-900 focus:border-[#1a5c3a] outline-none"
            />
            <p className="text-xs text-gray-400 font-semibold mt-1">
              Vous serez le premier bénéficiaire. Cagnotte initiale : {parsedAmount.toLocaleString('fr-FR')} F (1 membre).
            </p>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1">
              <Palette size={12} /> Icône
            </label>
            <div className="flex gap-2 flex-wrap">
              {TONTINE_ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setIcon(opt.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition-all ${icon === opt.id ? 'border-[#1a5c3a] bg-[#1a5c3a]/5' : 'border-gray-100'}`}
                >
                  <TontineIcon name={opt.id} size={18} color={icon === opt.id ? '#1a5c3a' : '#94a3b8'} />
                  <span className="text-xs font-bold text-gray-700">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 block">Couleur</label>
            <div className="flex gap-2 flex-wrap">
              {TONTINE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-10 h-10 rounded-xl border-2 transition-all ${color === c ? 'border-gray-900 scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm font-bold text-[#c0392b] bg-red-50 rounded-xl px-4 py-3">{error}</p>
          )}
        </div>

        <div className="border-t border-gray-100 bg-white px-6 pt-4 pb-28 shadow-[0_-8px_24px_rgba(0,0,0,0.06)]">
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 h-12 border-2 border-gray-200 rounded-2xl font-display font-bold text-gray-600">
              Annuler
            </button>
            <button type="button" onClick={handleSubmit} className="flex-1 h-12 bg-[#1a5c3a] rounded-2xl font-display font-bold text-white">
              Créer la tontine
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
