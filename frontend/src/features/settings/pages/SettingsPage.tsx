import { Building2, KeyRound, ListChecks, MoreHorizontal, UserPlus, UserRound, Users } from "lucide-react"
import { useState, type ReactNode } from "react"
import { useSearchParams } from "react-router"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { DataTable, type DataTableColumn } from "@/components/common/DataTable/DataTable"
import { DemoDataBadge } from "@/components/common/DemoDataBadge"
import { StatusBadge } from "@/components/common/StatusBadge"
import { UserAvatar } from "@/components/common/UserAvatar"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { complianceTypes, serviceByCode, type ComplianceType } from "@/demo/services"
import { currentUser, firmProfile, team, type TeamMember } from "@/demo/team"
import { previewAction } from "@/lib/preview"

const TABS = [
  { value: "profile", label: "My profile", icon: UserRound },
  { value: "firm", label: "Firm", icon: Building2 },
  { value: "users", label: "Team & roles", icon: Users },
  { value: "compliance", label: "Compliance types", icon: ListChecks },
] as const

export default function SettingsPage() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((t) => t.value === params.get("tab")) ? (params.get("tab") as string) : "profile"

  return (
    <>
      <PageHeader title="Settings" description="Your profile, firm details, team access and compliance configuration." badge={<DemoDataBadge />} />
      <Tabs value={tab} onValueChange={(v) => setParams(v === "profile" ? {} : { tab: v }, { replace: true })}>
        <div className="mb-5 overflow-x-auto border-b">
          <TabsList variant="line" className="h-10 gap-3">
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value} className="px-1">
                <t.icon /> {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value="profile">
          <ProfileTab />
        </TabsContent>
        <TabsContent value="firm">
          <FirmTab />
        </TabsContent>
        <TabsContent value="users">
          <UsersTab />
        </TabsContent>
        <TabsContent value="compliance">
          <ComplianceTab />
        </TabsContent>
      </Tabs>
    </>
  )
}

function SettingsSection({ title, description, children, footer }: { title: string; description: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <section className="grid gap-6 border-b py-6 first:pt-0 last:border-0 lg:grid-cols-[280px_1fr]">
      <div>
        <h2 className="text-[15px] font-semibold">{title}</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>
      </div>
      <div className="rounded-xl border bg-card shadow-xs">
        <div className="grid gap-4 p-5 sm:grid-cols-2">{children}</div>
        {footer && <div className="flex justify-end gap-2 rounded-b-xl border-t bg-muted/40 px-5 py-3">{footer}</div>}
      </div>
    </section>
  )
}

