import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, UserPlus, Trash2, Crown, AlertCircle, CheckCircle, Search, User, Phone, X } from 'lucide-react'
import { isTontineAdmin } from '@/lib/tontineUtils'
import { useAppStore } from '@/store/appStore'

export default function Members() {
  const { id } = useParams()
  const navigate = useNavigate()
  const user = useAppStore((s) => s.user)
  const { tontines, removeMember, addMember } = useAppStore()
  const t = tontines.find((x) => x.id === id)
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')

  if (!t) return null

  const isAdmin = isTontineAdmin(t, user)

  const filtered = t.members.filter((m) =>
    m.name.toLowerCase().includes(query.toLowerCase())
  )

  const statusConfig = {
    ok: { icon: CheckCircle, color: '#1a5c3a', bg: '#1a5c3a15', label: 'À jour' },
    late: { icon: AlertCircle, color: '#e8621a', bg: '#e8621a15', label: 'En retard' },
    pending: { icon: AlertCircle, color: '#f5a623', bg: '#f5a62315', label: 'En attente' },
  }

  const closeModal = () => {
    setShowAdd(false)
    setName('')
    setPhone('')
    setError('')
  }

  const handleAddMember = async () => {
    if (!name.trim()) {
      setError("Indiquez le nom complet du membre.")
      return
    }
    if (!phone.trim()) {
      setError("Indiquez le numéro de téléphone.")
      return
    }

    try {
      await addMember(t.id, { name: name.trim(), phone: phone.trim() })
      closeModal()
    } catch {
      setError("Impossible d'ajouter le membre. Réessayez.")
    }
  }

  return (
    <div className="min-h-screen bg-[#fdf8f3] pb-28">
      <div className="bg-[#1a5c3a] px-6 pt-14 pb-6 relative overflow-hidden">
        <div className="absolute inset-0 pattern-kente" />
        <div className="relative z-10">
          <button onClick={() => navigate(`/tontine/${id}`)} className="flex items-center gap-2 text-white/80 mb-4">
            <ArrowLeft size={20} /> <span className="font-semibold text-sm">Retour</span>
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display font-bold text-2xl text-white">Membres</h1>
              <p className="text-[#a3d9b5] text-sm">{t.memberCount} participants · {t.name}</p>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowAdd(true)}
                className="w-11 h-11 rounded-2xl bg-[#f5a623] flex items-center justify-center shadow-lg"
              >
                <UserPlus size={20} color="white" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="px-6 pt-4 space-y-4">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un membre…"
            className="w-full h-12 bg-white border border-gray-200 rounded-2xl pl-12 pr-4 text-gray-900 font-semibold focus:border-[#1a5c3a] outline-none shadow-sm"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'À jour', count: t.members.filter(m => m.status === 'ok').length, color: '#1a5c3a' },
            { label: 'En retard', count: t.members.filter(m => m.status === 'late').length, color: '#e8621a' },
            { label: 'Admins', count: t.members.filter(m => m.role === 'admin').length, color: '#7c3aed' },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl p-3 text-center shadow-sm">
              <p className="font-display font-bold text-xl" style={{ color: s.color }}>{s.count}</p>
              <p className="text-xs text-gray-400 font-semibold">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.map((m) => {
            const sc = statusConfig[m.status]
            return (
              <div key={m.id} className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm border border-gray-50">
                <div className="relative flex-shrink-0">
                  <img src={m.avatar} alt={m.name} className="w-13 h-13 rounded-2xl object-cover" style={{ width: 52, height: 52 }} />
                  {m.role === 'admin' && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-[#f5a623] rounded-full flex items-center justify-center">
                      <Crown size={10} color="white" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-display font-bold text-gray-900">{m.name}</p>
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ backgroundColor: sc.bg }}>
                      <sc.icon size={12} style={{ color: sc.color }} />
                      <span className="text-xs font-bold" style={{ color: sc.color }}>{sc.label}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-400 font-semibold flex items-center gap-1">
                      {m.role === 'admin' ? (
                        <><Crown size={12} className="text-[#f5a623]" /> Administrateur</>
                      ) : (
                        <><User size={12} /> Membre</>
                      )}
                    </span>
                    {m.penalty > 0 && (
                      <span className="text-xs font-bold text-[#e8621a]">
                        Pénalité : {m.penalty.toLocaleString('fr-FR')} F
                      </span>
                    )}
                  </div>
                </div>
                {isAdmin && m.role !== 'admin' && (
                  <button
                    type="button"
                    onClick={() => void removeMember(t.id, m.id)}
                    className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center flex-shrink-0"
                  >
                    <Trash2 size={16} color="#c0392b" />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-end">
          <div className="bg-white rounded-t-3xl w-full max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-gray-100">
              <h3 className="font-display font-bold text-xl text-gray-900">Ajouter un membre</h3>
              <button type="button" onClick={closeModal} className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 flex items-center gap-1">
                  <User size={12} /> Nom complet
                </label>
                <input
                  value={name}
                  onChange={(e) => { setName(e.target.value); setError('') }}
                  placeholder="Ex : Moussa Koné"
                  className="w-full h-12 border-2 border-gray-200 rounded-2xl px-4 font-semibold outline-none focus:border-[#1a5c3a] text-gray-900"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 flex items-center gap-1">
                  <Phone size={12} /> Numéro de téléphone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => { setPhone(e.target.value); setError('') }}
                  placeholder="+221 77 000 00 00"
                  className="w-full h-12 border-2 border-gray-200 rounded-2xl px-4 font-semibold outline-none focus:border-[#1a5c3a] text-gray-900"
                />
              </div>
              {error && (
                <p className="text-sm font-bold text-[#c0392b] bg-red-50 rounded-xl px-4 py-3">{error}</p>
              )}
            </div>

            <div className="border-t border-gray-100 bg-white px-6 pt-4 pb-28 shadow-[0_-8px_24px_rgba(0,0,0,0.06)]">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 h-12 border-2 border-gray-200 rounded-2xl font-display font-bold text-gray-600"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleAddMember}
                  className="flex-1 h-12 bg-[#1a5c3a] rounded-2xl font-display font-bold text-white flex items-center justify-center gap-2"
                >
                  <UserPlus size={18} /> Ajouter
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
