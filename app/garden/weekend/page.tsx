"use client";
import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarDays, RefreshCw, Loader2, Droplets, Scissors, Apple, Sprout, Zap, Leaf, MoreHorizontal, CheckCircle2, Circle } from "lucide-react";
import { WeekendTask, WeekendPlan, extractJSON } from "@/lib/claude-types";

const categoryConfig: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  water: { label: "Water", icon: Droplets, color: "text-blue-600 bg-blue-50" },
  trim: { label: "Trim", icon: Scissors, color: "text-purple-600 bg-purple-50" },
  harvest: { label: "Harvest", icon: Apple, color: "text-orange-600 bg-orange-50" },
  sow: { label: "Sow", icon: Sprout, color: "text-green-600 bg-green-50" },
  feed: { label: "Feed", icon: Zap, color: "text-yellow-600 bg-yellow-50" },
  weed: { label: "Weed", icon: Leaf, color: "text-red-600 bg-red-50" },
  other: { label: "Other", icon: MoreHorizontal, color: "text-stone-600 bg-stone-50" },
};

const priorityColors: Record<string, string> = {
  high: "bg-red-100 text-red-800",
  medium: "bg-amber-100 text-amber-800",
  low: "bg-stone-100 text-stone-600",
};

interface TaskWithId extends WeekendTask {
  id: number;
  completed: boolean;
  weekendDate: string;
}

function getThisWeekend(): string {
  const d = new Date();
  const day = d.getDay();
  const diff = day === 0 ? 0 : 6 - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().split("T")[0];
}

