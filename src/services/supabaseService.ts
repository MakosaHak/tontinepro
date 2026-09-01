import { defaultAvatar, normalizePhone, phoneToAuthEmail } from "@/lib/phoneAuth"
import { isSupabaseConfigured, supabase } from "@/lib/supabase"
import type {
  ContributionCycleInput,
  CreateTontineInput,
  Member,
  Notification,
  Role,
  Tontine,
  TontineIconName,
  Tour,
  TourStatus,
  Transaction,
  TxType,
  User,
} from "@/store/appStore"

function requireSupabase() {
  if (!supabase) {
    throw new Error("Supabase n'est pas configuré. Ajoutez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans .env")
  }
  return supabase
}

interface DbProfile {
  id: string
  name: string
  phone: string | null
  avatar: string | null
  two_factor_enabled: boolean | null
}

interface DbMember {
  id: string
  tontine_id: string
  user_id: string | null
  name: string
  phone: string | null
  avatar: string | null
  role: Role
  status: Member["status"]
  penalty: number | null
  joined_at: string
}

interface DbTour {
  id: string
  tontine_id: string
  member_id: string
  due_date: string
  status: TourStatus
  amount: number
  label: string | null
}

interface DbTransaction {
  id: string
  tontine_id: string
  member_id: string
  type: TxType
  amount: number
  date: string
  note: string | null
}

interface DbTontine {
  id: string
  name: string
  icon: TontineIconName
  amount: number
  frequency: "weekly" | "monthly"
  status: Tontine["status"]
  color: string | null
  description: string | null
  created_by: string
  created_at: string
  tontine_members: DbMember[]
  tours: DbTour[]
  transactions: DbTransaction[]
}

interface DbNotification {
  id: string
  user_id: string
  title: string
  body: string
  type: Notification["type"]
  read: boolean | null
  created_at: string
}

function mapProfile(row: DbProfile): User {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone ?? "",
    email: "",
    avatar: row.avatar || defaultAvatar(row.name),
    twoFactorEnabled: row.two_factor_enabled ?? false,
  }
}

function mapMember(row: DbMember): Member {
  return {
    id: row.id,
    name: row.name,
    avatar: row.avatar || defaultAvatar(row.name),
    role: row.role,
    status: row.status,
    penalty: Number(row.penalty ?? 0),
    joinedAt: row.joined_at,
  }
}

function mapTontine(row: DbTontine, userId: string): Tontine {
  const members = (row.tontine_members ?? []).map(mapMember)
  const memberById = new Map(members.map((m) => [m.id, m]))
  const tours = (row.tours ?? [])
    .sort((a, b) => a.due_date.localeCompare(b.due_date))
    .map((t) => {
      const member = memberById.get(t.member_id)
      return {
        id: t.id,
        memberId: t.member_id,
        memberName: member?.name ?? "",
        memberAvatar: member?.avatar ?? defaultAvatar(""),
        date: t.due_date,
        status: t.status,
        amount: Number(t.amount),
      } satisfies Tour
    })

  const transactions = (row.transactions ?? [])
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((tx) => {
      const member = memberById.get(tx.member_id)
      return {
        id: tx.id,
        type: tx.type,
        memberId: tx.member_id,
        memberName: member?.name ?? "",
        amount: Number(tx.amount),
        date: tx.date,
        note: tx.note ?? "",
      } satisfies Transaction
    })

  const currentTour = tours.find((t) => t.status === "current")
  const currentMember = currentTour ? memberById.get(currentTour.memberId) : undefined
  const userMember = members.find((m) =>
    row.tontine_members?.some((db) => db.id === m.id && db.user_id === userId)
  )

  const totalCollected = transactions
    .filter((tx) => tx.type === "cotisation")
    .reduce((sum, tx) => sum + tx.amount, 0)

  return {
    id: row.id,
    name: row.name,
    icon: row.icon,
    amount: Number(row.amount),
    frequency: row.frequency,
    status: row.status,
    memberCount: members.length,
    totalCollected,
    nextDue: currentTour?.date ?? tours.find((t) => t.status === "upcoming")?.date ?? "",
    currentBeneficiary: currentMember?.name ?? "",
    currentBeneficiaryAvatar: currentMember?.avatar ?? defaultAvatar(""),
    members,
    tours,
    transactions,
    userRole: userMember?.role ?? "member",
    color: row.color ?? "#1a5c3a",
    createdByUserId: row.created_by,
  }
}

function mapNotification(row: DbNotification): Notification {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    type: row.type,
    date: row.created_at.split("T")[0],
    read: row.read ?? false,
  }
}

export async function fetchProfile(userId: string): Promise<User | null> {
  const client = requireSupabase()
  const { data, error } = await client.from("profiles").select("*").eq("id", userId).maybeSingle()
  if (error) throw error
  return data ? mapProfile(data as DbProfile) : null
}

export async function fetchUserTontines(userId: string): Promise<Tontine[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from("tontines")
    .select("*, tontine_members(*), tours(*), transactions(*)")
    .order("created_at", { ascending: false })

  if (error) throw error
  return ((data ?? []) as DbTontine[]).map((row) => mapTontine(row, userId))
}

export async function fetchNotifications(userId: string): Promise<Notification[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw error
  return ((data ?? []) as DbNotification[]).map(mapNotification)
}

