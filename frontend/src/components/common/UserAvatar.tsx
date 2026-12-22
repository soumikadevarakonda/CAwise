import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { initials } from "@/lib/format"
import { cn } from "@/lib/utils"

const avatarPalette = [
  "bg-indigo-100 text-indigo-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-800",
  "bg-rose-100 text-rose-700",
  "bg-teal-100 text-teal-700",
]

export function UserAvatar({ name, className, size = "default" }: { name: string; className?: string; size?: "sm" | "default" | "lg" }) {
  const color = avatarPalette[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % avatarPalette.length]
  return (
    <Avatar className={cn(size === "sm" ? "size-6" : size === "lg" ? "size-11" : "size-8", className)}>
      <AvatarFallback className={cn("font-semibold", size === "sm" ? "text-[10px]" : size === "lg" ? "text-sm" : "text-xs", color)}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
