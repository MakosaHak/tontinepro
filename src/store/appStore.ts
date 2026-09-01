import { create } from "zustand"
import { isSupabaseConfigured, supabase } from "@/lib/supabase"
import {
  createContributionCycle,
  createTontine,
  createTransaction,
  addTontineMember,
  getCurrentSessionUserId,
  markNotificationAsRead,
  reloadUserData,
  removeTontineMember,
  signInWithPhone,
  signOut,
  signUpWithPhone,
  fetchProfile,
} from "@/services/supabaseService"

export type Role = "admin" | "member"
export type TontineStatus = "active" | "closed" | "pending"
export type MemberStatus = "ok" | "late" | "pending"
export type TourStatus = "done" | "current" | "upcoming"
export type TxType = "cotisation" | "cagnotte" | "penalite"

export interface User {
  id: string
  name: string
  phone: string
  email: string
  avatar: string
  twoFactorEnabled: boolean
}

export interface Member {
  id: string
  name: string
  avatar: string
  role: Role
  status: MemberStatus
  penalty: number
  joinedAt: string
}

export interface Tour {
  id: string
  memberId: string
  memberName: string
  memberAvatar: string
  date: string
  status: TourStatus
  amount: number
}

export interface Transaction {
  id: string
  type: TxType
  memberId: string
  memberName: string
  amount: number
  date: string
  note: string
}

export type TontineIconName = "users" | "building" | "heart" | "home" | "landmark"

export interface Tontine {
  id: string
  name: string
  icon: TontineIconName
  amount: number
  frequency: "weekly" | "monthly"
  status: TontineStatus
  memberCount: number
  totalCollected: number
  nextDue: string
  currentBeneficiary: string
  currentBeneficiaryAvatar: string
  members: Member[]
  tours: Tour[]
  transactions: Transaction[]
  userRole: Role
  color: string
  createdByUserId?: string
}

export interface Notification {
  id: string
  title: string
  body: string
  type: "reminder" | "late" | "gain" | "info"
  date: string
  read: boolean
}

export interface ContributionCycleInput {
  memberId: string
  dueDate: string
  amountPerMember?: number
  label?: string
  startImmediately?: boolean
}

export interface CreateTontineInput {
  name: string
  amount: number
  frequency: "weekly" | "monthly"
  icon: TontineIconName
  color?: string
  firstDueDate: string
  description?: string
}

interface AppState {
  isAuthenticated: boolean
  isAuthReady: boolean
  authLoading: boolean
  authError: string | null
  isDemoMode: boolean
  user: User | null
  tontines: Tontine[]
  notifications: Notification[]
  createTontineModalOpen: boolean
  initializeAuth: () => Promise<void>
  signInWithPhone: (phone: string, password: string) => Promise<void>
  signUpWithPhone: (phone: string, password: string, name: string) => Promise<void>
  enterDemoMode: () => void
  logout: () => Promise<void>
  loadUserData: () => Promise<void>
  setCreateTontineModalOpen: (open: boolean) => void
  clearAuthError: () => void
  markNotificationRead: (id: string) => Promise<void>
  addMember: (tontineId: string, input: { name: string; phone?: string }) => Promise<void>
  removeMember: (tontineId: string, memberId: string) => Promise<void>
  addTransaction: (
    tontineId: string,
    input: { memberId: string; type: TxType; amount: number; note: string }
  ) => Promise<void>
  addContributionCycle: (tontineId: string, input: ContributionCycleInput) => Promise<void>
  addTontine: (input: CreateTontineInput) => Promise<string>
}

export const mockUser: User = {
  id: "u1",
  name: "Aminata Diallo",
  phone: "+221 77 123 45 67",
  email: "",
  avatar:
    "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=80&h=80&fit=crop&auto=format",
  twoFactorEnabled: false,
}

const mockTontines: Tontine[] = [
  {
    id: "t1",
    name: "Tontine Famille Diallo",
    icon: "users",
    amount: 25000,
    frequency: "monthly",
    status: "active",
    memberCount: 8,
    totalCollected: 175000,
    nextDue: "2026-08-15",
    currentBeneficiary: "Fatou Sow",
    currentBeneficiaryAvatar:
      "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80&h=80&fit=crop&auto=format",
    userRole: "admin",
    color: "#1a5c3a",
    createdByUserId: "u1",
    members: [
      {
        id: "m1",
        name: "Aminata Diallo",
        avatar:
          "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=80&h=80&fit=crop&auto=format",
        role: "admin",
        status: "ok",
        penalty: 0,
        joinedAt: "2026-01-01",
      },
      {
        id: "m2",
        name: "Fatou Sow",
        avatar:
          "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80&h=80&fit=crop&auto=format",
        role: "member",
        status: "ok",
        penalty: 0,
        joinedAt: "2026-01-01",
      },
    ],
    tours: [
      {
        id: "r5",
        memberId: "m2",
        memberName: "Fatou Sow",
        memberAvatar:
          "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80&h=80&fit=crop&auto=format",
        date: "2026-08-15",
        status: "current",
        amount: 200000,
      },
    ],
    transactions: [
      {
        id: "tx1",
        type: "cotisation",
        memberId: "m1",
        memberName: "Aminata Diallo",
        amount: 25000,
        date: "2026-08-01",
        note: "Wave",
      },
    ],
  },
]

