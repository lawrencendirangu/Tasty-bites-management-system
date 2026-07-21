export type UserRole =
  | 'administrator'
  | 'manager'
  | 'cashier'
  | 'waiter'
  | 'kitchen_staff'

export interface AppUser {
  id: string
  email: string
  name: string
  role: UserRole
  avatarUrl?: string
}

export type OrderStatus =
  | 'pending'
  | 'preparing'
  | 'ready'
  | 'served'
  | 'completed'
  | 'cancelled'

export interface MenuItem {
  id: string
  name: string
  category: string
  price: number
  available: boolean
  soldOut: boolean
  image: string
  description: string
  popularCount: number
}

export interface OrderItem {
  menuItemId: string
  itemName: string
  quantity: number
}

export interface Order {
  id: string
  tableNumber: string
  customerName?: string
  items: OrderItem[]
  notes?: string
  status: OrderStatus
  amount: number
  createdAt: string
}

export interface Reservation {
  id: string
  customerName: string
  phone: string
  date: string
  time: string
  guests: number
  tableAssignment?: string
  notes?: string
  status: 'confirmed' | 'pending' | 'cancelled'
}

export interface FloorTable {
  id: string
  number: string
  seats: number
  status: 'available' | 'occupied' | 'reserved' | 'cleaning'
  reservationId?: string
}

export interface RevenuePoint {
  day: string
  revenue: number
}