function Field({ label, id, defaultValue, type = "text", full, readOnly }: { label: string; id: string; defaultValue?: string; type?: string; full?: boolean; readOnly?: boolean }) {
  return (
    <div className={full ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
      <Label htmlFor={id} className="text-[13px]">
        {label}
      </Label>
      <Input id={id} type={type} defaultValue={defaultValue} readOnly={readOnly} className={readOnly ? "bg-muted/50" : undefined} />
    </div>
  )
}

function ProfileTab() {
  return (
    <>
      <SettingsSection
        title="Personal information"
        description="How you appear to your team and on task assignments."
        footer={<Button onClick={() => previewAction("Save profile", "Phase 2 (authentication & users)")}>Save changes</Button>}
      >
        <div className="flex items-center gap-4 sm:col-span-2">
          <UserAvatar name={currentUser.name} size="lg" />
          <div>
            <p className="text-sm font-semibold">{currentUser.name}</p>
            <p className="text-xs text-muted-foreground">
              {currentUser.designation} · <span className="font-medium text-primary">{currentUser.role}</span>
            </p>
          </div>
        </div>
        <Field id="p-name" label="Full name" defaultValue={currentUser.name} />
        <Field id="p-desig" label="Designation" defaultValue={currentUser.designation} />
        <Field id="p-email" label="Email (login)" defaultValue={currentUser.email} readOnly />
        <Field id="p-phone" label="Mobile" defaultValue={currentUser.phone} />
      </SettingsSection>
      <SettingsSection
        title="Password"
        description="Use at least 8 characters with a letter and a number."
        footer={
          <Button variant="outline" onClick={() => previewAction("Change password", "Phase 2 (authentication & users)")}>
            <KeyRound /> Update password
          </Button>
        }
      >
        <Field id="p-current" label="Current password" type="password" full />
        <Field id="p-new" label="New password" type="password" />
        <Field id="p-confirm" label="Confirm new password" type="password" />
      </SettingsSection>
    </>
  )
}

function FirmTab() {
  const f = firmProfile
  return (
    <>
      <SettingsSection title="Firm profile" description="Printed on invoices and used to decide CGST + SGST vs IGST." footer={<Button onClick={() => previewAction("Save firm profile", "Phase 7 (settings & billing)")}>Save changes</Button>}>
        <Field id="f-name" label="Firm name" defaultValue={f.firmName} full />
        <Field id="f-frn" label="ICAI firm registration no." defaultValue={f.frn} />
        <Field id="f-gstin" label="GSTIN" defaultValue={f.gstin} />
        <Field id="f-addr" label="Address" defaultValue={f.addressLine1} full />
        <Field id="f-city" label="City" defaultValue={f.city} />
        <Field id="f-state" label="State (GST code)" defaultValue={`${f.state} (${f.stateCode})`} />
      </SettingsSection>
      <SettingsSection title="Invoicing & bank" description="Defaults for new invoices and payment instructions." footer={<Button onClick={() => previewAction("Save invoicing settings", "Phase 7 (settings & billing)")}>Save changes</Button>}>
        <Field id="f-prefix" label="Invoice prefix" defaultValue={f.invoicePrefix} />
        <Field id="f-terms" label="Payment terms (days)" defaultValue={String(f.paymentTermsDays)} type="number" />
        <Field id="f-bank" label="Bank" defaultValue={f.bankName} />
        <Field id="f-ifsc" label="IFSC" defaultValue={f.ifsc} />
        <Field id="f-acct" label="Account number" defaultValue={f.bankAccount} />
        <Field id="f-upi" label="UPI ID" defaultValue={f.upiId} />
      </SettingsSection>
    </>
  )
}

function UsersTab() {
  const [target, setTarget] = useState<TeamMember | null>(null)
  const columns: DataTableColumn<TeamMember>[] = [
    {
      id: "name",
      header: "Member",
      sortValue: (m) => m.name,
      cell: (m) => (
        <span className="flex items-center gap-3">
          <UserAvatar name={m.name} />
          <span>
            <span className="block font-semibold">{m.name}</span>
            <span className="block text-xs text-muted-foreground">{m.email}</span>
          </span>
        </span>
      ),
    },
    { id: "designation", header: "Designation", sortValue: (m) => m.designation, cell: (m) => m.designation },
    {
      id: "role",
      header: "Role",
      sortValue: (m) => m.role,
      cell: (m) => <StatusBadge status={m.role} tone={m.role === "ADMIN" ? "primary" : m.role === "MANAGER" ? "info" : "neutral"} label={m.role.charAt(0) + m.role.slice(1).toLowerCase()} dot={false} />,
    },
    { id: "status", header: "Status", cell: (m) => <StatusBadge status={m.active ? "ACTIVE" : "INACTIVE"} /> },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (m) =>
        m.id === currentUser.id ? (
          <span className="text-xs text-muted-foreground">You</span>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${m.name}`}>
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => previewAction("Change role", "Phase 2")}>Change role</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => previewAction("Reset password", "Phase 2")}>Reset password</DropdownMenuItem>
              <DropdownMenuItem variant={m.active ? "destructive" : "default"} onSelect={() => setTarget(m)}>
                {m.active ? "Deactivate" : "Reactivate"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
    },
  ]
  return (
    <>
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-[13px] text-muted-foreground">
          <span className="font-semibold text-foreground">Admin</span> manages users and billing · <span className="font-semibold text-foreground">Manager</span> runs clients and tasks ·{" "}
          <span className="font-semibold text-foreground">Staff</span> works on assigned tasks.
        </p>
        <Button onClick={() => previewAction("Invite team member", "Phase 2 (authentication & users)")}>
          <UserPlus /> Add member
        </Button>
      </div>
      <DataTable label="Team members" data={team} columns={columns} getRowId={(m) => m.id} />
      <ConfirmDialog
        open={!!target}
        onOpenChange={(o) => !o && setTarget(null)}
        title={target?.active ? `Deactivate ${target?.name}?` : `Reactivate ${target?.name}?`}
        description={target?.active ? "They will no longer be able to sign in. Their tasks stay assigned until you reassign them." : "They will be able to sign in again with their existing credentials."}
        confirmLabel={target?.active ? "Deactivate" : "Reactivate"}
        destructive={target?.active}
        onConfirm={() => previewAction(target?.active ? "Deactivate user" : "Reactivate user", "Phase 2")}
      />
    </>
  )
}

function ComplianceTab() {
  const columns: DataTableColumn<ComplianceType>[] = [
    { id: "name", header: "Compliance", sortValue: (c) => c.name, cell: (c) => <span className="font-semibold">{c.name}</span> },
    { id: "authority", header: "Authority", sortValue: (c) => c.authority, cell: (c) => c.authority.replace("_", " ") },
    { id: "service", header: "Generated by service", cell: (c) => serviceByCode(c.serviceCode).name },
    { id: "frequency", header: "Frequency", sortValue: (c) => c.frequency, cell: (c) => c.frequency.charAt(0) + c.frequency.slice(1).toLowerCase() },
    { id: "rule", header: "Due date rule", cell: (c) => <span className="text-muted-foreground">{c.dueRule}</span> },
  ]
  return (
    <>
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-[13px] text-muted-foreground">Statutory compliances that are auto-generated as tasks when an engagement is activated.</p>
        <Button variant="outline" onClick={() => previewAction("Add compliance type", "Phase 5")}>
          Add compliance type
        </Button>
      </div>
      <DataTable label="Compliance types" data={complianceTypes} columns={columns} getRowId={(c) => c.code} />
    </>
  )
}
