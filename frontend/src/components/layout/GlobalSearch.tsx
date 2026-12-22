import { Building2, Search } from "lucide-react"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { clients, entityTypeLabels } from "@/demo/clients"
import { allNavItems } from "@/lib/constants"
import { maskIdentifier } from "@/lib/format"

/** ⌘K / Ctrl+K palette over pages and demo clients. Phase 3 switches clients to /api/clients/options. */
export function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  function go(to: string) {
    setOpen(false)
    navigate(to)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 w-full max-w-md items-center gap-2.5 rounded-lg border border-input bg-muted/50 px-3 text-left text-[13px] text-muted-foreground transition-colors hover:border-ring/40 hover:bg-card focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
        aria-label="Search clients and pages"
      >
        <Search className="size-4 shrink-0" />
        <span className="flex-1 truncate">Search clients, PAN, pages…</span>
        <kbd className="hidden h-5 items-center gap-0.5 rounded border bg-card px-1.5 font-sans text-[10px] font-medium text-muted-foreground sm:inline-flex">
          Ctrl K
        </kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Search CAWise" description="Search clients and pages">
        {/* cmdk items need a <Command> root; the current shadcn CommandDialog doesn't add one. */}
        <Command>
        <CommandInput placeholder="Search by client name, code, PAN or page…" />
        <CommandList>
          <CommandEmpty>No matching clients or pages.</CommandEmpty>
          <CommandGroup heading="Clients">
            {clients.map((c) => (
              <CommandItem key={c.id} value={`${c.name} ${c.code} ${c.pan} ${c.city}`} onSelect={() => go(`/clients/${c.id}`)}>
                <Building2 className="text-muted-foreground" />
                <span className="truncate">{c.name}</span>
                <span className="ml-auto hidden text-xs text-muted-foreground sm:inline">
                  {entityTypeLabels[c.entityType]} · {maskIdentifier(c.pan)}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Pages">
            {allNavItems.map((item) => (
              <CommandItem key={item.to} value={`${item.label} ${item.description}`} onSelect={() => go(item.to)}>
                <item.icon className={item.ai ? "text-ai" : "text-muted-foreground"} />
                {item.label}
                <CommandShortcut className="hidden sm:inline">{item.description}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
