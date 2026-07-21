import type { ReactNode } from 'react'
import { useAuth } from '../../context/AuthContext'
import type { UserRole } from '../../types'
import { UnauthorizedPage } from '../../pages/UnauthorizedPage'

export function RoleGate({
  roles,
  children,
}: {
  roles: UserRole[]
  children: ReactNode
}) {
  const { user } = useAuth()

  if (!user || !roles.includes(user.role)) {
    return <UnauthorizedPage />
  }

  return <>{children}</>
}
