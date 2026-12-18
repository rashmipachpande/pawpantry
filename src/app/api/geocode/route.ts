import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/guards";

const q = z.object({ lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180) });

/** E6: turns browser coordinates into city and pincode. Logged-in users only; coordinates are not stored. */
export async function GET(req: Request) {
  if (!(await getCurrentUser())) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const url = new URL(req.url);
  const p = q.safeParse({ lat: url.searchParams.get("lat"), lng: url.searchParams.get("lng") });
  if (!p.success) return NextResponse.json({ error: "Invalid location" }, { status: 400 });
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 8000);
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&lat=${p.data.lat}&lon=${p.data.lng}`, {
      signal: ac.signal,
      headers: { "User-Agent": "PawPantry-demo-store/1.0", "Accept-Language": "en" },
    });
    if (!r.ok) return NextResponse.json({ error: "Location lookup failed" }, { status: 502 });
    const a = (await r.json())?.address ?? {};
    const city: string = a.city || a.town || a.village || a.suburb || a.state_district || "";
    const pincode = typeof a.postcode === "string" ? a.postcode.replace(/\s/g, "") : "";
    if (!city && !/^\d{6}$/.test(pincode)) return NextResponse.json({ error: "Could not find a city or pincode for this location" }, { status: 404 });
    return NextResponse.json({ city, pincode: /^\d{6}$/.test(pincode) ? pincode : "" });
  } catch {
    return NextResponse.json({ error: "Location lookup failed" }, { status: 502 });
  } finally {
    clearTimeout(timer);
  }
}
