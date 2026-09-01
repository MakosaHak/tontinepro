import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Phone, Lock, Eye, EyeOff, ArrowRight, Zap, Loader2 } from "lucide-react"
import { Handshake, AUTH_PAYMENT_BADGES } from "@/lib/icons"
import { isValidPhone } from "@/lib/phoneAuth"
import { isSupabaseConfigured } from "@/lib/supabase"
import { useAppStore } from "@/store/appStore"

type Step = "login" | "register"

export default function Auth() {
  const [step, setStep] = useState<Step>("login")
  const [showPwd, setShowPwd] = useState(false)
  const [form, setForm] = useState({ phone: "", password: "", name: "" })
  const [localError, setLocalError] = useState("")

  const signInWithPhone = useAppStore((s) => s.signInWithPhone)
  const signUpWithPhone = useAppStore((s) => s.signUpWithPhone)
  const enterDemoMode = useAppStore((s) => s.enterDemoMode)
  const authLoading = useAppStore((s) => s.authLoading)
  const authError = useAppStore((s) => s.authError)
  const clearAuthError = useAppStore((s) => s.clearAuthError)
  const navigate = useNavigate()

  useEffect(() => {
    clearAuthError()
  }, [step, clearAuthError])

  const handleSubmit = async () => {
    setLocalError("")
    clearAuthError()

    if (!isSupabaseConfigured) {
      setLocalError("Supabase n'est pas configuré. Créez un fichier .env avec vos clés Supabase.")
      return
    }

    if (!isValidPhone(form.phone)) {
      setLocalError("Indiquez un numéro valide (ex : +221 77 000 00 00).")
      return
    }

    if (form.password.length < 6) {
      setLocalError("Le mot de passe doit contenir au moins 6 caractères.")
      return
    }

    if (step === "register" && !form.name.trim()) {
      setLocalError("Indiquez votre nom complet.")
      return
    }

    try {
      if (step === "login") {
        await signInWithPhone(form.phone, form.password)
      } else {
        await signUpWithPhone(form.phone, form.password, form.name.trim())
      }
      navigate("/dashboard")
    } catch {
      // authError already set in store
    }
  }

  const handleDemo = () => {
    enterDemoMode()
    navigate("/dashboard")
  }

  const errorMessage = localError || authError

  return (
    <div className="min-h-screen bg-[#fdf8f3] flex flex-col">
      <div className="bg-[#1a5c3a] pt-14 pb-10 px-6 relative overflow-hidden">
        <div className="absolute inset-0 pattern-kente" />
        <div className="absolute top-4 right-8 w-16 h-16 rounded-full bg-[#f5a623]/20" />
        <div className="absolute bottom-2 right-24 w-8 h-8 rounded-full bg-[#e8621a]/20" />
        <div className="absolute top-10 left-4 w-6 h-6 rotate-45 bg-[#f5a623]/10" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-[#f5a623] flex items-center justify-center shadow-lg">
              <Handshake size={24} color="white" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-white">TontinePro</h1>
              <p className="text-[#f5a623] text-sm font-semibold">Épargne solidaire sécurisée</p>
            </div>
          </div>
          <p className="text-white/80 text-sm leading-relaxed">
            Connectez-vous avec votre numéro de téléphone et votre mot de passe.
          </p>
        </div>
      </div>

      <div className="flex-1 px-6 -mt-4">
        <div className="bg-white rounded-3xl shadow-xl p-6">
          <div className="flex bg-gray-100 rounded-2xl p-1 mb-6">
            <button
              type="button"
              onClick={() => setStep("login")}
              className={`flex-1 py-2.5 rounded-xl font-display font-bold text-sm transition-all ${step === "login" ? "bg-white text-[#1a5c3a] shadow-sm" : "text-gray-500"}`}
            >
              Se connecter
            </button>
            <button
              type="button"
              onClick={() => setStep("register")}
              className={`flex-1 py-2.5 rounded-xl font-display font-bold text-sm transition-all ${step === "register" ? "bg-white text-[#1a5c3a] shadow-sm" : "text-gray-500"}`}
            >
              S&apos;inscrire
            </button>
          </div>

          {step === "register" && (
            <div className="mb-4">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">
                Nom complet
              </label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ex : Aminata Diallo"
                className="w-full h-13 border-2 border-gray-200 rounded-2xl px-4 text-gray-900 font-semibold focus:border-[#1a5c3a] outline-none"
              />
            </div>
          )}

          <div className="mb-4">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">
              Numéro de téléphone
            </label>
            <div className="relative">
              <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+221 77 000 00 00"
                className="w-full h-13 border-2 border-gray-200 rounded-2xl pl-12 pr-4 text-gray-900 font-semibold focus:border-[#1a5c3a] outline-none"
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">
              Mot de passe
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPwd ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full h-13 border-2 border-gray-200 rounded-2xl pl-12 pr-12 text-gray-900 font-semibold focus:border-[#1a5c3a] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {errorMessage && (
            <p className="text-sm font-bold text-[#c0392b] bg-red-50 rounded-xl px-4 py-3 mb-4">{errorMessage}</p>
          )}

          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={authLoading}
            className="w-full h-14 bg-[#1a5c3a] text-white font-display font-bold text-lg rounded-2xl flex items-center justify-center gap-2 active:scale-98 transition-transform shadow-lg shadow-[#1a5c3a]/20 disabled:opacity-70"
          >
            {authLoading ? (
              <>
                <Loader2 size={20} className="animate-spin" /> Chargement...
              </>
            ) : (
              <>
                {step === "login" ? "Se connecter" : "S'inscrire"} <ArrowRight size={20} />
              </>
            )}
          </button>

          {step === "login" && (
            <button type="button" className="w-full mt-3 text-center text-[#1a5c3a] font-semibold text-sm py-2">
              Mot de passe oublié ?
            </button>
          )}
        </div>

        <div className="mt-6 mb-8">
          <p className="text-center text-xs text-gray-400 font-semibold mb-3">Paiements acceptés</p>
          <div className="flex justify-center gap-3 flex-wrap">
            {AUTH_PAYMENT_BADGES.map((m) => (
              <span
                key={m.label}
                className="text-xs font-bold text-gray-600 bg-white rounded-xl px-3 py-1.5 shadow-sm flex items-center gap-1.5"
              >
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: m.color }} />
                {m.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDemo}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-1.5 rounded-full border-2 border-dashed border-[#1a5c3a]/40 bg-white/95 px-3.5 py-2 text-xs font-bold text-[#1a5c3a] shadow-lg backdrop-blur-sm active:scale-95 transition-transform font-display"
        title="Accéder à l'app sans authentification (données de démo)"
      >
        <Zap size={14} className="text-[#f5a623]" />
        Mode démo
      </button>
    </div>
  )
}