const mockNotifications: Notification[] = [
  {
    id: "notif1",
    title: "Cotisation due dans 7 jours",
    body: "Votre cotisation de 25 000 F pour la Tontine Famille Diallo est due le 15 août.",
    type: "reminder",
    date: "2026-08-06",
    read: false,
  },
]

async function hydrateFromSupabase(userId: string) {
  const { tontines, notifications } = await reloadUserData(userId)
  useAppStore.setState({ tontines, notifications })
}

export const useAppStore = create<AppState>((set, get) => ({
  isAuthenticated: false,
  isAuthReady: false,
  authLoading: false,
  authError: null,
  isDemoMode: false,
  user: null,
  tontines: [],
  notifications: [],
  createTontineModalOpen: false,

  initializeAuth: async () => {
    if (!isSupabaseConfigured || !supabase) {
      set({ isAuthReady: true })
      return
    }

    const finish = async (userId: string | null) => {
      if (!userId) {
        set({ isAuthReady: true, isAuthenticated: false, user: null, tontines: [], notifications: [] })
        return
      }

      try {
        const profile = await fetchProfile(userId)
        if (!profile) {
          set({ isAuthReady: true, isAuthenticated: false, user: null })
          return
        }

        set({ isAuthenticated: true, user: profile, isDemoMode: false })
        await hydrateFromSupabase(userId)
        set({ isAuthReady: true })
      } catch {
        set({ isAuthReady: true, isAuthenticated: false, user: null })
      }
    }

    const { data } = await supabase.auth.getSession()
    await finish(data.session?.user.id ?? null)

    supabase.auth.onAuthStateChange(async (_event, session) => {
      if (get().isDemoMode) return
      if (session?.user) {
        const profile = await fetchProfile(session.user.id)
        if (profile) {
          set({ isAuthenticated: true, user: profile })
          await hydrateFromSupabase(session.user.id)
        }
      } else {
        set({ isAuthenticated: false, user: null, tontines: [], notifications: [] })
      }
    })
  },

  signInWithPhone: async (phone, password) => {
    set({ authLoading: true, authError: null })
    try {
      const user = await signInWithPhone(phone, password)
      set({ isAuthenticated: true, user, isDemoMode: false })
      await hydrateFromSupabase(user.id)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Connexion impossible"
      set({ authError: message })
      throw error
    } finally {
      set({ authLoading: false })
    }
  },

  signUpWithPhone: async (phone, password, name) => {
    set({ authLoading: true, authError: null })
    try {
      const user = await signUpWithPhone(phone, password, name)
      set({ isAuthenticated: true, user, isDemoMode: false, tontines: [], notifications: [] })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Inscription impossible"
      set({ authError: message })
      throw error
    } finally {
      set({ authLoading: false })
    }
  },

  enterDemoMode: () => {
    set({
      isAuthenticated: true,
      isDemoMode: true,
      user: mockUser,
      tontines: mockTontines,
      notifications: mockNotifications,
      authError: null,
    })
  },

  logout: async () => {
    const { isDemoMode } = get()
    if (!isDemoMode && isSupabaseConfigured) {
      await signOut()
    }
    set({
      isAuthenticated: false,
      user: null,
      tontines: [],
      notifications: [],
      isDemoMode: false,
      authError: null,
    })
  },

  loadUserData: async () => {
    const userId = get().user?.id ?? (await getCurrentSessionUserId())
    if (!userId || get().isDemoMode) return
    await hydrateFromSupabase(userId)
  },

  clearAuthError: () => set({ authError: null }),

  setCreateTontineModalOpen: (open) => set({ createTontineModalOpen: open }),

  markNotificationRead: async (id) => {
    const { isDemoMode } = get()
    if (!isDemoMode) {
      await markNotificationAsRead(id)
    }
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }))
  },

  addMember: async (tontineId, input) => {
    const { isDemoMode } = get()
    if (!isDemoMode) {
      await addTontineMember(tontineId, input)
      await get().loadUserData()
      return
    }

    set((s) => ({
      tontines: s.tontines.map((t) =>
        t.id === tontineId
          ? {
              ...t,
              members: [
                ...t.members,
                {
                  id: `m-${Date.now()}`,
                  name: input.name,
                  avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(input.name)}&background=1a5c3a&color=fff&size=80`,
                  role: "member",
                  status: "ok",
                  penalty: 0,
                  joinedAt: new Date().toISOString().split("T")[0],
                },
              ],
              memberCount: t.memberCount + 1,
            }
          : t
      ),
    }))
  },

  removeMember: async (tontineId, memberId) => {
    const { isDemoMode } = get()
    if (!isDemoMode) {
      await removeTontineMember(tontineId, memberId)
      await get().loadUserData()
      return
    }

    set((s) => ({
      tontines: s.tontines.map((t) =>
        t.id === tontineId
          ? {
              ...t,
              members: t.members.filter((m) => m.id !== memberId),
              memberCount: t.memberCount - 1,
            }
          : t
      ),
    }))
  },

  addTransaction: async (tontineId, input) => {
    const { isDemoMode, user, tontines } = get()
    const tontine = tontines.find((t) => t.id === tontineId)
    const member = tontine?.members.find((m) => m.id === input.memberId)

    if (!isDemoMode) {
      await createTransaction(tontineId, input)
      await get().loadUserData()
      return
    }

    set((s) => ({
      tontines: s.tontines.map((t) =>
        t.id === tontineId
          ? {
              ...t,
              transactions: [
                {
                  id: `tx-${Date.now()}`,
                  type: input.type,
                  memberId: input.memberId,
                  memberName: member?.name ?? user?.name ?? "",
                  amount: input.amount,
                  date: new Date().toISOString().split("T")[0],
                  note: input.note,
                },
                ...t.transactions,
              ],
            }
          : t
      ),
    }))
  },

  addContributionCycle: async (tontineId, input) => {
    const { isDemoMode, user, tontines } = get()
    const tontine = tontines.find((t) => t.id === tontineId)
    if (!tontine) return

    if (!isDemoMode && user) {
      await createContributionCycle(user.id, tontineId, input, tontine)
      await get().loadUserData()
      return
    }

    const member = tontine.members.find((m) => m.id === input.memberId)
    if (!member) return

    const amountPerMember = input.amountPerMember ?? tontine.amount
    const potAmount = amountPerMember * tontine.memberCount

    let tours = [...tontine.tours]
    if (input.startImmediately) {
      tours = tours.map((tour) =>
        tour.status === "current" ? { ...tour, status: "done" as TourStatus } : tour
      )
    }

    tours.push({
      id: `r-${Date.now()}`,
      memberId: member.id,
      memberName: member.name,
      memberAvatar: member.avatar,
      date: input.dueDate,
      status: input.startImmediately ? "current" : "upcoming",
      amount: potAmount,
    })

    set((s) => ({
      tontines: s.tontines.map((t) =>
        t.id === tontineId
          ? {
              ...t,
              tours,
              amount: amountPerMember,
              ...(input.startImmediately
                ? {
                    nextDue: input.dueDate,
                    currentBeneficiary: member.name,
                    currentBeneficiaryAvatar: member.avatar,
                  }
                : {}),
            }
          : t
      ),
    }))
  },

  addTontine: async (input) => {
    const { user, isDemoMode } = get()
    if (!user) return ""

    if (!isDemoMode) {
      const id = await createTontine(user, input)
      await get().loadUserData()
      return id
    }

    const id = `t-${Date.now()}`
    const memberId = `m-${Date.now()}`
    const today = new Date().toISOString().split("T")[0]

    const tontine: Tontine = {
      id,
      name: input.name,
      icon: input.icon,
      amount: input.amount,
      frequency: input.frequency,
      status: "active",
      memberCount: 1,
      totalCollected: 0,
      nextDue: input.firstDueDate,
      currentBeneficiary: user.name,
      currentBeneficiaryAvatar: user.avatar,
      userRole: "admin",
      color: input.color ?? "#1a5c3a",
      createdByUserId: user.id,
      members: [
        {
          id: memberId,
          name: user.name,
          avatar: user.avatar,
          role: "admin",
          status: "ok",
          penalty: 0,
          joinedAt: today,
        },
      ],
      tours: [
        {
          id: `r-${Date.now()}`,
          memberId,
          memberName: user.name,
          memberAvatar: user.avatar,
          date: input.firstDueDate,
          status: "current",
          amount: input.amount,
        },
      ],
      transactions: [],
    }

    set((s) => ({ tontines: [tontine, ...s.tontines] }))
    return id
  },
}))
