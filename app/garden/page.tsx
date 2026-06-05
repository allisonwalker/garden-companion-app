import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { TomatoVine, TomatoSprig } from "@/components/ui/botanical";
import { MapPin, Sprout, CalendarDays, BarChart3, Snowflake, Leaf, ArrowRight } from "lucide-react";

export default async function DashboardPage() {
  const [profile, seedCount, tasksDue, harvestCount, winterItems] = await Promise.all([
    prisma.gardenProfile.findFirst(),
    prisma.seed.count(),
    prisma.taskLog.count({ where: { completed: false } }),
    prisma.harvestLog.count(),
    prisma.winterChecklist.count({ where: { completed: false } }),
  ]);

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center">
        <div className="max-w-sm">
          <TomatoSprig className="w-28 h-28 mx-auto mb-4" opacity={0.85} />
          <h1 className="font-lora text-3xl font-semibold mb-3" style={{ color: "var(--color-ink)" }}>
            Welcome to Green Thumb
          </h1>
          <p className="mb-8 leading-relaxed" style={{ color: "var(--color-muted)", maxWidth: "38ch", margin: "0 auto 2rem" }}>
            Set up your garden profile to get personalised planting advice and seasonal task lists.
          </p>
          <Link href="/garden/profile">
            <Button size="lg" className="gap-2">
              Set up my garden <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 max-w-5xl">

      {/* Header */}
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-lora text-4xl font-semibold leading-tight" style={{ color: "var(--color-ink)" }}>
            Your Garden
          </h1>
          <p className="mt-1.5 font-mono text-sm" style={{ color: "var(--color-muted)" }}>
            {profile.address}
            {profile.climateZone && (
              <> · <span style={{ color: "var(--color-accent)" }}>{profile.climateZone}</span></>
            )}
          </p>
        </div>
        <TomatoVine className="w-44 h-32 flex-shrink-0 -mb-2" opacity={0.7} />
      </div>

      {/* Featured: This Weekend — takes the top spot as the primary action */}
      <Link href="/garden/weekend" className="block group mb-5">
        <div
          className="rounded-lg p-6 lg:p-8 border transition-shadow duration-150 hover:shadow-[0_2px_12px_oklch(0.17_0.016_252_/_0.1)] motion-reduce:transition-none"
          style={{
            backgroundColor: "var(--color-primary)",
            borderColor: "oklch(0.32 0.11 252)",
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <CalendarDays className="w-4 h-4" style={{ color: "oklch(0.60 0.13 68)" }} />
                <span className="font-mono text-xs tracking-widest uppercase" style={{ color: "oklch(0.70 0.06 252)" }}>
                  This Weekend
                </span>
              </div>
              <p className="font-lora text-4xl font-semibold text-white leading-none mb-2">
                {tasksDue > 0 ? (
                  <><span className="font-mono">{tasksDue}</span> {tasksDue === 1 ? "task" : "tasks"} due</>
                ) : (
                  "Plan your weekend"
                )}
              </p>
              <p className="text-sm" style={{ color: "oklch(0.75 0.05 252)" }}>
                {tasksDue > 0 ? "AI-generated task list ready" : "Generate a personalised task list for the weekend"}
              </p>
            </div>
            <ArrowRight
              className="w-5 h-5 mt-1 flex-shrink-0 transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none"
              style={{ color: "oklch(0.60 0.13 68)" }}
            />
          </div>
        </div>
      </Link>

      {/* Secondary row: Seeds + Harvest */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <Link href="/garden/seeds" className="block group">
          <div
            className="rounded-lg p-5 border h-full transition-colors duration-150 hover:bg-[var(--color-surface-raised)] motion-reduce:transition-none"
            style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Sprout className="w-3.5 h-3.5" style={{ color: "var(--color-growth)" }} />
              <span className="font-mono text-xs tracking-wider uppercase" style={{ color: "var(--color-muted)" }}>
                Seed Inventory
              </span>
            </div>
            <p className="font-mono text-3xl font-semibold" style={{ color: "var(--color-ink)" }}>
              {seedCount}
            </p>
            <p className="text-sm mt-1" style={{ color: "var(--color-muted)" }}>
              {seedCount === 1 ? "variety" : "varieties"} on hand
            </p>
          </div>
        </Link>

        <Link href="/garden/harvest" className="block group">
          <div
            className="rounded-lg p-5 border h-full transition-colors duration-150 hover:bg-[var(--color-surface-raised)] motion-reduce:transition-none"
            style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}
          >
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-3.5 h-3.5" style={{ color: "var(--color-accent)" }} />
              <span className="font-mono text-xs tracking-wider uppercase" style={{ color: "var(--color-muted)" }}>
                Harvest Tracker
              </span>
            </div>
            <p className="font-mono text-3xl font-semibold" style={{ color: "var(--color-ink)" }}>
              {harvestCount}
            </p>
            <p className="text-sm mt-1" style={{ color: "var(--color-muted)" }}>
              {harvestCount === 1 ? "harvest" : "harvests"} logged
            </p>
          </div>
        </Link>
      </div>

      {/* Tertiary row: Planting Calendar + Overwintering + Profile */}
      <div className="grid grid-cols-3 gap-4">
        <Link href="/garden/seasonal" className="block group">
          <div
            className="rounded-lg p-5 border h-full transition-colors duration-150 hover:bg-[var(--color-surface-raised)] motion-reduce:transition-none"
            style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}
          >
            <Leaf className="w-4 h-4 mb-3" style={{ color: "var(--color-growth)" }} />
            <p className="font-mono text-xs tracking-wider uppercase mb-1" style={{ color: "var(--color-muted)" }}>
              Planting Calendar
            </p>
            <p className="text-sm font-medium" style={{ color: "var(--color-ink)" }}>
              12-month guide
            </p>
          </div>
        </Link>

        <Link href="/garden/winter" className="block group">
          <div
            className="rounded-lg p-5 border h-full transition-colors duration-150 hover:bg-[var(--color-surface-raised)] motion-reduce:transition-none"
            style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}
          >
            <Snowflake className="w-4 h-4 mb-3" style={{ color: "oklch(0.55 0.12 252)" }} />
            <p className="font-mono text-xs tracking-wider uppercase mb-1" style={{ color: "var(--color-muted)" }}>
              Overwintering
            </p>
            <p className="text-sm font-medium" style={{ color: "var(--color-ink)" }}>
              {winterItems > 0 ? (
                <><span className="font-mono">{winterItems}</span> tasks left</>
              ) : (
                "Seasonal checklist"
              )}
            </p>
          </div>
        </Link>

        <Link href="/garden/profile" className="block group">
          <div
            className="rounded-lg p-5 border h-full transition-colors duration-150 hover:bg-[var(--color-surface-raised)] motion-reduce:transition-none"
            style={{ backgroundColor: "var(--color-surface)", borderColor: "var(--color-border)" }}
          >
            <MapPin className="w-4 h-4 mb-3" style={{ color: "var(--color-primary)" }} />
            <p className="font-mono text-xs tracking-wider uppercase mb-1" style={{ color: "var(--color-muted)" }}>
              Garden Profile
            </p>
            <p className="text-sm font-medium truncate" style={{ color: "var(--color-ink)" }}>
              {profile.climateZone ?? "View profile"}
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
