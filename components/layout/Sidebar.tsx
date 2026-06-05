"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Leaf,
  MapPin,
  Sprout,
  CalendarDays,
  Snowflake,
  BarChart3,
  Home,
  Menu,
  X,
  LayoutDashboard,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/garden", label: "Dashboard", icon: Home },
  { href: "/garden/profile", label: "Garden Profile", icon: MapPin },
  { href: "/garden/beds", label: "Garden Beds", icon: LayoutDashboard },
  { href: "/garden/seeds", label: "Seed Inventory", icon: Sprout },
  { href: "/garden/weekend", label: "This Weekend", icon: CalendarDays },
  { href: "/garden/seasonal", label: "Planting Calendar", icon: Leaf },
  { href: "/garden/harvest", label: "Harvest Tracker", icon: BarChart3 },
  { href: "/garden/winter", label: "Overwintering", icon: Snowflake },
];

// Converts lat/lng to OSM tile x/y at a given zoom level
function latLngToTile(lat: number, lng: number, zoom: number) {
  const x = Math.floor(((lng + 180) / 360) * Math.pow(2, zoom));
  const y = Math.floor(
    ((1 - Math.log(Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180)) / Math.PI) / 2) *
      Math.pow(2, zoom)
  );
  return { x, y };
}

function OsmThumbnail({ lat, lng }: { lat: number; lng: number }) {
  const zoom = 16;
  const { x, y } = latLngToTile(lat, lng, zoom);
  const src = `https://tile.openstreetmap.org/${zoom}/${x}/${y}.png`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="Map of your garden location"
      className="w-full h-24 object-cover block"
      crossOrigin="anonymous"
    />
  );
}

interface SidebarProps {
  profile?: { lat?: number | null; lng?: number | null; address?: string } | null;
}

export function Sidebar({ profile }: SidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close drawer on navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Mobile top bar */}
      <div
        className="lg:hidden fixed top-0 inset-x-0 h-14 flex items-center px-4 z-30"
        style={{ backgroundColor: "oklch(0.38 0.11 252)" }}
      >
        <button
          onClick={() => setMobileOpen(true)}
          className="w-9 h-9 flex items-center justify-center rounded-md transition-colors duration-150 motion-reduce:transition-none hover:bg-[oklch(0.30_0.11_252)]"
          aria-label="Open navigation"
          style={{ color: "oklch(0.75 0.04 252)" }}
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="ml-3 flex items-center gap-2">
          <Leaf className="w-3.5 h-3.5" style={{ color: "oklch(0.60 0.13 68)" }} />
          <span className="font-lora font-semibold text-white text-base leading-none">
            Green Thumb
          </span>
        </div>
      </div>

      {/* Scrim backdrop */}
      <div
        onClick={() => setMobileOpen(false)}
        className={cn(
          "lg:hidden fixed inset-0 z-40 backdrop-blur-sm",
          "transition-opacity duration-200 ease-out motion-reduce:transition-none",
          mobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        )}
        style={{ backgroundColor: "oklch(0.17 0.016 252 / 0.55)" }}
        aria-hidden="true"
      />

      {/* Sidebar panel */}
      <aside
        className={cn(
          "fixed left-0 top-0 h-screen w-64 flex flex-col z-50",
          "transition-transform duration-200 ease-out motion-reduce:transition-none",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
        style={{ backgroundColor: "oklch(0.38 0.11 252)" }}
        aria-label="Main navigation"
      >
        {/* Logo */}
        <div className="px-5 pt-5 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "oklch(0.26 0.10 252)" }}
            >
              <svg viewBox="0 0 24 28" fill="none" className="w-4 h-5" aria-hidden="true">
                  <path d="M8 2 C10 0 14 0 16 2 C14 2 10 2 8 2Z" fill="oklch(0.52 0.12 148)" />
                  <path d="M12 1 L12 4" stroke="oklch(0.52 0.12 148)" strokeWidth="1" strokeLinecap="round" />
                  <circle cx="12" cy="16" r="10" fill="oklch(0.60 0.13 68)" />
                  <ellipse cx="8" cy="11" rx="2.5" ry="1.5" fill="oklch(1 0 0 / 0.35)" />
                  <path d="M12 6 C14 9 14 15 12 22" stroke="oklch(0.75 0.08 68)" strokeWidth="0.7" strokeLinecap="round" />
                  <path d="M8 7 C6 10 6 16 8 22" stroke="oklch(0.75 0.08 68)" strokeWidth="0.7" strokeLinecap="round" />
                </svg>
            </div>
            <div>
              <div className="font-lora font-semibold text-white text-[1.0625rem] leading-tight">
                Green Thumb
              </div>
            </div>
          </div>

          {/* Close button — mobile only */}
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden w-8 h-8 flex items-center justify-center rounded transition-colors duration-150 motion-reduce:transition-none hover:bg-[oklch(0.30_0.11_252)]"
            style={{ color: "oklch(0.75 0.04 252)" }}
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Separator */}
        <div
          className="mx-5 mb-3"
          style={{ height: "1px", backgroundColor: "oklch(0.30 0.10 252)" }}
        />

        {/* OSM map thumbnail */}
        {profile?.lat && profile?.lng && (
          <div
            className="mx-4 mb-4 rounded-md overflow-hidden"
            style={{ border: "1px solid oklch(0.30 0.10 252)" }}
          >
            {/* Static OSM tile — free, no key needed.
                Zoom 16 tile coords derived from lat/lng. */}
            <OsmThumbnail lat={profile.lat} lng={profile.lng} />
            <div
              className="px-3 py-2 flex items-center gap-1.5"
              style={{ backgroundColor: "oklch(0.30 0.10 252)" }}
            >
              <MapPin
                className="w-3 h-3 flex-shrink-0"
                style={{ color: "oklch(0.75 0.04 252)" }}
              />
              <span
                className="font-mono text-[0.625rem] truncate"
                style={{ color: "oklch(0.75 0.04 252)" }}
              >
                {profile.address}
              </span>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav
          className="flex-1 px-3 overflow-y-auto space-y-0.5"
          aria-label="Site sections"
        >
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "group relative flex items-center gap-3 px-3 py-2.5 rounded-md",
                  "transition-colors duration-150 motion-reduce:transition-none",
                  active
                    ? "bg-[oklch(0.26_0.10_252)]"
                    : "hover:bg-[oklch(0.30_0.11_252)]"
                )}
              >
                {active && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full"
                    style={{ backgroundColor: "oklch(0.60 0.13 68)" }}
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={cn(
                    "w-4 h-4 flex-shrink-0",
                    "transition-colors duration-150 motion-reduce:transition-none",
                    active
                      ? "text-[oklch(0.60_0.13_68)]"
                      : "text-[oklch(0.62_0.05_252)] group-hover:text-white"
                  )}
                />
                <span
                  className={cn(
                    "font-mono text-[0.6875rem] tracking-[0.07em] uppercase",
                    "transition-colors duration-150 motion-reduce:transition-none",
                    active
                      ? "text-white font-medium"
                      : "text-[oklch(0.62_0.05_252)] group-hover:text-white"
                  )}
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div
          className="px-5 py-3.5"
          style={{ borderTop: "1px solid oklch(0.30 0.10 252)" }}
        >
          <span
            className="font-mono text-[0.625rem] tracking-[0.05em]"
            style={{ color: "oklch(0.42 0.04 252)" }}
          >
            Green Thumb
          </span>
        </div>
      </aside>
    </>
  );
}
