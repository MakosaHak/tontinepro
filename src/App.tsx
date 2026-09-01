import { useEffect } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { Loader2 } from "lucide-react"
import { useAppStore } from "@/store/appStore"
import BottomNav from "@/components/BottomNav"
import Auth from "@/pages/Auth"
import Dashboard from "@/pages/Dashboard"
import TontineDetail from "@/pages/TontineDetail"
import Members from "@/pages/Members"
import Cotiser from "@/pages/Cotiser"
import Tours from "@/pages/Tours"
import Rapports from "@/pages/Rapports"
import Profil from "@/pages/Profil"
import Notifications from "@/pages/Notifications"
import AllTontines from "@/pages/AllTontines"

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#fdf8f3] flex items-center justify-center">
      <div className="text-center">
        <Loader2 size={36} className="animate-spin text-[#1a5c3a] mx-auto mb-3" />
        <p className="font-display font-bold text-[#1a5c3a]">Chargement...</p>
      </div>
    </div>
  )
}

function ProtectedRoutes() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated)
  if (!isAuthenticated) return <Navigate to="/auth" replace />

  return (
    <div className="max-w-md mx-auto min-h-screen relative">
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/tontines" element={<AllTontines />} />
        <Route path="/tontine/:id" element={<TontineDetail />} />
        <Route path="/tontine/:id/membres" element={<Members />} />
        <Route path="/tontine/:id/cotiser" element={<Cotiser />} />
        <Route path="/tontine/:id/tours" element={<Tours />} />
        <Route path="/tontine/:id/rapports" element={<Rapports />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <BottomNav />
    </div>
  )
}

export default function App() {
  const initializeAuth = useAppStore((s) => s.initializeAuth)
  const isAuthReady = useAppStore((s) => s.isAuthReady)

  useEffect(() => {
    void initializeAuth()
  }, [initializeAuth])

  if (!isAuthReady) {
    return <LoadingScreen />
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthWrapper />} />
        <Route path="/*" element={<ProtectedRoutes />} />
      </Routes>
    </BrowserRouter>
  )
}

function AuthWrapper() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated)
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return (
    <div className="max-w-md mx-auto min-h-screen">
      <Auth />
    </div>
  )
}
