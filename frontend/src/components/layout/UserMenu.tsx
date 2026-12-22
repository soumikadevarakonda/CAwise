import { Building2, ChevronDown, LifeBuoy, LogOut, UserRound } from "lucide-react"
import { useNavigate } from "react-router"
import { UserAvatar } from "@/components/common/UserAvatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { currentUser, firmProfile } from "@/demo/team"
import { previewAction } from "@/lib/preview"

export function UserMenu() {
  const navigate = useNavigate()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-lg py-1 pr-2 pl-1 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40 data-[state=open]:bg-muted">
        <UserAvatar name={currentUser.name} />
        <span className="hidden leading-tight md:block">
          <span className="block text-[13px] font-semibold">{currentUser.name}</span>
          <span className="block text-[11px] text-muted-foreground">{currentUser.designation}</span>
        </span>
        <ChevronDown className="hidden size-4 text-muted-foreground md:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex items-center gap-3 py-2 font-normal">
          <UserAvatar name={currentUser.name} size="lg" />
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-semibold text-foreground">{currentUser.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{currentUser.email}</span>
            <span className="mt-1 inline-flex rounded bg-primary-soft px-1.5 py-0.5 text-[10px] font-semibold text-primary">
              {currentUser.role}
            </span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={() => navigate("/settings?tab=profile")}>
            <UserRound /> My profile
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => navigate("/settings?tab=firm")}>
            <Building2 />
            <span className="truncate">{firmProfile.firmName}</span>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => previewAction("Help centre", "Phase 10")}>
            <LifeBuoy /> Help & support
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => previewAction("Sign out", "Phase 2 (authentication)")}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
