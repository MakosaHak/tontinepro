import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Download, FileText, Filter, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react'
import { useAppStore, TxType } from '@/store/appStore'

const txConfig: Record<TxType, { label: string; color: string; bg: string; Icon: typeof TrendingUp; sign: string }> = {
  cotisation: { label: 'Cotisation', color: '#1a5c3a', bg: '#1a5c3a15', Icon: TrendingUp, sign: '+' },
  cagnotte: { label: 'Cagnotte versée', color: '#7c3aed', bg: '#7c3aed15', Icon: TrendingDown, sign: '−' },
  penalite: { label: 'Pénalité', color: '#e8621a', bg: '#e8621a15', Icon: AlertCircle, sign: '+' },
}

export default function Rapports() {
  const { id } = useParams()
  const navigate = useNavigate()
  const tontines = useAppStore((s) => s.tontines)
  const t = tontines.find((x) => x.id === id)
  const [filter, setFilter] = useState<TxType | 'all'>('all')

  if (!t) return null

  const txs = filter === 'all' ? t.transactions : t.transactions.filter((tx) => tx.type === filter)

  const totalIn = t.transactions.filter(tx => tx.type !== 'cagnotte').reduce((s, tx) => s + tx.amount, 0)
  const totalOut = t.transactions.filter(tx => tx.type === 'cagnotte').reduce((s, tx) => s + tx.amount, 0)

  return (
    <div className="min-h-screen bg-[#fdf8f3] pb-28">
      {/* Header */}
      <div className="bg-[#e8621a] px-6 pt-14 pb-6 relative overflow-hidden">
        <div className="absolute inset-0 pattern-kente opacity-30" />
        <div className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full bg-white/10" />
        <div className="relative z-10">
          <button onClick={() => navigate(`/tontine/${id}`)} className="flex items-center gap-2 text-white/80 mb-4">
            <ArrowLeft size={20} /> <span className="font-semibold text-sm">Retour</span>
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display font-bold text-2xl text-white">Rapports</h1>
              <p className="text-white/70 text-sm">{t.transactions.length} opérations · {t.name}</p>
            </div>
            <button className="flex items-center gap-2 bg-white/20 text-white font-bold text-sm px-4 py-2.5 rounded-2xl font-display">
              <Download size={16} /> Export
            </button>
          </div>
        </div>
      </div>

      <div className="px-6 pt-4 space-y-4">
        {/* Summary */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wide mb-1">Total encaissé</p>
            <p className="font-display font-bold text-xl text-[#1a5c3a]">{totalIn.toLocaleString('fr-FR')} F</p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wide mb-1">Cagnottes versées</p>
            <p className="font-display font-bold text-xl text-[#7c3aed]">{totalOut.toLocaleString('fr-FR')} F</p>
          </div>
        </div>

        {/* Export buttons */}
        <div className="flex gap-3">
          <button className="flex-1 h-11 bg-white border border-gray-200 rounded-xl flex items-center justify-center gap-2 font-display font-bold text-sm text-gray-700 shadow-sm">
            <FileText size={16} color="#e8621a" /> PDF
          </button>
          <button className="flex-1 h-11 bg-white border border-gray-200 rounded-xl flex items-center justify-center gap-2 font-display font-bold text-sm text-gray-700 shadow-sm">
            <Download size={16} color="#1a5c3a" /> Excel
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {([['all', 'Tout'], ['cotisation', 'Cotisations'], ['cagnotte', 'Cagnottes'], ['penalite', 'Pénalités']] as const).map(([val, lbl]) => (
            <button
              key={val}
              onClick={() => setFilter(val)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl font-display font-bold text-sm transition-all ${
                filter === val ? 'bg-[#e8621a] text-white' : 'bg-white text-gray-500 border border-gray-200'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {/* Transactions list */}
        <div className="space-y-2">
          {txs.length === 0 && (
            <div className="text-center py-10 text-gray-400 font-semibold">Aucune opération</div>
          )}
          {txs.map((tx) => {
            const cfg = txConfig[tx.type]
            return (
              <div key={tx.id} className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm border border-gray-50">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: cfg.bg }}>
                  <cfg.Icon size={18} style={{ color: cfg.color }} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-display font-bold text-gray-900 text-sm">{tx.memberName}</p>
                    <p className="font-display font-bold" style={{ color: cfg.color }}>
                      {cfg.sign}{tx.amount.toLocaleString('fr-FR')} F
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="text-xs text-gray-400 font-semibold">{cfg.label} · {tx.note}</span>
                    <span className="text-xs text-gray-400 font-semibold">
                      {new Date(tx.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
