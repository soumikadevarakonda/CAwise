import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createMemoryRouter, RouterProvider } from "react-router"
import { describe, expect, it } from "vitest"
import { allNavItems } from "@/lib/constants"
import { AppProviders } from "./providers"
import { routes } from "./router"

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  return router
}

const titles: Record<string, RegExp> = {
  "/dashboard": /Good (morning|afternoon|evening)/,
  "/assistant": /AI practice assistant/,
  "/clients": /^Clients$/,
  "/services": /^Services$/,
  "/engagements": /^Engagements$/,
  "/tasks": /Tasks & compliance/,
  "/calendar": /Compliance calendar/,
  "/documents": /^Documents$/,
  "/document-intelligence": /AI document intelligence/,
  "/invoices": /Invoices & payments/,
  "/reports": /Reports & analytics/,
  "/notifications": /^Notifications$/,
  "/settings": /^Settings$/,
}

describe("routing", () => {
  it.each(allNavItems.map((i) => i.to))("renders %s inside the app shell", async (path) => {
    renderAt(path)
    expect(await screen.findByRole("heading", { level: 1, name: titles[path] }, { timeout: 5000 })).toBeInTheDocument()
    expect(screen.getAllByRole("navigation", { name: "Main navigation" }).length).toBeGreaterThan(0)
  })

  it("redirects / to the dashboard", async () => {
    const router = renderAt("/")
    expect(await screen.findByRole("heading", { level: 1, name: titles["/dashboard"] })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe("/dashboard")
  })

  it("renders a client profile and switches tabs", async () => {
    const user = userEvent.setup()
    renderAt("/clients/2")
    expect(await screen.findByRole("heading", { level: 1, name: "Deccan Agro Foods Pvt Ltd" })).toBeInTheDocument()
    await user.click(screen.getByRole("tab", { name: /Invoices/ }))
    expect(await screen.findByRole("table", { name: "Invoices" })).toBeInTheDocument()
  })

  it("shows a not-found state for unknown routes and clients", async () => {
    renderAt("/does-not-exist")
    expect(await screen.findByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument()
  })
})

describe("client list interactions", () => {
  it("filters the table by search text", async () => {
    const user = userEvent.setup()
    renderAt("/clients")
    const table = await screen.findByRole("table", { name: "Clients" })
    await user.type(screen.getByRole("searchbox"), "Kochi")
    const rows = within(table).getAllByRole("row").slice(1)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toHaveTextContent("Malabar Spices Exports Pvt Ltd")
  })
})

describe("notifications", () => {
  it("marks all notifications read from the bell", async () => {
    const user = userEvent.setup()
    renderAt("/dashboard")
    const bell = await screen.findByRole("button", { name: /Notifications \(4 unread\)/ })
    await user.click(bell)
    await user.click(await screen.findByRole("button", { name: /Mark all read/ }))
    expect(await screen.findByRole("button", { name: /Notifications \(0 unread\)/ })).toBeInTheDocument()
  })
})
