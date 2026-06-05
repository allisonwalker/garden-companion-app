import { NextRequest, NextResponse } from "next/server";
import { geocodeAddress, fetchHardinessZone } from "@/lib/maps";

export async function POST(req: NextRequest) {
  try {
    const { address } = await req.json();
    if (!address) {
      return NextResponse.json({ error: "address required" }, { status: 400 });
    }

    const result = await geocodeAddress(address);
    const climateZone = await fetchHardinessZone(result.zip, result.lat, result.lng);

    return NextResponse.json({ ...result, climateZone });
  } catch (err) {
    console.error("Geocode error:", err);
    return NextResponse.json({ error: "Geocoding failed" }, { status: 500 });
  }
}
