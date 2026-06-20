import { cn } from "@/lib/utils"

function Pulse({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} />
}

export function ProjectCardSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-5">
      <Pulse className="h-4 w-2/3 mb-2" />
      <Pulse className="h-3 w-full mb-1" />
      <Pulse className="h-3 w-1/2 mb-4" />
      <div className="flex justify-between pt-3 border-t">
        <Pulse className="h-3 w-16" />
        <Pulse className="h-3 w-12" />
      </div>
    </div>
  )
}

export function ResourceCardSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex justify-between mb-2">
        <Pulse className="h-4 w-1/2" />
      </div>
      <Pulse className="h-3 w-full mb-1" />
      <Pulse className="h-3 w-2/3 mb-3" />
      <div className="flex gap-2">
        <Pulse className="h-5 w-14 rounded-full" />
        <Pulse className="h-5 w-14 rounded-full" />
      </div>
    </div>
  )
}

export function CategoryItemSkeleton() {
  return (
    <div className="flex items-center justify-between px-2 py-1.5">
      <Pulse className="h-3 w-20" />
      <Pulse className="h-3 w-4" />
    </div>
  )
}
