"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Snowflake, RefreshCw, Loader2, Plus, Trash2, CheckCircle2, Circle } from "lucide-react";
import { TomatoSprig } from "@/components/ui/botanical";
import { WinterResponse, WinterTask, extractJSON } from "@/lib/claude-types";

const categoryConfig: Record<string, { label: string; color: string }> = {
  mulching: { label: "Mulching", color: "bg-amber-100 text-amber-800" },
  lifting: { label: "Lifting bulbs", color: "bg-orange-100 text-orange-800" },
  pruning: { label: "Pruning", color: "bg-purple-100 text-purple-800" },
  tools: { label: "Tool care", color: "bg-stone-100 text-stone-700" },
  bed_prep: { label: "Bed prep", color: "bg-green-100 text-green-800" },
  other: { label: "Other", color: "bg-blue-100 text-blue-800" },
};

interface WinterItem {
  id: number;
  taskName: string;
  description: string | null;
  timing: string | null;
  category: string;
  completed: boolean;
  isCustom: boolean;
}

export default function WinterPage() {
  const [items, setItems] = useState<WinterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<{ climateZone?: string; address?: string } | null>(null);
  const [seeds, setSeeds] = useState<{ plantName: string }[]>([]);
  const [newTask, setNewTask] = useState("");
  const [summary, setSummary] = useState<string | null>(null);
  const [frostDate, setFrostDate] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/winter").then(r => r.json()),
      fetch("/api/profile").then(r => r.json()),
      fetch("/api/seeds").then(r => r.json()),
    ]).then(([w, p, s]) => {
      setItems(w);
      setProfile(p);
      setSeeds(s);
    }).finally(() => setLoading(false));
  }, []);

  const generate = async (force = false) => {
    if (!profile) return;
    setGenerating(true);
    setError(null);
    try {
      const plants = seeds.map(s => s.plantName).join(", ");
      const prompt = `Generate a personalised overwintering checklist for a gardener.

Profile:
- Location: ${profile.address}
- Climate zone: ${profile.climateZone}
- Current plants: ${plants || "General vegetable garden"}
- Today's date: ${new Date().toLocaleDateString()}

Return JSON:
{
  "summary": "brief overview paragraph",
  "first_frost_estimate": "e.g. Late October – early November",
  "checklist": [
    {
      "task_name": "Short task name",
      "description": "What to do and why",
      "timing": "Before first frost",
      "category": "mulching|lifting|pruning|tools|bed_prep|other"
    }
  ]
}

Generate 10–15 tasks covering all aspects of garden winterisation. Order by urgency/timing. Wrap JSON in \`\`\`json\`\`\`.`;

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feature: "winter", prompt, forceRefresh: force }),
      });
      const { result, error: apiErr } = await res.json();
      if (apiErr) throw new Error(apiErr);

      const parsed = extractJSON<WinterResponse>(result);
      setSummary(parsed.summary);
      setFrostDate(parsed.first_frost_estimate);

      const taskData = parsed.checklist.map((t: WinterTask, i: number) => ({
        taskName: t.task_name,
        description: t.description,
        timing: t.timing,
        category: t.category,
        completed: false,
        isCustom: false,
        sortOrder: i,
      }));

      const saved = await fetch("/api/winter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskData),
      }).then(r => r.json());
      setItems(saved);
    } catch (e) {
      setError("Failed to generate checklist. Check your API key and try again.");
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  const toggle = async (item: WinterItem) => {
    const completed = !item.completed;
    setItems(its => its.map(i => i.id === item.id ? { ...i, completed } : i));
    await fetch(`/api/winter/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    });
  };

  const addCustom = async () => {
    if (!newTask.trim()) return;
    const item = await fetch("/api/winter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskName: newTask, isCustom: true, category: "other", sortOrder: 999 }),
    }).then(r => r.json());
    setItems(its => [...its, item]);
    setNewTask("");
  };

  const deleteItem = async (id: number) => {
    setItems(its => its.filter(i => i.id !== id));
    await fetch(`/api/winter/${id}`, { method: "DELETE" });
  };

  const completedCount = items.filter(i => i.completed).length;

  if (loading) {
    return (
      <div className="p-8 space-y-4">
        <Skeleton className="h-8 w-48" />
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-20 w-full" />)}
      </div>
    );
  }

  const grouped = Object.keys(categoryConfig).reduce<Record<string, WinterItem[]>>((acc, cat) => {
    acc[cat] = items.filter(i => i.category === cat);
    return acc;
  }, {});

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-lora text-3xl font-bold text-green-900">Overwintering</h1>
          <p className="text-stone-500 mt-1">
            {items.length > 0 ? `${completedCount} of ${items.length} tasks complete` : "Prepare your garden for winter"}
          </p>
        </div>
        <div className="flex gap-2">
          {items.length > 0 && (
            <Button variant="outline" size="sm" className="gap-2" onClick={() => generate(true)} disabled={generating}>
              <RefreshCw className="w-4 h-4" /> Regenerate
            </Button>
          )}
          <Button onClick={() => generate(false)} disabled={generating || !profile} className="gap-2">
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Snowflake className="w-4 h-4" />}
            {items.length ? "Refresh list" : "Generate checklist"}
          </Button>
        </div>
      </div>

      {!profile && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-6 text-center text-amber-800 mb-6">
          Set up your garden profile first to get personalised winterisation advice.
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 mb-6 flex items-center justify-between">
          <span className="text-red-700 text-sm">{error}</span>
          <Button size="sm" variant="outline" onClick={() => generate(true)}>Retry</Button>
        </div>
      )}

      {(summary || frostDate) && (
        <Card className="mb-6 bg-blue-50 border-blue-200">
          <CardContent className="py-4">
            {frostDate && <p className="text-blue-700 font-medium text-sm mb-1">❄ Expected first frost: {frostDate}</p>}
            {summary && <p className="text-blue-700 text-sm">{summary}</p>}
          </CardContent>
        </Card>
      )}

      {/* Progress bar */}
      {items.length > 0 && (
        <div className="mb-6">
          <div className="flex justify-between text-sm text-stone-500 mb-1">
            <span>Progress</span>
            <span>{completedCount}/{items.length}</span>
          </div>
          <div className="h-2 bg-stone-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-600 rounded-full transition-all"
              style={{ width: `${items.length ? (completedCount / items.length) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}

      {generating && (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      )}

      {!generating && items.length > 0 && (
        <div className="space-y-6">
          {Object.entries(grouped).map(([cat, catItems]) => {
            if (!catItems.length) return null;
            const cfg = categoryConfig[cat];
            return (
              <div key={cat}>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-400 mb-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${cfg.color}`}>{cfg.label}</span>
                </h2>
                <div className="space-y-2">
                  {catItems.map(item => (
                    <Card key={item.id} className={`transition-opacity ${item.completed ? "opacity-60" : ""}`}>
                      <CardContent className="py-3 px-4">
                        <div className="flex items-start gap-3">
                          <button onClick={() => toggle(item)} className="mt-0.5 flex-shrink-0">
                            {item.completed
                              ? <CheckCircle2 className="w-5 h-5 text-green-600" />
                              : <Circle className="w-5 h-5 text-stone-300" />}
                          </button>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={`font-medium text-green-900 text-sm ${item.completed ? "line-through" : ""}`}>
                                {item.taskName}
                              </span>
                              {item.timing && (
                                <span className="text-xs text-stone-400 bg-stone-100 px-2 py-0.5 rounded-full">{item.timing}</span>
                              )}
                              {item.isCustom && <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Custom</span>}
                            </div>
                            {item.description && (
                              <p className="text-xs text-stone-500 mt-0.5">{item.description}</p>
                            )}
                          </div>
                          {item.isCustom && (
                            <button onClick={() => deleteItem(item.id)} className="text-stone-300 hover:text-red-400 transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add custom task */}
      {items.length > 0 && (
        <div className="mt-6 flex gap-2">
          <Input
            placeholder="Add a custom task..."
            value={newTask}
            onChange={e => setNewTask(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addCustom()}
          />
          <Button variant="outline" onClick={addCustom} disabled={!newTask.trim()}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      )}

      {!generating && items.length === 0 && !error && profile && (
        <div className="text-center py-16" style={{ color: "var(--color-muted)" }}>
          <TomatoSprig className="w-20 h-20 mx-auto mb-4" opacity={0.45} />
          <p className="text-lg" style={{ color: "var(--color-ink)" }}>No checklist yet</p>
          <p className="text-sm mt-1">Generate an AI-personalised winterisation checklist for your garden</p>
        </div>
      )}
    </div>
  );
}
