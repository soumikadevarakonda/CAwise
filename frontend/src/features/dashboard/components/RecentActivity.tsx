import { formatDistanceToNowStrict, parseISO } from "date-fns"
import { Link } from "react-router"
import { ChartCard } from "@/components/common/ChartCard"
import { UserAvatar } from "@/components/common/UserAvatar"
import { recentActivity } from "@/demo/dashboard"
import { memberById } from "@/demo/team"

export function RecentActivity() {
  const items = [...recentActivity].sort((a, b) => b.at.localeCompare(a.at))
  return (
    <ChartCard title="Recent activity" description="Latest updates from your team">
      <ol className="relative space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-px before:bg-border">
        {items.map((a) => {
          const actor = memberById(a.actorId)
          return (
            <li key={a.id} className="relative flex gap-3">
              <UserAvatar name={actor.name} className="ring-4 ring-card" />
              <div className="min-w-0 pt-0.5 text-[13px] leading-snug">
                <p>
                  <span className="font-semibold">{actor.name.replace(/^CA /, "")}</span>{" "}
                  <span className="text-muted-foreground">{a.action}</span>{" "}
                  <Link to={a.link} className="font-medium text-foreground hover:text-primary hover:underline">
                    {a.target}
                  </Link>
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {formatDistanceToNowStrict(parseISO(a.at), { addSuffix: true })}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </ChartCard>
  )
}
