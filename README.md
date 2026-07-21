# Tasty Bites Restaurant Management System

Premium full-stack style internal operations app designed for portfolio-quality presentation and realistic business workflows.

## Stack

- React + TypeScript + Vite
- Tailwind CSS (v4)
- Supabase client integration (auth-ready)
- Recharts for analytics visuals
- Role-based routing and access control

## Implemented MVP Modules

- Authentication
  - Login
  - Forgot Password
  - Remember Me
  - Role inference in demo mode
- Dashboard
  - Revenue and KPI cards
  - Revenue chart
  - Popular menu items
  - Recent orders
  - Table summary
  - AI insight panel
- Orders
  - Status lifecycle: pending, preparing, ready, served, completed, cancelled
  - Filter by status
  - Inline status advancement
- Menu Management
  - Display menu items with category, pricing, and availability
  - Mark sold out/available
  - Delete item action
- Reservations
  - Create reservation
  - View and cancel reservations
- Tables
  - Floor grid with status states
  - Drag-and-drop reservation to table assignment
- Kitchen Display
  - Kitchen-focused cards with notes and timers
  - Start preparing, ready, completed actions

## Role Access

- Administrator: full access
- Manager: dashboard, orders, menu, reservations, tables, kitchen, customers, inventory, staff, reports, AI
- Cashier: dashboard, orders, reservations, customers
- Waiter: dashboard, orders, reservations, tables
- Kitchen Staff: dashboard, orders, kitchen

## Placeholder Modules (Scaffolded)

- Customers
- Inventory
- Staff
- Reports
- AI Assistant page
- Settings

These pages are intentionally scaffolded for phased completion after MVP polish.

## Supabase Setup

1. Copy `.env.example` to `.env`.
2. Set:

```
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

If env values are missing, the app automatically runs in demo auth mode.

## Scripts

- `npm run dev` - start local dev server
- `npm run build` - type check and build production assets
- `npm run preview` - preview production build

## Notes

- Theme uses dark glassmorphism with blue accents for an Al Masar style direction.
- Project is structured for easy migration from mock data to Supabase tables and realtime updates.
