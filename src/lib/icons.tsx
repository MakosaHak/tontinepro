import {
  Users,
  Building2,
  Heart,
  Home,
  Landmark,
  Handshake,
  Hand,
  Smartphone,
  CreditCard,
  Banknote,
  Circle,
  User,
  Crown,
  Check,
  CheckCircle2,
  CircleDot,
  type LucideIcon,
} from 'lucide-react'

export type TontineIconName = 'users' | 'building' | 'heart' | 'home' | 'landmark'

const TONTINE_ICON_MAP: Record<TontineIconName, LucideIcon> = {
  users: Users,
  building: Building2,
  heart: Heart,
  home: Home,
  landmark: Landmark,
}

export function TontineIcon({
  name,
  size = 24,
  color,
  className,
}: {
  name: TontineIconName
  size?: number
  color?: string
  className?: string
}) {
  const Icon = TONTINE_ICON_MAP[name]
  return <Icon size={size} color={color} className={className} />
}

export type PayMethodId = 'orange' | 'wave' | 'mtn' | 'moov' | 'card' | 'cash'

export const PAYMENT_METHODS: {
  id: PayMethodId
  label: string
  Icon: LucideIcon
  color: string
}[] = [
  { id: 'orange', label: 'Orange Money', Icon: Smartphone, color: '#ff6600' },
  { id: 'wave', label: 'Wave', Icon: Smartphone, color: '#007bff' },
  { id: 'mtn', label: 'MTN MoMo', Icon: Smartphone, color: '#ffcc00' },
  { id: 'moov', label: 'Moov Money', Icon: Smartphone, color: '#00aa00' },
  { id: 'card', label: 'Carte bancaire', Icon: CreditCard, color: '#333333' },
  { id: 'cash', label: 'Espèces (Admin)', Icon: Banknote, color: '#1a5c3a' },
]

export function PaymentMethodIcon({
  id,
  size = 20,
}: {
  id: PayMethodId
  size?: number
}) {
  const method = PAYMENT_METHODS.find((m) => m.id === id)
  if (!method) return null
  const { Icon, color } = method
  return (
    <div
      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
      style={{ backgroundColor: color + '18' }}
    >
      <Icon size={size} color={color} />
    </div>
  )
}

export const AUTH_PAYMENT_BADGES = [
  { label: 'Orange Money', color: '#ff6600' },
  { label: 'Wave', color: '#007bff' },
  { label: 'MTN', color: '#ffcc00' },
  { label: 'Moov', color: '#00aa00' },
] as const

export { Handshake, Hand, User, Crown, Check, CheckCircle2, Circle, CircleDot, Smartphone, CreditCard, Banknote }
