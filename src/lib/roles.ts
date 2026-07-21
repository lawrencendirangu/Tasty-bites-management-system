import type { UserRole } from '../types'

export const roleLabels: Record<UserRole, string> = {
  administrator: 'Administrator',
  manager: 'Manager',
  cashier: 'Cashier',
  waiter: 'Waiter',
  kitchen_staff: 'Kitchen Staff',
}

export const routeAccess: Record<string, UserRole[]> = {
  dashboard: ['administrator', 'manager', 'cashier', 'waiter', 'kitchen_staff'],
  orders: ['administrator', 'manager', 'cashier', 'waiter', 'kitchen_staff'],
  menu: ['administrator', 'manager'],
  reservations: ['administrator', 'manager', 'cashier', 'waiter'],
  tables: ['administrator', 'manager', 'waiter'],
  kitchen: ['administrator', 'manager', 'kitchen_staff'],
  customers: ['administrator', 'manager', 'cashier'],
  inventory: ['administrator', 'manager'],
  staff: ['administrator', 'manager'],
  reports: ['administrator', 'manager'],
  settings: ['administrator'],
  ai: ['administrator', 'manager'],
}

export function canAccess(role: UserRole, featureKey: string): boolean {
  return routeAccess[featureKey]?.includes(role) ?? false
}

export function getRoleFromEmail(email: string): UserRole {
  const value = email.toLowerCase()
  if (value.includes('admin')) return 'administrator'
  if (value.includes('manager')) return 'manager'
  if (value.includes('cashier')) return 'cashier'
  if (value.includes('kitchen')) return 'kitchen_staff'
  if (value.includes('waiter')) return 'waiter'
  return 'manager'
}
