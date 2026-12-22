import { ArrowLeft, Compass } from "lucide-react"
import { Link } from "react-router"
import { EmptyState } from "@/components/common/EmptyState"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"

export default function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" />
      <div className="rounded-xl border bg-card">
        <EmptyState
          icon={Compass}
          title="This page doesn't exist"
          description="The link may be outdated. Use the sidebar or search (Ctrl K) to find what you need."
          action={
            <Button asChild>
              <Link to="/dashboard">
                <ArrowLeft /> Back to dashboard
              </Link>
            </Button>
          }
        />
      </div>
    </>
  )
}
