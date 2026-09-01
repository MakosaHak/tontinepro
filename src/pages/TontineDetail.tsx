import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Users, Calendar, FileText, Wallet, Share2, QrCode, Settings, ChevronRight, RotateCcw, CircleDot } from 'lucide-react'
import { useState } from 'react'
import { TontineIcon } from '@/lib/icons'
import { canManageTontine, isTontineAdmin } from '@/lib/tontineUtils'
import AddCycleModal from '@/components/AddCycleModal'
import { useAppStore } from '@/store/appStore'

function fmt(n: number) {
  return n.toLocaleString('fr-FR') + ' F'
}

export default function TontineDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const tontines = useAppStore((s) => s.tontines)
  const user = useAppStore((s) => s.user)
  const t = tontines.find((x) => x.id === id)
  const [showAddCycle, setShowAddCycle] = useState(false)

  if (!t) return <div className="p-6 text-center">Tontine introuvable</div>

  const canManage = canManageTontine(t, user)
  const isAdmin = isTontineAdmin(t, user)

  const done = t.tours.filter((r) => r.status === 'done').length
  const progress = (done / t.tours.length) * 100

  const navCards = [
    { icon: Users, label: 'Membres', sub: `${t.memberCount} participants`, path: `/tontine/${id}/membres`, color: '#7c3aed' },
    { icon: Wallet, label: 'Cotiser', sub: fmt(t.amount), path: `/tontine/${id}/cotiser`, color: '#1a5c3a' },
    { icon: Calendar, label: 'Calendrier', sub: `${done}/${t.tours.length} tours`, path: `/tontine/${id}/tours`, color: '#f5a623' },
    { icon: FileText, label: 'Rapports', sub: `${t.transactions.length} opérations`, path: `/tontine/${id}/rapports`, color: '#e8621a' },
  ]

  return (
    <div className="min-h-screen bg-[#fdf8f3] pb-28">
      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${t.color} 0%, ${t.color}cc 100%)` }} className="px-6 pt-14 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 pattern-kente opacity-50" />
        <div className="absolute -bottom-8 -right-8 w-40 h-40 rounded-full bg-white/10" />

        <div className="relative z-10">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-white/80 mb-6">
            <ArrowLeft size={20} /> <span className="font-semibold text-sm">Retour</span>
          </button>

          <div className="flex items-start justify-between">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center mb-2">
                <TontineIcon name={t.icon} size={28} color="white" />
              </div>
              <h1 className="font-display font-bold text-2xl text-white leading-tight">{t.name}</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${t.status === 'active' ? 'bg-white/20 text-white' : 'bg-white/10 text-white/60'}`}>
                  <CircleDot size={10} />
                  {t.status === 'active' ? 'Active' : 'Clôturée'}
                </span>
                <span className="text-xs text-white/60 font-semibold">
                  {t.frequency === 'monthly' ? 'Mensuelle' : 'Hebdomadaire'}
                </span>
              </div>
            </div>
            {isAdmin && (
              <button className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                <Settings size={20} color="white" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="px-6 -mt-10 relative z-10 space-y-4">
        {/* Stats row */}
        <div className="bg-white rounded-3xl shadow-xl p-5">
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="text-center">
              <p className="font-display font-bold text-xl text-gray-900">{fmt(t.amount)}</p>
              <p className="text-xs text-gray-400 font-semibold">Mise / tour</p>
            </div>
            <div className="text-center border-x border-gray-100">
              <p className="font-display font-bold text-xl text-gray-900">{t.memberCount}</p>
              <p className="text-xs text-gray-400 font-semibold">Membres</p>
            </div>
            <div className="text-center">
              <p className="font-display font-bold text-xl" style={{ color: t.color }}>{fmt(t.amount * t.memberCount)}</p>
              <p className="text-xs text-gray-400 font-semibold">Cagnotte</p>
            </div>
          </div>
          {/* Progress */}
          <div className="bg-gray-100 rounded-full h-2 overflow-hidden mb-1">
            <div className="h-full rounded-full transition-all" style={{ backgroundColor: t.color, width: `${progress}%` }} />
          </div>
          <div className="flex justify-between text-xs text-gray-400 font-semibold">
            <span>{done} tours effectués</span>
            <span>{t.tours.length - done} restants</span>
          </div>
        </div>

        {/* Current beneficiary */}
        <div className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm">
          <img src={t.currentBeneficiaryAvatar} alt={t.currentBeneficiary} className="w-12 h-12 rounded-xl object-cover" />
          <div className="flex-1">
            <p className="text-xs text-gray-400 font-semibold">Bénéficiaire actuel</p>
            <p className="font-display font-bold text-gray-900">{t.currentBeneficiary}</p>
            <p className="text-xs text-[#1a5c3a] font-semibold">
              {new Date(t.nextDue).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: t.color + '15' }}>
            <Calendar size={18} style={{ color: t.color }} />
          </div>
        </div>

        {/* Navigation grid */}
        <div className="grid grid-cols-2 gap-3">
          {navCards.map((c) => (
            <button
              key={c.path}
              onClick={() => navigate(c.path)}
              className="bg-white rounded-2xl p-4 text-left active:scale-97 transition-transform shadow-sm border border-gray-50"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: c.color + '15' }}>
                <c.icon size={20} style={{ color: c.color }} />
              </div>
              <p className="font-display font-bold text-gray-900 text-sm">{c.label}</p>
              <p className="text-xs text-gray-400 font-semibold mt-0.5">{c.sub}</p>
            </button>
          ))}
        </div>

        {/* Admin: new cycle */}
        {canManage && (
          <button
            type="button"
            onClick={() => setShowAddCycle(true)}
            className="w-full bg-[#1a5c3a] rounded-2xl p-4 flex items-center justify-center gap-2 text-white font-display font-bold text-sm shadow-lg shadow-[#1a5c3a]/20 active:scale-98 transition-transform"
          >
            <RotateCcw size={18} /> Nouveau cycle de cotisation
          </button>
        )}

        {/* Invite section */}
        {isAdmin && (
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <p className="font-display font-bold text-gray-900 text-sm mb-3">Inviter des membres</p>
            <div className="flex gap-3">
              <button className="flex-1 h-12 bg-[#1a5c3a]/10 rounded-xl flex items-center justify-center gap-2 text-[#1a5c3a] font-bold text-sm font-display">
                <Share2 size={16} /> Partager le lien
              </button>
              <button className="flex-1 h-12 bg-[#f5a623]/10 rounded-xl flex items-center justify-center gap-2 text-[#f5a623] font-bold text-sm font-display">
                <QrCode size={16} /> QR Code
              </button>
            </div>
          </div>
        )}

        {/* Admin settings */}
        {isAdmin && (
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <p className="font-display font-bold text-gray-900 text-sm mb-3">Paramètres admin</p>
            <div className="space-y-2">
              {[
                'Pénalité de retard : 10% / mois',
                'Ordre : Tirage au sort',
                'Notifications automatiques : Activées',
              ].map((item) => (
                <div key={item} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="text-sm text-gray-600 font-semibold">{item}</span>
                  <ChevronRight size={16} className="text-gray-300" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showAddCycle && <AddCycleModal tontine={t} onClose={() => setShowAddCycle(false)} />}
    </div>
  )
}
