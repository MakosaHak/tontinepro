import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle, Download, AlertCircle, Check, Loader2 } from 'lucide-react'
import { PAYMENT_METHODS, PaymentMethodIcon, type PayMethodId } from '@/lib/icons'
import { useAppStore } from '@/store/appStore'

export default function Cotiser() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { tontines, user, addTransaction } = useAppStore()
  const t = tontines.find((x) => x.id === id)
  const [method, setMethod] = useState<PayMethodId | null>(null)
  const [step, setStep] = useState<'form' | 'confirm' | 'success'>('form')

  if (!t) return null

  const userMember = t.members.find((m) => m.name === user?.name)
  const penalty = userMember?.penalty ?? 0
  const total = t.amount + penalty
  const selectedMethod = PAYMENT_METHODS.find((m) => m.id === method)

  const handlePay = () => {
    setStep("confirm")
    setTimeout(() => {
      void addTransaction(t.id, {
        type: "cotisation",
        memberId: userMember?.id ?? "",
        amount: total,
        note: selectedMethod?.label ?? "",
      })
        .then(() => setStep("success"))
        .catch(() => setStep("form"))
    }, 1500)
  }

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-[#fdf8f3] flex flex-col items-center justify-center px-6">
        <div className="bg-white rounded-3xl shadow-xl p-8 w-full text-center">
          <div className="w-20 h-20 rounded-full bg-[#1a5c3a]/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={40} color="#1a5c3a" />
          </div>
          <h2 className="font-display font-bold text-2xl text-gray-900 mb-2">Paiement réussi !</h2>
          <p className="text-gray-500 mb-1">Votre cotisation a bien été enregistrée.</p>
          <p className="font-display font-bold text-3xl text-[#1a5c3a] my-4">{total.toLocaleString('fr-FR')} F CFA</p>

          <div className="bg-gray-50 rounded-2xl p-4 text-left mb-6 space-y-2">
            {[
              ['Tontine', t.name],
              ['Méthode', selectedMethod?.label],
              ['Date', new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })],
              ['Référence', `TPN-${Date.now().toString(36).toUpperCase()}`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm">
                <span className="text-gray-400 font-semibold">{k}</span>
                <span className="text-gray-900 font-bold">{v}</span>
              </div>
            ))}
          </div>

          <button className="w-full h-12 border-2 border-[#1a5c3a] rounded-2xl font-display font-bold text-[#1a5c3a] flex items-center justify-center gap-2 mb-3">
            <Download size={18} /> Télécharger le reçu
          </button>
          <button
            onClick={() => navigate(`/tontine/${id}`)}
            className="w-full h-12 bg-[#1a5c3a] rounded-2xl font-display font-bold text-white"
          >
            Retour à la tontine
          </button>
        </div>
      </div>
    )
  }

  if (step === 'confirm') {
    return (
      <div className="min-h-screen bg-[#fdf8f3] flex flex-col items-center justify-center px-6">
        <div className="bg-white rounded-3xl shadow-xl p-8 w-full text-center">
          <div className="w-16 h-16 rounded-full bg-[#f5a623]/10 flex items-center justify-center mx-auto mb-4 animate-pulse">
            {method && <PaymentMethodIcon id={method} size={24} />}
          </div>
          <Loader2 size={24} className="mx-auto text-[#1a5c3a] animate-spin mb-2" />
          <p className="text-gray-500 font-semibold">Traitement en cours…</p>
          <p className="font-display font-bold text-xl text-gray-900 mt-2">{total.toLocaleString('fr-FR')} F CFA</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#fdf8f3] pb-28">
      <div className="bg-[#1a5c3a] px-6 pt-14 pb-6 relative overflow-hidden">
        <div className="absolute inset-0 pattern-kente" />
        <div className="relative z-10">
          <button onClick={() => navigate(`/tontine/${id}`)} className="flex items-center gap-2 text-white/80 mb-4">
            <ArrowLeft size={20} /> <span className="font-semibold text-sm">Retour</span>
          </button>
          <h1 className="font-display font-bold text-2xl text-white">Payer ma cotisation</h1>
          <p className="text-[#a3d9b5] text-sm">{t.name}</p>
        </div>
      </div>

      <div className="px-6 pt-4 space-y-4">
        <div className="bg-white rounded-3xl shadow-sm p-5">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Détail du paiement</p>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-semibold">Cotisation de base</span>
              <span className="font-display font-bold text-gray-900">{t.amount.toLocaleString('fr-FR')} F</span>
            </div>
            {penalty > 0 && (
              <div className="flex justify-between items-center">
                <span className="text-[#e8621a] font-semibold flex items-center gap-1">
                  <AlertCircle size={14} /> Pénalité retard
                </span>
                <span className="font-display font-bold text-[#e8621a]">+{penalty.toLocaleString('fr-FR')} F</span>
              </div>
            )}
            <div className="border-t border-gray-100 pt-2 flex justify-between items-center">
              <span className="font-display font-bold text-gray-900">Total à payer</span>
              <span className="font-display font-bold text-2xl text-[#1a5c3a]">{total.toLocaleString('fr-FR')} F</span>
            </div>
          </div>
        </div>

        <p className="font-display font-bold text-gray-900">Choisir le moyen de paiement</p>
        <div className="grid grid-cols-2 gap-3">
          {PAYMENT_METHODS.map((m) => (
            <button
              key={m.id}
              onClick={() => setMethod(m.id)}
              className={`bg-white rounded-2xl p-4 flex items-center gap-3 border-2 transition-all active:scale-97 shadow-sm ${
                method === m.id ? 'border-[#1a5c3a] bg-[#1a5c3a]/5' : 'border-gray-100'
              }`}
            >
              <PaymentMethodIcon id={m.id} />
              <div className="text-left">
                <p className="font-display font-bold text-sm text-gray-900 leading-tight">{m.label}</p>
                {method === m.id && (
                  <p className="text-xs text-[#1a5c3a] font-bold flex items-center gap-0.5">
                    <Check size={12} /> Sélectionné
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>

        {method && (
          <>
            {method !== 'card' && method !== 'cash' && (
              <div className="bg-white rounded-2xl p-4 shadow-sm">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Numéro {selectedMethod?.label}
                </p>
                <input
                  type="tel"
                  placeholder="+221 77 000 00 00"
                  defaultValue={user?.phone}
                  className="w-full h-12 border-2 border-gray-200 rounded-xl px-4 font-bold text-gray-900 focus:border-[#1a5c3a] outline-none"
                />
              </div>
            )}

            <button
              onClick={handlePay}
              className="w-full h-14 bg-[#1a5c3a] text-white font-display font-bold text-lg rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-[#1a5c3a]/20 active:scale-98 transition-transform"
            >
              Payer {total.toLocaleString('fr-FR')} F CFA
            </button>
          </>
        )}
      </div>
    </div>
  )
}
