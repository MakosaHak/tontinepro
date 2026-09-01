import type { Tontine, User } from '@/store/appStore'

/** Admin complet : créateur ou rôle admin sur la tontine. */
export function isTontineAdmin(tontine: Tontine, user: User | null): boolean {
  if (!user) return false
  if (tontine.userRole === 'admin') return true
  if (tontine.createdByUserId === user.id) return true
  const member = tontine.members.find((m) => m.name === user.name || m.id === user.id)
  return member?.role === 'admin'
}

/** Peut gérer cycles et membres — réservé aux administrateurs. */
export function canManageTontine(tontine: Tontine, user: User | null): boolean {
  return isTontineAdmin(tontine, user)
}

export const TONTINE_COLORS = ['#1a5c3a', '#7c3aed', '#e8621a', '#2563eb', '#c0392b', '#f5a623'] as const

export const TONTINE_ICON_OPTIONS = [
  { id: 'users' as const, label: 'Famille' },
  { id: 'building' as const, label: 'Quartier' },
  { id: 'heart' as const, label: 'Amis' },
  { id: 'home' as const, label: 'Maison' },
  { id: 'landmark' as const, label: 'Association' },
]
