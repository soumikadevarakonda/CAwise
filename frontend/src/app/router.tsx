/* oxlint-disable react/only-export-components -- route config module, not a component module */
import { lazy } from "react"
import { createBrowserRouter, Navigate, type RouteObject } from "react-router"
import { AppShell } from "@/components/layout/AppShell"
import { RootErrorPage } from "./RootErrorPage"

// Route-level code splitting: each page is its own chunk (Suspense fallback lives in AppShell).
const DashboardPage = lazy(() => import("@/features/dashboard/pages/DashboardPage"))
const ClientsListPage = lazy(() => import("@/features/clients/pages/ClientsListPage"))
const ClientDetailPage = lazy(() => import("@/features/clients/pages/ClientDetailPage"))
const ServicesPage = lazy(() => import("@/features/engagements/pages/ServicesPage"))
const EngagementsListPage = lazy(() => import("@/features/engagements/pages/EngagementsListPage"))
const TasksPage = lazy(() => import("@/features/tasks/pages/TasksPage"))
const CalendarPage = lazy(() => import("@/features/calendar/pages/CalendarPage"))
const DocumentsPage = lazy(() => import("@/features/documents/pages/DocumentsPage"))
const DocumentIntelligencePage = lazy(() => import("@/features/documents/pages/DocumentIntelligencePage"))
const InvoicesListPage = lazy(() => import("@/features/invoices/pages/InvoicesListPage"))
const AssistantPage = lazy(() => import("@/features/assistant/pages/AssistantPage"))
const ReportsPage = lazy(() => import("@/features/reports/pages/ReportsPage"))
const NotificationsPage = lazy(() => import("@/features/notifications/pages/NotificationsPage"))
const SettingsPage = lazy(() => import("@/features/settings/pages/SettingsPage"))
const NotFoundPage = lazy(() => import("./NotFoundPage"))

/** Route tree (PROJECT_STRUCTURE.md §7.1). Auth guard (ProtectedRoute) is added in Phase 2. */
export const routes: RouteObject[] = [
  {
    path: "/",
    element: <AppShell />,
    errorElement: <RootErrorPage />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <DashboardPage /> },
      { path: "clients", element: <ClientsListPage /> },
      { path: "clients/:clientId", element: <ClientDetailPage /> },
      { path: "services", element: <ServicesPage /> },
      { path: "engagements", element: <EngagementsListPage /> },
      { path: "tasks", element: <TasksPage /> },
      { path: "calendar", element: <CalendarPage /> },
      { path: "documents", element: <DocumentsPage /> },
      { path: "document-intelligence", element: <DocumentIntelligencePage /> },
      { path: "invoices", element: <InvoicesListPage /> },
      { path: "assistant", element: <AssistantPage /> },
      { path: "reports", element: <ReportsPage /> },
      { path: "notifications", element: <NotificationsPage /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]

export function createAppRouter() {
  return createBrowserRouter(routes)
}