export async function signUpWithPhone(phone: string, password: string, name: string): Promise<User> {
  const client = requireSupabase()
  const normalizedPhone = normalizePhone(phone)
  const avatar = defaultAvatar(name)

  const { data, error } = await client.auth.signUp({
    email: phoneToAuthEmail(normalizedPhone),
    password,
    options: {
      data: { name, phone: normalizedPhone, avatar },
    },
  })

  if (error) throw error
  if (!data.user) throw new Error("Inscription impossible")

  if (data.session) {
    const profile = await fetchProfile(data.user.id)
    if (profile) return profile
  }

  const { data: signInData, error: signInError } = await client.auth.signInWithPassword({
    email: phoneToAuthEmail(normalizedPhone),
    password,
  })

  if (signInError) throw signInError
  if (!signInData.user) throw new Error("Connexion impossible après inscription")

  const profile = await fetchProfile(signInData.user.id)
  if (!profile) {
    await client.from("profiles").upsert({
      id: signInData.user.id,
      name,
      phone: normalizedPhone,
      avatar,
    })
    return {
      id: signInData.user.id,
      name,
      phone: normalizedPhone,
      email: "",
      avatar,
      twoFactorEnabled: false,
    }
  }

  return profile
}

export async function signInWithPhone(phone: string, password: string): Promise<User> {
  const client = requireSupabase()
  const normalizedPhone = normalizePhone(phone)

  const { data, error } = await client.auth.signInWithPassword({
    email: phoneToAuthEmail(normalizedPhone),
    password,
  })

  if (error) throw error
  if (!data.user) throw new Error("Connexion impossible")

  const profile = await fetchProfile(data.user.id)
  if (!profile) throw new Error("Profil introuvable")
  return profile
}

export async function signOut(): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.auth.signOut()
  if (error) throw error
}

export async function getCurrentSessionUserId(): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session?.user.id ?? null
}

export async function createTontine(user: User, input: CreateTontineInput): Promise<string> {
  const client = requireSupabase()

  const { data: tontine, error: tontineError } = await client
    .from("tontines")
    .insert({
      name: input.name,
      icon: input.icon,
      amount: input.amount,
      frequency: input.frequency,
      color: input.color ?? "#1a5c3a",
      description: input.description ?? null,
      created_by: user.id,
    })
    .select()
    .single()

  if (tontineError) throw tontineError

  const { data: member, error: memberError } = await client
    .from("tontine_members")
    .insert({
      tontine_id: tontine.id,
      user_id: user.id,
      name: user.name,
      phone: user.phone,
      avatar: user.avatar,
      role: "admin",
      status: "ok",
      penalty: 0,
    })
    .select()
    .single()

  if (memberError) throw memberError

  const { error: tourError } = await client.from("tours").insert({
    tontine_id: tontine.id,
    member_id: member.id,
    due_date: input.firstDueDate,
    status: "current",
    amount: input.amount,
  })

  if (tourError) throw tourError

  await client.from("notifications").insert({
    user_id: user.id,
    title: "Tontine créée",
    body: `"${input.name}" a été créée. Premier cycle le ${new Date(input.firstDueDate).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}.`,
    type: "info",
  })

  return tontine.id
}

export async function addTontineMember(
  tontineId: string,
  input: { name: string; phone?: string }
): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from("tontine_members").insert({
    tontine_id: tontineId,
    name: input.name.trim(),
    phone: input.phone ? normalizePhone(input.phone) : null,
    avatar: defaultAvatar(input.name.trim()),
    role: "member",
    status: "ok",
    penalty: 0,
  })

  if (error) throw error
}

export async function removeTontineMember(tontineId: string, memberId: string): Promise<void> {
  const client = requireSupabase()
  const { error } = await client
    .from("tontine_members")
    .delete()
    .eq("id", memberId)
    .eq("tontine_id", tontineId)

  if (error) throw error
}

export async function createTransaction(
  tontineId: string,
  input: {
    memberId: string
    type: TxType
    amount: number
    note: string
  }
): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from("transactions").insert({
    tontine_id: tontineId,
    member_id: input.memberId,
    type: input.type,
    amount: input.amount,
    date: new Date().toISOString().split("T")[0],
    note: input.note,
  })

  if (error) throw error
}

export async function createContributionCycle(
  userId: string,
  tontineId: string,
  input: ContributionCycleInput,
  tontine: Tontine
): Promise<void> {
  const client = requireSupabase()
  const member = tontine.members.find((m) => m.id === input.memberId)
  if (!member) throw new Error("Membre introuvable")

  const amountPerMember = input.amountPerMember ?? tontine.amount
  const potAmount = amountPerMember * tontine.memberCount
  const cycleLabel =
    input.label ??
    `Cycle du ${new Date(input.dueDate).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}`

  if (input.startImmediately) {
    const currentTours = tontine.tours.filter((t) => t.status === "current")
    for (const tour of currentTours) {
      const { error } = await client.from("tours").update({ status: "done" }).eq("id", tour.id)
      if (error) throw error
    }

    await client.from("tontines").update({ amount: amountPerMember }).eq("id", tontineId)
  }

  const { error: tourError } = await client.from("tours").insert({
    tontine_id: tontineId,
    member_id: member.id,
    due_date: input.dueDate,
    status: input.startImmediately ? "current" : "upcoming",
    amount: potAmount,
    label: input.label ?? null,
  })

  if (tourError) throw tourError

  await client.from("notifications").insert({
    user_id: userId,
    title: input.startImmediately ? "Nouveau cycle démarré" : "Cycle planifié",
    body: `${cycleLabel} — Bénéficiaire : ${member.name}. Cotisation : ${amountPerMember.toLocaleString("fr-FR")} F / membre.`,
    type: "info",
  })
}

export async function markNotificationAsRead(id: string): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from("notifications").update({ read: true }).eq("id", id)
  if (error) throw error
}

export async function reloadUserData(userId: string): Promise<{ tontines: Tontine[]; notifications: Notification[] }> {
  const [tontines, notifications] = await Promise.all([
    fetchUserTontines(userId),
    fetchNotifications(userId),
  ])
  return { tontines, notifications }
}