export default function WeekendPage() {
  const [weekendDate, setWeekendDate] = useState(getThisWeekend());
  const [tasks, setTasks] = useState<TaskWithId[]>([]);
  const [plan, setPlan] = useState<{ summary?: string; weather_note?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<{ lat?: number; lng?: number; address?: string; climateZone?: string; weeklyHours?: number } | null>(null);
  const [seeds, setSeeds] = useState<{ plantName: string; status: string }[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/profile").then(r => r.json()),
      fetch("/api/seeds").then(r => r.json()),
    ]).then(([p, s]) => { setProfile(p); setSeeds(s); });
  }, []);

  const loadTasks = useCallback(async (date: string) => {
    setTasksLoading(true);
    try {
      const data = await fetch(`/api/tasks?weekendDate=${date}`).then(r => r.json());
      setTasks(data);
    } finally {
      setTasksLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks(weekendDate);
  }, [weekendDate, loadTasks]);

  const generatePlan = async (force = false) => {
    if (!profile) return;
    setLoading(true);
    setError(null);
    try {
      const seedList = seeds.map(s => `${s.plantName} (${s.status})`).join(", ");
      const prompt = `You are a garden planning assistant. Generate a weekend garden task plan.

Garden details:
- Location: ${profile.address ?? "Unknown"}
- Climate zone: ${profile.climateZone ?? "Unknown"}
- Weekend date: ${weekendDate}
- Available hours: ${profile.weeklyHours ?? 4} hours total for this weekend
- Current seeds/plants: ${seedList || "None recorded yet"}

Return a JSON object with this exact structure:
{
  "tasks": [
    {
      "name": "task name",
      "area": "area of garden",
      "category": "water|trim|harvest|sow|feed|weed|other",
      "priority": "high|medium|low",
      "duration_mins": 20,
      "instructions": "specific step-by-step instructions"
    }
  ],
  "summary": "brief overview of the weekend plan",
  "weather_note": "seasonal weather consideration"
}

Generate 5-8 prioritised tasks appropriate for the time of year and garden setup. Wrap JSON in \`\`\`json\`\`\`.`;

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feature: "weekend", prompt, forceRefresh: force }),
      });
      const { result, error: apiErr } = await res.json();
      if (apiErr) throw new Error(apiErr);

      const parsed = extractJSON<WeekendPlan>(result);
      setPlan({ summary: parsed.summary, weather_note: parsed.weather_note });

      // Save tasks to DB
      const taskData = parsed.tasks.map(t => ({
        ...t,
        weekendDate: new Date(weekendDate).toISOString(),
        completed: false,
      }));
      const saved = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskData),
      }).then(r => r.json());
      setTasks(saved);
    } catch (e) {
      setError("Failed to generate plan. Check your API key and try again.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = async (task: TaskWithId) => {
    const newCompleted = !task.completed;
    setTasks(ts => ts.map(t => t.id === task.id ? { ...t, completed: newCompleted } : t));
    await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: newCompleted }),
    });
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const totalMins = tasks.reduce((s, t) => s + (t.duration_mins ?? 0), 0);

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-lora text-3xl font-bold text-green-900">This Weekend</h1>
          <p className="text-stone-500 mt-1">AI-generated garden tasks for your weekend</p>
        </div>
        <div className="flex items-center gap-3">
          <Input
            type="date"
            value={weekendDate}
            onChange={e => setWeekendDate(e.target.value)}
            className="w-44"
          />
          <Button onClick={() => generatePlan(false)} disabled={loading || !profile} className="gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CalendarDays className="w-4 h-4" />}
            {tasks.length ? "Regenerate" : "Generate plan"}
          </Button>
          {tasks.length > 0 && (
            <Button variant="outline" size="icon" onClick={() => generatePlan(true)} disabled={loading} title="Force refresh">
              <RefreshCw className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {!profile && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-6 text-center text-amber-800 mb-6">
          Set up your garden profile first to generate personalised tasks.
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 mb-6 flex items-center justify-between">
          <span className="text-red-700 text-sm">{error}</span>
          <Button size="sm" variant="outline" onClick={() => generatePlan(true)}>Retry</Button>
        </div>
      )}

      {loading && (
        <div className="space-y-3">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 w-full" />)}
        </div>
      )}

      {!loading && tasks.length > 0 && (
        <>
          {/* Summary bar */}
          <div className="mb-6 grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="py-4 text-center">
                <p className="text-2xl font-bold text-green-900">{tasks.length}</p>
                <p className="text-xs text-stone-500">Total tasks</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="py-4 text-center">
                <p className="text-2xl font-bold text-green-900">{completedCount}</p>
                <p className="text-xs text-stone-500">Completed</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="py-4 text-center">
                <p className="text-2xl font-bold text-green-900">{Math.round(totalMins / 60 * 10) / 10}h</p>
                <p className="text-xs text-stone-500">Estimated time</p>
              </CardContent>
            </Card>
          </div>

          {plan?.summary && (
            <Card className="mb-6 bg-green-50 border-green-200">
              <CardContent className="py-4">
                <p className="text-green-800 text-sm">{plan.summary}</p>
                {plan.weather_note && (
                  <p className="text-green-600 text-xs mt-2 italic">☁ {plan.weather_note}</p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Task board by priority */}
          {["high", "medium", "low"].map(priority => {
            const priorityTasks = tasks.filter(t => t.priority === priority);
            if (!priorityTasks.length) return null;
            return (
              <div key={priority} className="mb-6">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-400 mb-3 flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${priorityColors[priority]}`}>
                    {priority.charAt(0).toUpperCase() + priority.slice(1)} priority
                  </span>
                </h2>
                <div className="space-y-3">
                  {priorityTasks.map(task => {
                    const cat = categoryConfig[task.category] ?? categoryConfig.other;
                    const Icon = cat.icon;
                    return (
                      <Card key={task.id} className={`transition-opacity ${task.completed ? "opacity-60" : ""}`}>
                        <CardContent className="py-4 px-5">
                          <div className="flex items-start gap-4">
                            <button onClick={() => toggleTask(task)} className="mt-0.5 flex-shrink-0">
                              {task.completed
                                ? <CheckCircle2 className="w-5 h-5 text-green-600" />
                                : <Circle className="w-5 h-5 text-stone-300" />}
                            </button>
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${cat.color}`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`font-medium text-green-900 ${task.completed ? "line-through" : ""}`}>{task.name}</span>
                                {task.area && <span className="text-xs text-stone-400 bg-stone-100 px-2 py-0.5 rounded-full">{task.area}</span>}
                                <span className="text-xs text-stone-400">{task.duration_mins} min</span>
                              </div>
                              {task.instructions && (
                                <p className="text-sm text-stone-500 mt-1">{task.instructions}</p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </>
      )}

      {!loading && tasks.length === 0 && !error && profile && (
        <div className="text-center py-16 text-stone-400">
          <CalendarDays className="w-12 h-12 mx-auto mb-4 opacity-40" />
          <p className="text-lg">No tasks yet for this weekend</p>
          <p className="text-sm mt-1">Click &quot;Generate plan&quot; to get AI-powered task suggestions</p>
        </div>
      )}
    </div>
  );
}
