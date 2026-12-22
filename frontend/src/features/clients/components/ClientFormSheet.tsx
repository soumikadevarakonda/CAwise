import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { PhaseNotice } from "@/components/common/PhaseNotice"
import { entityTypeLabels } from "@/demo/clients"
import { team } from "@/demo/team"
import { previewAction } from "@/lib/preview"
import { GSTIN_REGEX, PAN_REGEX } from "@/lib/validators"
import type { EntityType } from "@/types/enums"

interface ClientFormSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Phase 1A preview of the create-client form. Field-level validation mirrors the
 * planned backend rules; saving is wired up in Phase 3 (React Hook Form + Zod + API).
 */
export function ClientFormSheet({ open, onOpenChange }: ClientFormSheetProps) {
  const [errors, setErrors] = useState<Record<string, string>>({})

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get("name") ?? "").trim()
    const pan = String(data.get("pan") ?? "").trim().toUpperCase()
    const gstin = String(data.get("gstin") ?? "").trim().toUpperCase()
    const next: Record<string, string> = {}
    if (!name) next.name = "Legal name is required"
    if (!PAN_REGEX.test(pan)) next.pan = "Enter a valid PAN, e.g. AABCS1234K"
    if (gstin && !GSTIN_REGEX.test(gstin)) next.gstin = "Enter a valid 15-character GSTIN"
    else if (gstin && pan && gstin.slice(2, 12) !== pan) next.gstin = "GSTIN must contain the client's PAN"
    setErrors(next)
    if (Object.keys(next).length === 0) {
      previewAction(`Create client “${name}”`, "Phase 3 (client management API)")
      onOpenChange(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setErrors({}) }}>
      <SheetContent className="w-full gap-0 sm:max-w-lg">
        <SheetHeader className="border-b">
          <SheetTitle>New client</SheetTitle>
          <SheetDescription>Capture the statutory identity and ownership of a new client.</SheetDescription>
        </SheetHeader>
        <form id="client-form" onSubmit={handleSubmit} noValidate className="flex-1 space-y-5 overflow-y-auto p-4">
          <PhaseNotice phase="Phase 3">Validation runs now; saving to the database arrives with the client API.</PhaseNotice>
          <Field label="Legal name" error={errors.name} htmlFor="name">
            <Input id="name" name="name" placeholder="e.g. Sharma Traders" aria-invalid={!!errors.name} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Entity type" htmlFor="entityType">
              <Select name="entityType" defaultValue={"PROPRIETORSHIP" satisfies EntityType}>
                <SelectTrigger id="entityType" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(entityTypeLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Relationship manager" htmlFor="rm">
              <Select name="rm" defaultValue="3">
                <SelectTrigger id="rm" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {team.filter((m) => m.role !== "STAFF").map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="PAN" error={errors.pan} htmlFor="pan">
              <Input id="pan" name="pan" placeholder="AABCS1234K" maxLength={10} className="uppercase" aria-invalid={!!errors.pan} />
            </Field>
            <Field label="GSTIN (optional)" error={errors.gstin} htmlFor="gstin">
              <Input id="gstin" name="gstin" placeholder="27AABCS1234K1Z5" maxLength={15} className="uppercase" aria-invalid={!!errors.gstin} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email" htmlFor="email">
              <Input id="email" name="email" type="email" placeholder="accounts@client.in" />
            </Field>
            <Field label="Mobile" htmlFor="phone">
              <Input id="phone" name="phone" inputMode="numeric" placeholder="98220 41536" />
            </Field>
          </div>
          <Field label="City" htmlFor="city">
            <Input id="city" name="city" placeholder="Pune" />
          </Field>
        </form>
        <SheetFooter className="flex-row justify-end border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="client-form">
            Create client
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function Field({ label, error, htmlFor, children }: { label: string; error?: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-[13px]">
        {label}
      </Label>
      {children}
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  )
}
