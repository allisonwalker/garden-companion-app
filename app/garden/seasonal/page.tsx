"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Leaf, RefreshCw, Loader2, Lightbulb, Link2 } from "lucide-react";
import { RecommendationResponse, extractJSON } from "@/lib/claude-types";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const actionColors: Record<string, string> = {
  sow: "bg-green-100 text-green-800",
  plant: "bg-emerald-100 text-emerald-800",
  harvest: "bg-orange-100 text-orange-800",
  prune: "bg-purple-100 text-purple-800",
  feed: "bg-yellow-100 text-yellow-800",
  mulch: "bg-amber-100 text-amber-800",
  water: "bg-blue-100 text-blue-800",
};

function getActionColor(action: string): string {
  const lower = action.toLowerCase();
  for (const [key, cls] of Object.entries(actionColors)) {
    if (lower.includes(key)) return cls;
  }
  return "bg-stone-100 text-stone-700";
}

export default function SeasonalPage() {
  const [data, setData] = useState<RecommendationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<{ climateZone?: string; address?: string; orientation?: string; soilType?: string } | null>(null);
  const [seeds, setSeeds] = useState<{ plantName: string; variety?: string }[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/profile").then(r => r.json()),
      fetch("/api/seeds").then(r => r.json()),
    ]).then(([p, s]) => { setProfile(p); setSeeds(s); });
  }, []);

  const generate = async (force = false) => {
    if (!profile) return;
    setLoading(true);
    setError(null);
    try {
      const seedList = seeds.map(s => s.variety ? `${s.plantName} (${s.variety})` : s.plantName).join(", ");
      const prompt = `You are a horticulture expert. Generate personalised planting recommendations and a 12-month calendar.

Garden profile:
- Location: ${profile.address}
- Climate zone: ${profile.climateZone}
- Orientation: ${profile.orientation}
- Soil type: ${profile.soilType}
- Current seeds: ${seedList || "None yet"}

Return a JSON object with this exact structure:
{
  "recommended_plants": [
    {
      "name": "Plant name",
      "reason": "Why this suits this specific garden",
      "companion_plants": ["plant1", "plant2"]
    }
  ],
  "planting_calendar": [
    {
      "month": "January",
      "activities": [
        { "plant": "plant name", "action": "Sow indoors", "notes": "optional detail" }
      ]
    }
  ],
  "companion_opportunities": [
    {
      "plants": ["Tomato", "Basil"],
      "benefit": "Basil repels aphids and improves tomato flavour"
    }
  ]
}

Include 5-8 recommended plants and all 12 months in the calendar. Include activities for existing seeds too. Wrap JSON in \`\`\`json\`\`\`.`;

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feature: "seasonal", prompt, forceRefresh: force }),
      });
      const { result, error: apiErr } = await res.json();
      if (apiErr) throw new Error(apiErr);
      setData(extractJSON<RecommendationResponse>(result));
    } catch (e) {
      setError("Failed to generate recommendations. Check your API key and try again.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const currentMonth = new Date().getMonth();

  return (
    <div className="p-8 max-w-5xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-lora text-3xl font-bold text-green-900">Planting Calendar</h1>
          <p className="text-stone-500 mt-1">AI-powered 12-month growing guide for your garden</p>
        </div>
        <div className="flex gap-2">
          {data && (
            <Button variant="outline" size="sm" className="gap-2" onClick={() => generate(true)} disabled={loading}>
              <RefreshCw className="w-4 h-4" /> Regenerate
            </Button>
          )}
          <Button onClick={() => generate(false)} disabled={loading || !profile} className="gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Leaf className="w-4 h-4" />}
            {data ? "Refresh" : "Generate calendar"}
          </Button>
        </div>
      </div>

      {!profile && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-6 text-center text-amber-800 mb-6">
          Set up your garden profile first to get personalised recommendations.
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 mb-6 flex items-center justify-between">
          <span className="text-red-700 text-sm">{error}</span>
          <Button size="sm" variant="outline" onClick={() => generate(true)}>Retry</Button>
        </div>
      )}

      {loading && (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <div className="grid grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-40" />)}
          </div>
        </div>
      )}

      {!loading && data && (
        <div className="space-y-8">
          {/* Recommended plants */}
          <section>
            <h2 className="font-lora text-xl font-semibold text-green-900 mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              Recommended for your garden
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.recommended_plants?.map((plant, i) => (
                <Card key={i}>
                  <CardContent className="py-4 px-5">
                    <h3 className="font-semibold text-green-900">{plant.name}</h3>
                    <p className="text-sm text-stone-500 mt-1">{plant.reason}</p>
                    {plant.companion_plants?.length ? (
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {plant.companion_plants.map(cp => (
                          <Badge key={cp} variant="default" className="text-xs">{cp}</Badge>
                        ))}
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Companion planting */}
          {data.companion_opportunities?.length > 0 && (
            <section>
              <h2 className="font-lora text-xl font-semibold text-green-900 mb-4 flex items-center gap-2">
                <Link2 className="w-5 h-5 text-green-500" />
                Companion planting opportunities
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.companion_opportunities.map((opp, i) => (
                  <Card key={i} className="bg-green-50 border-green-200">
                    <CardContent className="py-3 px-4">
                      <div className="flex gap-2 flex-wrap mb-1">
                        {opp.plants.map(p => <Badge key={p} variant="default">{p}</Badge>)}
                      </div>
                      <p className="text-sm text-green-700">{opp.benefit}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* 12-month calendar */}
          <section>
            <h2 className="font-lora text-xl font-semibold text-green-900 mb-4">12-Month Calendar</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {data.planting_calendar?.map((month, i) => {
                const isCurrentMonth = MONTHS.indexOf(month.month) === currentMonth;
                return (
                  <Card key={i} className={isCurrentMonth ? "border-green-400 ring-1 ring-green-400" : ""}>
                    <CardHeader className="pb-2 pt-4 px-4">
                      <CardTitle className={`text-sm ${isCurrentMonth ? "text-green-700" : "text-stone-700"}`}>
                        {month.month}
                        {isCurrentMonth && <span className="ml-2 text-xs text-green-500">← now</span>}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-4 pb-4 space-y-1.5">
                      {month.activities?.length ? month.activities.map((act, j) => (
                        <div key={j}>
                          <span className={`inline-block text-xs px-1.5 py-0.5 rounded-full mb-0.5 ${getActionColor(act.action)}`}>
                            {act.action}
                          </span>
                          <p className="text-xs text-stone-700 font-medium">{act.plant}</p>
                          {act.notes && <p className="text-xs text-stone-400">{act.notes}</p>}
                        </div>
                      )) : (
                        <p className="text-xs text-stone-400 italic">Rest period</p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {!loading && !data && !error && profile && (
        <div className="text-center py-16 text-stone-400">
          <Leaf className="w-12 h-12 mx-auto mb-4 opacity-40" />
          <p className="text-lg">Generate your personalised calendar</p>
          <p className="text-sm mt-1">Based on your location, zone, and seed inventory</p>
        </div>
      )}
    </div>
  );
}
