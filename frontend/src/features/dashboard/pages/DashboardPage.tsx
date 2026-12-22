import { format } from "date-fns"
import { CalendarClock, FileSignature, ListChecks, Plus, Sparkles, Users } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router"
import { DemoDataBadge } from "@/components/common/DemoDataBadge"
import { KpiCard } from "@/components/common/KpiCard"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { clients } from "@/demo/clients"
import { activeEngagementCount, clientStatusCounts, openTasks, overdueTasks, tasksDueWithin } from "@/demo/selectors"
import { currentUser } from "@/demo/team"
import { greeting } from "@/lib/format"
import { DailyInsights } from "../components/DailyInsights"
import { RecentActivity } from "../components/RecentActivity"
import { RevenueTrendChart } from "../components/RevenueTrendChart"
import { TaskStatusChart } from "../components/TaskStatusChart"
import { TopReceivables } from "../components/TopReceivables"
import { UpcomingDeadlines } from "../components/UpcomingDeadlines"
import { WorkloadChart } from "../components/WorkloadChart"

export default function DashboardPage() {
  const [now] = useState(() => new Date())
  const firstName = currentUser.name.replace(/^CA\s+/, "").split(" ")[0]
  const counts = clientStatusCounts()
  const pending = openTasks().length
  const overdue = overdueTasks().length
  const dueSoon = tasksDueWithin(14).length
  const dueThisWeek = tasksDueWithin(7).length

  return (
    <>
      <PageHeader
        title={`${greeting(now)}, ${firstName}`}
        documentTitle="Dashboard"
        description={
          <>
            {format(now, "EEEE, d MMMM yyyy")} · You have <span className="font-medium text-foreground">{overdue} overdue</span> and{" "}
            <span className="font-medium text-foreground">{dueThisWeek} due this week</span> across the practice.
          </>
        }
        badge={<DemoDataBadge />}
        actions={
          <>
            <Button asChild variant="outline" size="lg" className="border-ai/30 text-ai hover:bg-ai-soft hover:text-ai">
              <Link to="/assistant">
                <Sparkles /> Ask AI
              </Link>
            </Button>
            <Button asChild size="lg">
              <Link to="/clients?new=1">
                <Plus /> New client
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total clients"
          value={clients.length}
          icon={Users}
          delta={{ value: "+3", direction: "up" }}
          hint={`${counts.ONBOARDING} onboarding`}
          trend={[17, 18, 19, 20, 21, 21, clients.length]}
          to="/clients"
        />
        <KpiCard
          label="Active engagements"
          value={activeEngagementCount()}
          icon={FileSignature}
          tone="info"
          delta={{ value: "+6", direction: "up" }}
          hint="FY 2026-27"
          trend={[38, 40, 41, 43, 45, 47, activeEngagementCount()]}
          to="/engagements"
        />
        <KpiCard
          label="Pending tasks"
          value={pending}
          icon={ListChecks}
          tone="warning"
          delta={{ value: `${overdue} overdue`, direction: "up", positive: false }}
          hint="open across team"
          to="/tasks"
        />
        <KpiCard
          label="Upcoming deadlines"
          value={dueSoon}
          icon={CalendarClock}
          tone="danger"
          hint={`next 14 days · ${dueThisWeek} this week`}
          to="/calendar"
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueTrendChart />
        </div>
        <DailyInsights />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <TaskStatusChart />
        <div className="lg:col-span-2">
          <UpcomingDeadlines />
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <RecentActivity />
        <WorkloadChart />
        <TopReceivables />
      </div>
    </>
  )
}
