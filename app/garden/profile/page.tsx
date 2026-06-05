"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Save, Loader2, RefreshCw } from "lucide-react";
import GardenMap from "@/components/garden/GardenMapDynamic";

interface Profile {
  id?: number;
  address: string;
  lat?: number | null;
  lng?: number | null;
  climateZone?: string | null;
  orientation: string;
  gardenSize: string;
  soilType: string;
  experienceLevel: string;
  weeklyHours: number;
}

const defaultProfile: Profile = {
  address: "",
  orientation: "mixed",
  gardenSize: "medium",
  soilType: "loamy",
  experienceLevel: "beginner",
  weeklyHours: 4,
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        if (data) setProfile(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      let updated = { ...profile };

      if (profile.address && !profile.lat) {
        setGeocoding(true);
        const geo = await fetch("/api/maps/geocode", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ address: profile.address }),
        }).then((r) => r.json());
        setGeocoding(false);
        if (geo.lat) {
          updated = { ...updated, lat: geo.lat, lng: geo.lng, climateZone: geo.climateZone, address: geo.formattedAddress };
        }
      }

      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      const saved = await res.json();
      setProfile(saved);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
      setGeocoding(false);
    }
  };

  const handleReGeocode = async () => {
    if (!profile.address) return;
    setGeocoding(true);
    try {
      const geo = await fetch("/api/maps/geocode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: profile.address }),
      }).then((r) => r.json());
      if (geo.lat) {
        setProfile((p) => ({ ...p, lat: geo.lat, lng: geo.lng, climateZone: geo.climateZone, address: geo.formattedAddress }));
      }
    } finally {
      setGeocoding(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="font-lora text-3xl font-bold text-green-900">Garden Profile</h1>
        <p className="text-stone-500 mt-1">Set up your garden details for personalised AI recommendations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Location card */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-green-600" />
              Garden Location
            </CardTitle>
            <CardDescription>We&apos;ll use your address to show a satellite view and determine your climate zone</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3">
              <div className="flex-1">
                <Label htmlFor="address">Full address</Label>
                <Input
                  id="address"
                  placeholder="123 Garden Lane, Springfield, IL 62701"
                  value={profile.address}
                  onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value, lat: undefined, lng: undefined }))}
                  className="mt-1"
                />
              </div>
              {profile.lat && (
                <div className="flex items-end">
                  <Button variant="outline" size="icon" onClick={handleReGeocode} disabled={geocoding} title="Re-geocode address">
                    {geocoding ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                  </Button>
                </div>
              )}
            </div>

            {profile.climateZone && (
              <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">
                <MapPin className="w-4 h-4" />
                <span>Climate zone: <strong>{profile.climateZone}</strong></span>
                {profile.lat && <span className="text-stone-400 ml-2">({profile.lat.toFixed(4)}, {profile.lng?.toFixed(4)})</span>}
              </div>
            )}

            {/* OpenStreetMap */}
            {profile.lat && profile.lng && (
              <div className="rounded-xl overflow-hidden border border-stone-200">
                <GardenMap
                  lat={profile.lat}
                  lng={profile.lng}
                  address={profile.address}
                  className="h-64 w-full rounded-xl"
                />
                <div className="bg-stone-50 px-4 py-2 text-xs text-stone-400">
                  Map of {profile.address} · © <a href="https://www.openstreetmap.org/copyright" className="underline" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Garden details */}
        <Card>
          <CardHeader>
            <CardTitle>Garden Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Orientation</Label>
              <Select value={profile.orientation} onValueChange={(v) => setProfile((p) => ({ ...p, orientation: v }))}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="north">North-facing</SelectItem>
                  <SelectItem value="south">South-facing</SelectItem>
                  <SelectItem value="east">East-facing</SelectItem>
                  <SelectItem value="west">West-facing</SelectItem>
                  <SelectItem value="mixed">Mixed / varies</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Garden size</Label>
              <Select value={profile.gardenSize} onValueChange={(v) => setProfile((p) => ({ ...p, gardenSize: v }))}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small (&lt;50 sq ft)</SelectItem>
                  <SelectItem value="medium">Medium (50–200 sq ft)</SelectItem>
                  <SelectItem value="large">Large (200–500 sq ft)</SelectItem>
                  <SelectItem value="very_large">Very large (500+ sq ft)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Soil type</Label>
              <Select value={profile.soilType} onValueChange={(v) => setProfile((p) => ({ ...p, soilType: v }))}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sandy">Sandy</SelectItem>
                  <SelectItem value="loamy">Loamy (ideal)</SelectItem>
                  <SelectItem value="clay">Clay</SelectItem>
                  <SelectItem value="chalky">Chalky</SelectItem>
                  <SelectItem value="peaty">Peaty</SelectItem>
                  <SelectItem value="silty">Silty</SelectItem>
                  <SelectItem value="unknown">Not sure</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Experience */}
        <Card>
          <CardHeader>
            <CardTitle>Your Experience</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Experience level</Label>
              <Select value={profile.experienceLevel} onValueChange={(v) => setProfile((p) => ({ ...p, experienceLevel: v }))}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner (1–2 years)</SelectItem>
                  <SelectItem value="intermediate">Intermediate (3–5 years)</SelectItem>
                  <SelectItem value="experienced">Experienced (5+ years)</SelectItem>
                  <SelectItem value="expert">Expert / market garden</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="hours">Weekly hours available</Label>
              <Input
                id="hours"
                type="number"
                min={1}
                max={40}
                value={profile.weeklyHours}
                onChange={(e) => setProfile((p) => ({ ...p, weeklyHours: parseInt(e.target.value) || 4 }))}
                className="mt-1"
              />
              <p className="text-xs text-stone-400 mt-1">Hours per week you can spend in the garden</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex items-center gap-4">
        <Button onClick={handleSave} disabled={saving || geocoding} size="lg" className="gap-2">
          {saving ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> {geocoding ? "Looking up location…" : "Saving…"}</>
          ) : (
            <><Save className="w-4 h-4" /> Save profile</>
          )}
        </Button>
        {saved && <span className="text-green-600 text-sm font-medium">✓ Saved successfully</span>}
      </div>
    </div>
  );
}
