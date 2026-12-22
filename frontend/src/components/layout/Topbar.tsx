import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { DemoDataBadge } from "@/components/common/DemoDataBadge"
import { LogoMark } from "./Logo"
import { GlobalSearch } from "./GlobalSearch"
import { NotificationBell } from "./NotificationBell"
import { UserMenu } from "./UserMenu"

export function Topbar({ onOpenMobileNav }: { onOpenMobileNav: () => void }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-card/85 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-card/75 sm:px-6">
      <Button variant="ghost" size="icon-lg" className="lg:hidden" onClick={onOpenMobileNav} aria-label="Open navigation">
        <Menu className="size-5" />
      </Button>
      <LogoMark className="size-7 lg:hidden" />
      <div className="flex min-w-0 flex-1">
        <GlobalSearch />
      </div>
      <div className="flex items-center gap-1.5 sm:gap-2">
        <DemoDataBadge className="hidden md:inline-flex" />
        <NotificationBell />
        <Separator orientation="vertical" className="mx-1 hidden h-6 sm:block" />
        <UserMenu />
      </div>
    </header>
  )
}
