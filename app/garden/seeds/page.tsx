"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, Sprout, Upload, Pencil, Check, X } from "lucide-react";
import { TomatoSprig } from "@/components/ui/botanical";

interface Seed {
  id: number;
  plantName: string;
  variety: string | null;
  yearPurchased: number | null;
  quantity: number;
  notes: string | null;
  status: string;
}

const statusConfig: Record<string, { label: string; variant: "default" | "medium" | "low" }> = {
  have_seeds: { label: "Have seeds", variant: "default" },
  want_to_grow: { label: "Want to grow", variant: "medium" },
  already_planted: { label: "Planted this season", variant: "low" },
};

const emptyForm = { plantName: "", variety: "", yearPurchased: new Date().getFullYear(), quantity: 1, notes: "", status: "have_seeds" };

export default function SeedsPage() {
  const [seeds, setSeeds] = useState<Seed[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [showBulk, setShowBulk] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<Seed>>({});

  useEffect(() => {
    fetch("/api/seeds").then(r => r.json()).then(setSeeds).finally(() => setLoading(false));
  }, []);

  const addSeed = async () => {
    if (!form.plantName.trim()) return;
    setSaving(true);
    try {
      const seed = await fetch("/api/seeds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }).then(r => r.json());
      setSeeds(s => [...s, seed]);
      setForm(emptyForm);
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  };

  const deleteSeed = async (id: number) => {
    setSeeds(s => s.filter(x => x.id !== id));
    await fetch(`/api/seeds/${id}`, { method: "DELETE" });
  };

  const updateStatus = async (id: number, status: string) => {
    setSeeds(s => s.map(x => x.id === id ? { ...x, status } : x));
    await fetch(`/api/seeds/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  };

  const saveEdit = async (id: number) => {
    setSeeds(s => s.map(x => x.id === id ? { ...x, ...editForm } : x));
    setEditingId(null);
    await fetch(`/api/seeds/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
  };

  const bulkImport = async () => {
    if (!bulkText.trim()) return;
    setSaving(true);
    const names = bulkText.split(",").map(s => s.trim()).filter(Boolean);
    const data = names.map(plantName => ({ plantName, status: "have_seeds", quantity: 1 }));
    try {
      await fetch("/api/seeds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const updated = await fetch("/api/seeds").then(r => r.json());
      setSeeds(updated);
      setBulkText("");
      setShowBulk(false);
    } finally {
      setSaving(false);
    }
  };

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
          <h1 className="font-lora text-3xl font-bold text-green-900">Seed Inventory</h1>
          <p className="text-stone-500 mt-1">{seeds.length} seed{seeds.length !== 1 ? "s" : ""} tracked</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={() => setShowBulk(!showBulk)}>
            <Upload className="w-4 h-4" /> Bulk import
          </Button>
          <Button size="sm" className="gap-2" onClick={() => setShowForm(!showForm)}>
            <Plus className="w-4 h-4" /> Add seed
          </Button>
        </div>
      </div>

      {/* Bulk import panel */}
      {showBulk && (
        <Card className="mb-6 border-amber-200 bg-amber-50">
          <CardHeader>
            <CardTitle className="text-base">Bulk Import</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-stone-600">Paste a comma-separated list of plant names:</p>
            <Textarea
              placeholder="Tomato, Basil, Courgette, Runner beans, Kale..."
              value={bulkText}
              onChange={e => setBulkText(e.target.value)}
              rows={3}
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={bulkImport} disabled={saving}>Import</Button>
              <Button size="sm" variant="ghost" onClick={() => setShowBulk(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add form */}
      {showForm && (
        <Card className="mb-6 border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-base">Add New Seed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <Label>Plant name *</Label>
                <Input placeholder="e.g. Tomato" value={form.plantName} onChange={e => setForm(f => ({ ...f, plantName: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label>Variety</Label>
                <Input placeholder="e.g. Gardener's Delight" value={form.variety} onChange={e => setForm(f => ({ ...f, variety: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label>Year purchased</Label>
                <Input type="number" value={form.yearPurchased} onChange={e => setForm(f => ({ ...f, yearPurchased: parseInt(e.target.value) }))} className="mt-1" />
              </div>
              <div>
                <Label>Quantity (packets)</Label>
                <Input type="number" min={1} value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: parseInt(e.target.value) || 1 }))} className="mt-1" />
              </div>
              <div className="col-span-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="have_seeds">Have seeds</SelectItem>
                    <SelectItem value="want_to_grow">Want to grow</SelectItem>
                    <SelectItem value="already_planted">Planted this season</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label>Notes</Label>
                <Textarea placeholder="Any notes about this variety..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="mt-1" rows={2} />
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={addSeed} disabled={saving || !form.plantName.trim()}>Add seed</Button>
              <Button size="sm" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Seed list */}
      {seeds.length === 0 ? (
        <div className="text-center py-16" style={{ color: "var(--color-muted)" }}>
          <TomatoSprig className="w-20 h-20 mx-auto mb-4" opacity={0.5} />
          <p className="text-lg" style={{ color: "var(--color-ink)" }}>No seeds yet</p>
          <p className="text-sm mt-1">Add your first seed packet or bulk import a list</p>
        </div>
      ) : (
        <div className="space-y-3">
          {seeds.map(seed => (
            <Card key={seed.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="py-4 px-5">
                {editingId === seed.id ? (
                  <div className="grid grid-cols-2 gap-2">
                    <Input value={editForm.plantName ?? ""} onChange={e => setEditForm(f => ({ ...f, plantName: e.target.value }))} placeholder="Plant name" />
                    <Input value={editForm.variety ?? ""} onChange={e => setEditForm(f => ({ ...f, variety: e.target.value }))} placeholder="Variety" />
                    <Input type="number" value={editForm.quantity ?? 1} onChange={e => setEditForm(f => ({ ...f, quantity: parseInt(e.target.value) || 1 }))} placeholder="Qty" />
                    <Input type="number" value={editForm.yearPurchased ?? ""} onChange={e => setEditForm(f => ({ ...f, yearPurchased: parseInt(e.target.value) }))} placeholder="Year" />
                    <div className="col-span-2 flex gap-2">
                      <Button size="sm" className="gap-1" onClick={() => saveEdit(seed.id)}><Check className="w-3 h-3" /> Save</Button>
                      <Button size="sm" variant="ghost" className="gap-1" onClick={() => setEditingId(null)}><X className="w-3 h-3" /> Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-medium text-green-900">{seed.plantName}</span>
                        {seed.variety && <span className="text-stone-500 text-sm italic">{seed.variety}</span>}
                        <Badge variant={statusConfig[seed.status]?.variant ?? "default"}>
                          {statusConfig[seed.status]?.label ?? seed.status}
                        </Badge>
                        {seed.yearPurchased && <span className="text-xs text-stone-400">{seed.yearPurchased}</span>}
                      </div>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-sm text-stone-500">{seed.quantity} packet{seed.quantity !== 1 ? "s" : ""}</span>
                        {seed.notes && <span className="text-sm text-stone-400 truncate max-w-xs">{seed.notes}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Select value={seed.status} onValueChange={v => updateStatus(seed.id, v)}>
                        <SelectTrigger className="w-40 h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="have_seeds">Have seeds</SelectItem>
                          <SelectItem value="want_to_grow">Want to grow</SelectItem>
                          <SelectItem value="already_planted">Planted this season</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setEditingId(seed.id); setEditForm(seed); }}>
                        <Pencil className="w-3 h-3" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-red-400 hover:text-red-600" onClick={() => deleteSeed(seed.id)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
