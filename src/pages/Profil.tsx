import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Shield, Bell, HelpCircle, LogOut, ChevronRight, Phone, Mail, Lock, Camera, Download, Smartphone } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { usePwaInstall } from '@/hooks/usePwaInstall'
import IosInstallGuide from '@/components/IosInstallGuide'

export default function Profil() {
  const navigate = useNavigate()
  const { user, logout, tontines } = useAppStore()
  const [twoFAEnabled, setTwoFAEnabled] = useState(user?.twoFactorEnabled ?? false)
  const { isInstalled, canInstall, install, showIosGuide, closeIosGuide } = usePwaInstall()

  const handleLogout = async () => {
    await logout()
    navigate("/auth")
  }

  const sections = [
    {
      title: 'Compte',
      items: [
        { icon: Phone, label: 'Téléphone', value: user?.phone, action: () => {} },
        { icon: Mail, label: 'Email', value: user?.email, action: () => {} },
        { icon: Lock, label: 'Mot de passe', value: '••••••••', action: () => {} },
      ],
    },
    {
      title: 'Sécurité',
      items: [
        {
          icon: Shield, label: 'Double authentification (2FA)',
          value: twoFAEnabled ? 'Activée' : 'Désactivée',
          action: () => setTwoFAEnabled(!twoFAEnabled),
          toggle: true,
          toggleValue: twoFAEnabled,
        },
      ],
    },
    {
      title: 'Préférences',
      items: [
        { icon: Bell, label: 'Notifications push', value: 'Activées', action: () => {} },
        { icon: HelpCircle, label: 'Aide & Support', value: '', action: () => {} },
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-[#fdf8f3] pb-28">
      {/* Header */}
      <div className="bg-[#1a5c3a] px-6 pt-14 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 pattern-kente" />
        <div className="absolute -top-4 -right-4 w-32 h-32 rounded-full bg-[#f5a623]/10" />
        <div className="relative z-10">
          <h1 className="font-display font-bold text-2xl text-white mb-1">Mon Profil</h1>
          <p className="text-[#a3d9b5] text-sm">Gérez vos informations personnelles</p>
        </div>
      </div>

      <div className="px-6 -mt-12 relative z-10 space-y-4">
        {/* Profile card */}
        <div className="bg-white rounded-3xl shadow-xl p-5 flex items-center gap-4">
          <div className="relative">
            <img src={user?.avatar} alt={user?.name} className="w-16 h-16 rounded-2xl object-cover" />
            <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-[#f5a623] rounded-full flex items-center justify-center shadow-lg">
              <Camera size={13} color="white" />
            </button>
          </div>
          <div className="flex-1">
            <p className="font-display font-bold text-gray-900 text-xl">{user?.name}</p>
            <p className="text-gray-400 text-sm font-semibold">{user?.phone}</p>
            <p className="text-[#1a5c3a] text-xs font-bold mt-1">
              {tontines.filter(t => t.userRole === 'admin').length} admin · {tontines.length} tontines
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Tontines', value: tontines.length },
            { label: "En tant qu'admin", value: tontines.filter(t => t.userRole === 'admin').length },
            { label: 'Total cotisé', value: `${(tontines.reduce((s, t) => s + t.amount, 0) / 1000).toFixed(0)}k F` },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl p-3 text-center shadow-sm">
              <p className="font-display font-bold text-xl text-[#1a5c3a]">{s.value}</p>
              <p className="text-xs text-gray-400 font-semibold leading-tight">{s.label}</p>
            </div>
          ))}
        </div>

        {isInstalled && (
          <div className="bg-[#1a5c3a]/10 border border-[#1a5c3a]/20 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1a5c3a]/15 flex items-center justify-center">
              <Smartphone size={20} color="#1a5c3a" />
            </div>
            <div>
              <p className="font-display font-bold text-sm text-[#1a5c3a]">Application installée</p>
              <p className="text-xs text-gray-500 font-semibold">TontinePro est sur votre écran d&apos;accueil</p>
            </div>
          </div>
        )}

        {canInstall && (
          <button
            type="button"
            onClick={() => void install()}
            className="w-full bg-[#1a5c3a] rounded-2xl p-4 flex items-center gap-4 shadow-lg shadow-[#1a5c3a]/20 active:scale-98 transition-transform text-left"
          >
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center flex-shrink-0">
              <Download size={22} color="white" />
            </div>
            <div className="flex-1">
              <p className="font-display font-bold text-white text-sm">Télécharger l&apos;application</p>
              <p className="text-white/70 text-xs font-semibold">Installer TontinePro sur votre téléphone</p>
            </div>
            <ChevronRight size={18} color="white" className="opacity-70" />
          </button>
        )}

        {/* Settings sections */}
        {sections.map((section) => (
          <div key={section.title} className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider px-4 pt-4 pb-2">{section.title}</p>
            {section.items.map((item, i) => (
              <button
                key={item.label}
                onClick={item.action}
                className={`w-full flex items-center gap-4 px-4 py-3.5 text-left ${i < section.items.length - 1 ? 'border-b border-gray-50' : ''}`}
              >
                <div className="w-9 h-9 rounded-xl bg-[#1a5c3a]/10 flex items-center justify-center flex-shrink-0">
                  <item.icon size={18} color="#1a5c3a" />
                </div>
                <div className="flex-1">
                  <p className="font-display font-bold text-gray-900 text-sm">{item.label}</p>
                  {item.value && <p className="text-xs text-gray-400 font-semibold">{item.value}</p>}
                </div>
                {'toggle' in item ? (
                  <div
                    className={`w-12 h-6 rounded-full transition-colors flex items-center px-0.5 ${item.toggleValue ? 'bg-[#1a5c3a]' : 'bg-gray-200'}`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${item.toggleValue ? 'translate-x-6' : 'translate-x-0'}`} />
                  </div>
                ) : (
                  <ChevronRight size={16} className="text-gray-300" />
                )}
              </button>
            ))}
          </div>
        ))}

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full h-13 bg-red-50 border border-red-100 rounded-2xl flex items-center justify-center gap-3 text-[#c0392b] font-display font-bold"
          style={{ height: 52 }}
        >
          <LogOut size={20} />
          Se déconnecter
        </button>
      </div>

      {showIosGuide && <IosInstallGuide onClose={closeIosGuide} />}
    </div>
  )
}
