"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, Plus, Loader2, Leaf, RefreshCw } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { HarvestEstimate, extractJSON } from "@/lib/claude-types";

const statusConfig: Record<string, { label: string; variant: "ready" | "soon" | "month" | "notThisSeason" }> = {
  ready: { label: "Ready now 🌿", variant: "ready" },
  one_two_weeks: { label: "~1–2 weeks", variant: "soon" },
  one_month: { label: "~1 month", variant: "month" },
  not_this_season: { label: "Not this season", variant: "notThisSeason" },
};

interface PlantingLogFull {
  id: number;
  plantedDate: string;
  area: string | null;
  seed: { plantName: string; variety: string | null };
}

interface HarvestLogFull {
  id: number;
  harvestedDate: string;
  quantity: string | null;
  notes: string | null;
  plantingLog: { seed: { plantName: string } };
}

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function HarvestPage() {
  const [plantings, setPlantings] = useState<PlantingLogFull[]>([]);
  const [harvests, setHarvests] = useState<HarvestLogFull[]>([]);
  const [estimates, setEstimates] = useState<HarvestEstimate[]>([]);
  const [estimating, setEstimating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState<number | null>(null);
  const [logForm, setLogForm] = useState({ harvestedDate: new Date().toISOString().split("T")[0], quantity: "", notes: "" });
  const [profile, setProfile] = useState<{ climateZone?: string } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/plantings").then(r => r.json()),
      fetch("/api/harvests").then(r => r.json()),
      fetch("/api/profile").then(r => r.json()),
    ]).then(([p, h, pr]) => {
      setPlantings(p);
      setHarvests(h);
      setProfile(pr);
    }).finally(() => setLoading(false));
  }, []);

  const getEstimates = async () => {
    if (!plantings.length) return;
    setEstimating(true);
    try {
      const plantList = plantings.map(p =>
        `${p.seed.plantName}${p.seed.variety ? ` (${p.seed.variety})` : ""} planted ${new Date(p.plantedDate).toLocaleDateString()}`
      ).join("; ");
      const prompt = `Based on the following planted crops, estimate harvest readiness as of ${new Date().toLocaleDateString()}.
Climate zone: ${profile?.climateZone ?? "temperate"}
Plants: ${plantList}

Return JSON:
{
  "estimates": [
    { "plant_name": "name", "status": "ready|one_two_weeks|one_month|not_this_season", "notes": "brief explanation" }
  ]
}
Wrap in \`\`\`json\`\`\`.`;

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feature: "harvest_estimate", prompt }),
      });
      const { result } = await res.json();
      const parsed = extractJSON<{ estimates: HarvestEstimate[] }>(result);
      setEstimates(parsed.estimates);
    } finally {
      setEstimating(false);
    }
  };

  const logHarvest = async (plantingLogId: number) => {
    const log = await fetch("/api/harvests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plantingLogId, ...logForm, harvestedDate: new Date(logForm.harvestedDate).toISOString() }),
    }).then(r => r.json());
    const updated = await fetch("/api/harvests").then(r => r.json());
    setHarvests(updated);
    setShowForm(null);
    setLogForm({ harvestedDate: new Date().toISOString().split("T")[0], quantity: "", notes: "" });
  };

  // Build chart data
  const chartData = MONTHS.map((month, i) => ({
    month,
    count: harvests.filter(h => new Date(h.harvestedDate).getMonth() === i).length,
  }));

  if (loading) {
    return (
      <div className="p-8 space-y-4">
        <Skeleton className="h-8 w-48" />
        {[1,2,3].map(i => <Skeleton key={i} className="h-24 w-full" />)}
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-lora text-3xl font-bold text-green-900">Harvest Tracker</h1>
          <p className="text-stone-500 mt-1">{plantings.length} plants growing · {harvests.length} harvests logged</p>
        </div>
        <Button onClick={getEstimates} disabled={estimating || !plantings.length} className="gap-2">
          {estimating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          Check readiness
        </Button>
      </div>

      {/* Harvest chart */}
      {harvests.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base">Harvests by month</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#3B6D11" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Plants list */}
      {plantings.length === 0 ? (
        <div className="text-center py-16 text-stone-400">
          <Leaf className="w-12 h-12 mx-auto mb-4 opacity-40" />
          <p className="text-lg">No plants logged yet</p>
          <p className="text-sm mt-1">Mark seeds as &quot;Planted this season&quot; in the seed inventory, then log planting dates here</p>
          <div className="mt-4">
            <AddPlantingInline onAdd={p => setPlantings(ps => [...ps, p])} />
          </div>
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-lora text-xl font-semibold text-green-900">Growing now</h2>
            <AddPlantingInline onAdd={p => setPlantings(ps => [...ps, p])} />
          </div>
          <div className="space-y-3">
            {plantings.map(planting => {
              const estimate = estimates.find(e =>
                e.plant_name.toLowerCase().includes(planting.seed.plantName.toLowerCase()) ||
                planting.seed.plantName.toLowerCase().includes(e.plant_name.toLowerCase())
              );
              const plantHarvests = harvests.filter(h => h.plantingLog && (h.plantingLog as any).id === planting.id);
              const cfg = estimate ? statusConfig[estimate.status] : null;

              return (
                <Card key={planting.id}>
                  <CardContent className="py-4 px-5">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-medium text-green-900">{planting.seed.plantName}</span>
                          {planting.seed.variety && <span className="text-stone-500 text-sm italic">{planting.seed.variety}</span>}
                          {cfg && <Badge variant={cfg.variant}>{cfg.label}</Badge>}
                          {planting.area && <span className="text-xs text-stone-400 bg-stone-100 px-2 py-0.5 rounded-full">{planting.area}</span>}
                        </div>
                        <p className="text-xs text-stone-400 mt-1">
                          Planted {new Date(planting.plantedDate).toLocaleDateString()}
                          {estimate?.notes && <span className="ml-2 text-stone-500">· {estimate.notes}</span>}
                        </p>
                        {plantHarvests.length > 0 && (
                          <p className="text-xs text-green-600 mt-1">{plantHarvests.length} harvest{plantHarvests.length !== 1 ? "s" : ""} logged</p>
                        )}
                      </div>
                      <Button size="sm" variant="outline" className="gap-1 ml-4" onClick={() => setShowForm(showForm === planting.id ? null : planting.id)}>
                        <Plus className="w-3 h-3" /> Log harvest
                      </Button>
                    </div>

                    {showForm === planting.id && (
                      <div className="mt-4 pt-4 border-t border-stone-100 grid grid-cols-2 gap-3">
                        <div>
                          <Label>Date harvested</Label>
                          <Input type="date" value={logForm.harvestedDate} onChange={e => setLogForm(f => ({ ...f, harvestedDate: e.target.value }))} className="mt-1" />
                        </div>
                        <div>
                          <Label>Quantity</Label>
                          <Input placeholder="e.g. 500g, 12 tomatoes" value={logForm.quantity} onChange={e => setLogForm(f => ({ ...f, quantity: e.target.value }))} className="mt-1" />
                        </div>
                        <div className="col-span-2">
                          <Label>Notes</Label>
                          <Textarea placeholder="Quality, storage notes..." value={logForm.notes} onChange={e => setLogForm(f => ({ ...f, notes: e.target.value }))} className="mt-1" rows={2} />
                        </div>
                        <div className="col-span-2 flex gap-2">
                          <Button size="sm" onClick={() => logHarvest(planting.id)}>Log harvest</Button>
                          <Button size="sm" variant="ghost" onClick={() => setShowForm(null)}>Cancel</Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function AddPlantingInline({ onAdd }: { onAdd: (p: PlantingLogFull) => void }) {
  const [show, setShow] = useState(false);
  const [seeds, setSeeds] = useState<{ id: number; plantName: string; variety: string | null }[]>([]);
  const [form, setForm] = useState({ seedId: "", plantedDate: new Date().toISOString().split("T")[0], area: "" });

  useEffect(() => {
    fetch("/api/seeds").then(r => r.json()).then(setSeeds);
  }, []);

  const save = async () => {
    const log = await fetch("/api/plantings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seedId: parseInt(form.seedId), plantedDate: new Date(form.plantedDate).toISOString(), area: form.area }),
    }).then(r => r.json());
    onAdd(log);
    setShow(false);
    setForm({ seedId: "", plantedDate: new Date().toISOString().split("T")[0], area: "" });
  };

  if (!show) return (
    <Button size="sm" variant="outline" className="gap-1" onClick={() => setShow(true)}>
      <Plus className="w-3 h-3" /> Add planting
    </Button>
  );

  return (
    <Card className="mt-4 border-green-200 bg-green-50">
      <CardContent className="py-4 px-5 grid grid-cols-2 gap-3">
        <div>
          <Label>Plant</Label>
          <select className="mt-1 flex h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm" value={form.seedId} onChange={e => setForm(f => ({ ...f, seedId: e.target.value }))}>
            <option value="">Select a seed</option>
            {seeds.map(s => <option key={s.id} value={s.id}>{s.plantName}{s.variety ? ` (${s.variety})` : ""}</option>)}
          </select>
        </div>
        <div>
          <Label>Planted date</Label>
          <Input type="date" value={form.plantedDate} onChange={e => setForm(f => ({ ...f, plantedDate: e.target.value }))} className="mt-1" />
        </div>
        <div>
          <Label>Area/bed</Label>
          <Input placeholder="e.g. Raised bed 1" value={form.area} onChange={e => setForm(f => ({ ...f, area: e.target.value }))} className="mt-1" />
        </div>
        <div className="flex items-end gap-2">
          <Button size="sm" onClick={save} disabled={!form.seedId}>Add</Button>
          <Button size="sm" variant="ghost" onClick={() => setShow(false)}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  );
}
