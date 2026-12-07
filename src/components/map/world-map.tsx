"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Map as MapLibreMap, NavigationControl, config as maplibreConfig } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

// Turbopack doesn't resolve maplibre-gl's internal `new Worker(new URL(...))` call to a
// servable path, so its tile/GeoJSON worker 404s by default — point it at the copy in
// public/ (see scripts note below) instead of relying on that auto-resolved URL.
maplibreConfig.WORKER_URL = "/maplibre-gl-worker.mjs";

export type CountryNewsEntry = { code: string; count: number; hasBreaking: boolean };

type WorldMapProps = {
  countriesWithNews: CountryNewsEntry[];
  /** "compact" = small non-interactive dashboard preview that links to /explorer.
   *  "full" = the interactive World Explorer map (pan/zoom, hover, click-through). */
  variant?: "compact" | "full";
  className?: string;
};

// Centered on India rather than the default Atlantic-centered Mercator view, per
// product requirement — this app's world map should open looking at South/Southeast
// Asia, not mid-Atlantic.
const INDIA_CENTER: [number, number] = [82, 22];

export function WorldMap({ countriesWithNews, variant = "compact", className }: WorldMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const router = useRouter();
  const [hover, setHover] = useState<{ name: string; count: number; x: number; y: number } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const styles = getComputedStyle(document.documentElement);
    const read = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;
    const highlightColor = read("--navy", "#d6256e");
    const breakingColor = read("--accent", "#a855f7");
    const oceanColor = read("--background", "#fef6fb");
    const baseColor = read("--border", "#e8d7e8");

    const map = new MapLibreMap({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {},
        layers: [{ id: "ocean", type: "background", paint: { "background-color": oceanColor } }],
      },
      center: INDIA_CENTER,
      zoom: variant === "compact" ? 0.35 : 1.4,
      minZoom: 0.2,
      maxZoom: 6,
      attributionControl: false,
      interactive: variant === "full",
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
    });
    mapRef.current = map;

    map.on("load", () => {
      map.addSource("countries", { type: "geojson", data: "/data/countries.geojson" });

      const breakingCodes = countriesWithNews.filter((c) => c.hasBreaking).map((c) => c.code);
      // A "match" expression requires every label to be unique across all branches,
      // so the plain-news branch must exclude anything already claimed by breaking.
      const newsCodes = countriesWithNews.filter((c) => !c.hasBreaking).map((c) => c.code);
      const countByCode = new Map(countriesWithNews.map((c) => [c.code, c.count]));

      map.addLayer({
        id: "countries-fill",
        type: "fill",
        source: "countries",
        paint: {
          "fill-color": [
            "match",
            ["get", "iso_a2"],
            breakingCodes.length ? breakingCodes : ["__none__"],
            breakingColor,
            newsCodes.length ? newsCodes : ["__none__"],
            highlightColor,
            baseColor,
          ],
          "fill-opacity": variant === "compact" ? 0.9 : 0.85,
        },
      });

      map.addLayer({
        id: "countries-line",
        type: "line",
        source: "countries",
        paint: { "line-color": oceanColor, "line-width": variant === "compact" ? 0.3 : 0.6 },
      });

      setReady(true);

      if (variant === "full") {
        map.addControl(new NavigationControl({ showCompass: false }), "top-right");

        map.on("mousemove", "countries-fill", (e) => {
          map.getCanvas().style.cursor = "pointer";
          const f = e.features?.[0];
          if (!f) return;
          const code = f.properties?.iso_a2 as string | undefined;
          setHover({
            name: f.properties?.name ?? "Unknown",
            count: code ? (countByCode.get(code) ?? 0) : 0,
            x: e.point.x,
            y: e.point.y,
          });
        });
        map.on("mouseleave", "countries-fill", () => {
          map.getCanvas().style.cursor = "";
          setHover(null);
        });
        map.on("click", "countries-fill", (e) => {
          const code = e.features?.[0]?.properties?.iso_a2 as string | undefined;
          if (code && code !== "-99") router.push(`/country/${code}`);
        });
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- map is created once per mount from the server-provided snapshot
  }, []);

  if (variant === "compact") {
    return (
      <div
        className={`relative h-56 w-full overflow-hidden rounded-xl border border-border sm:h-64 ${className ?? ""}`}
      >
        <div ref={containerRef} className="h-full w-full" aria-hidden />
        <a
          href="/explorer"
          className="absolute inset-0 flex items-end justify-end p-3"
          aria-label="Open World Explorer"
        >
          <span className="rounded-full bg-navy px-3 py-1.5 text-xs font-semibold text-white shadow">
            Open World Explorer →
          </span>
        </a>
        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-muted">
            Loading map…
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative h-[32rem] w-full overflow-hidden rounded-xl border border-border sm:h-[38rem] ${className ?? ""}`}>
      <div ref={containerRef} className="h-full w-full" />
      {hover && (
        <div
          className="pointer-events-none absolute z-10 rounded-lg bg-navy px-3 py-1.5 text-xs font-medium text-white shadow-lg"
          style={{ left: hover.x + 12, top: hover.y + 12 }}
        >
          <p className="font-semibold">{hover.name}</p>
          <p className="text-white/80">
            {hover.count > 0 ? `${hover.count} current ${hover.count === 1 ? "story" : "stories"}` : "No current news"}
          </p>
        </div>
      )}
      <div className="absolute bottom-2 left-2 rounded bg-surface/90 px-2 py-1 text-[10px] text-muted">
        Boundaries: Natural Earth (public domain)
      </div>
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-surface text-sm text-muted">
          Loading map…
        </div>
      )}
    </div>
  );
}
