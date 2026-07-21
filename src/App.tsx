import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthGuard } from './components/auth/AuthGuard'
import { AppShell } from './components/layout/AppShell'
import { RoleGate } from './components/layout/RoleGate'
import { AuthProvider } from './context/AuthContext'
import { DashboardPage } from './pages/DashboardPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { KitchenDisplayPage } from './pages/KitchenDisplayPage'
import { LoginPage } from './pages/LoginPage'
import { AIAssistantPage } from './pages/AIAssistantPage'
import { MenuPage } from './pages/MenuPage'
import { InventoryPage } from './pages/InventoryPage'
import { OrdersPage } from './pages/OrdersPage'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { ProfileSettingsPage } from './pages/ProfileSettingsPage'
import { ReservationsPage } from './pages/ReservationsPage'
import { ReportsPage } from './pages/ReportsPage'
import { StaffPage } from './pages/StaffPage'
import { TablesPage } from './pages/TablesPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route element={<AuthGuard />}>
            <Route path="/app" element={<AppShell />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="orders" element={<OrdersPage />} />

              <Route
                path="menu"
                element={
                  <RoleGate roles={['administrator', 'manager']}>
                    <MenuPage />
                  </RoleGate>
                }
              />

              <Route
                path="reservations"
                element={
                  <RoleGate roles={['administrator', 'manager', 'cashier', 'waiter']}>
                    <ReservationsPage />
                  </RoleGate>
                }
              />

              <Route
                path="tables"
                element={
                  <RoleGate roles={['administrator', 'manager', 'waiter']}>
                    <TablesPage />
                  </RoleGate>
                }
              />

              <Route
                path="kitchen"
                element={
                  <RoleGate roles={['administrator', 'manager', 'kitchen_staff']}>
                    <KitchenDisplayPage />
                  </RoleGate>
                }
              />

              <Route
                path="customers"
                element={
                  <RoleGate roles={['administrator', 'manager', 'cashier']}>
                    <PlaceholderPage
                      title="Customer Database"
                      description="Track customer visits, spend, favorite items, and loyalty points with segmentation-ready profiles."
                    />
                  </RoleGate>
                }
              />

              <Route
                path="inventory"
                element={
                  <RoleGate roles={['administrator', 'manager']}>
                    <InventoryPage />
                  </RoleGate>
                }
              />

              <Route
                path="staff"
                element={
                  <RoleGate roles={['administrator', 'manager']}>
                    <StaffPage />
                  </RoleGate>
                }
              />

              <Route
                path="reports"
                element={
                  <RoleGate roles={['administrator', 'manager']}>
                    <ReportsPage />
                  </RoleGate>
                }
              />

              <Route
                path="ai"
                element={
                  <RoleGate roles={['administrator', 'manager']}>
                    <AIAssistantPage />
                  </RoleGate>
                }
              />

              <Route
                path="settings"
                element={
                  <RoleGate roles={['administrator']}>
                    <ProfileSettingsPage />
                  </RoleGate>
                }
              />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
