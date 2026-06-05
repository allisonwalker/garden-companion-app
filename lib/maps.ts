export interface GeocodeResult {
  lat: number;
  lng: number;
  formattedAddress: string;
  zip?: string;
}

// Uses OpenStreetMap Nominatim — free, no API key required
export async function geocodeAddress(address: string): Promise<GeocodeResult> {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1&addressdetails=1`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "GardenCompanion/1.0 (personal garden management app)",
    },
  });
  const data = await res.json();
  if (!data || data.length === 0) {
    throw new Error("Address not found");
  }
  const result = data[0];
  return {
    lat: parseFloat(result.lat),
    lng: parseFloat(result.lon),
    formattedAddress: result.display_name,
    zip: result.address?.postcode,
  };
}

// USDA Plant Hardiness Zone API (phzmapi.org) — free, no key, keyed by US ZIP code
export async function fetchHardinessZone(zip?: string, lat?: number, lng?: number): Promise<string> {
  // Try ZIP-based lookup first (most accurate)
  if (zip) {
    try {
      const res = await fetch(`https://phzmapi.org/${zip}.json`, {
        headers: { "User-Agent": "GardenCompanion/1.0" },
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.zone) return `USDA Zone ${data.zone}`;
      }
    } catch {
      // fall through to lat/lng fallback
    }
  }

  // Fall back to latitude-based approximation
  if (lat !== undefined) return deriveClimateZoneFallback(lat);
  return "Unknown zone";
}

// Fallback: rough latitude-based approximation
function deriveClimateZoneFallback(lat: number): string {
  if (lat > 55) return "Zone 2-3";
  if (lat > 49) return "Zone 3-4";
  if (lat > 47) return "Zone 4";
  if (lat > 44) return "Zone 5";
  if (lat > 41) return "Zone 6";
  if (lat > 38) return "Zone 7";
  if (lat > 35) return "Zone 7-8";
  if (lat > 32) return "Zone 8";
  if (lat > 29) return "Zone 9";
  if (lat > 26) return "Zone 10";
  return "Zone 11+";
}
