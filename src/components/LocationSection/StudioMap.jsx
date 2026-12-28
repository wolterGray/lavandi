import { useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import { ArrowUpRight, MapPin } from "lucide-react";
import L from "leaflet";
import { useInView } from "react-intersection-observer";
import "leaflet/dist/leaflet.css";
import "./StudioMap.css";

const studioIcon = L.divIcon({
  className: "nuarr-studio-marker",
  html: '<span aria-hidden="true"></span>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function MapResize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

export default function StudioMap({ lat, lng, address, city, mapsLink, directionsLink, openLabel, directionsLabel, mapTitle }) {
  const [ref, inView] = useInView({ triggerOnce: true, rootMargin: "0px" });
  const [status, setStatus] = useState("loading");
  const valid = lat != null && lng != null && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))
    && Math.abs(Number(lat)) <= 90 && Math.abs(Number(lng)) <= 180;
  const position = [Number(lat), Number(lng)];
  const coarsePointer = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
  const handlers = useMemo(() => ({
    load: () => setStatus((current) => current === "failed" ? current : "ready"),
    tileerror: () => setStatus("failed"),
  }), []);

  useEffect(() => {
    if (!inView || !valid || status !== "loading") return;
    const timeout = window.setTimeout(() => setStatus("failed"), 8000);
    return () => window.clearTimeout(timeout);
  }, [inView, valid, status]);

  return (
    <div ref={ref} className="nuarr-studio-map relative h-[280px] w-full overflow-hidden border border-gold/20 sm:h-[310px] lg:h-[350px]" aria-label={mapTitle}>
      {inView && valid && status !== "failed" && (
        <MapContainer
          center={position}
          zoom={16}
          minZoom={12}
          maxZoom={19}
          scrollWheelZoom={false}
          dragging={!coarsePointer}
          doubleClickZoom={!coarsePointer}
          zoomControl
          attributionControl
          touchZoom={false}
          tapHold={false}
          boxZoom={false}
          keyboard={!coarsePointer}
          className="h-full w-full"
        >
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
            eventHandlers={handlers}
          />
          <Marker position={position} icon={studioIcon} title="NUARR Massage Studio" alt="NUARR Massage Studio">
            <Tooltip permanent direction="top" offset={[0, -13]} opacity={1} className="nuarr-map-label">
              NUARR Massage Studio
            </Tooltip>
          </Marker>
          <MapResize />
        </MapContainer>
      )}

      {status === "ready" && (
        <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="absolute bottom-7 left-2 z-[500] inline-flex min-h-11 items-center gap-1.5 border border-gold/35 bg-surface/95 px-3 text-xs font-medium text-gold hover:text-milk">
          {openLabel}<ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="h-3.5 w-3.5" />
        </a>
      )}
      {status !== "ready" && (
        <div className="absolute inset-0 z-[500] flex flex-col items-center justify-center gap-2 bg-surface px-6 text-center">
          <MapPin aria-hidden="true" strokeWidth={1.3} className="mb-2 h-8 w-8 text-gold" />
          <p className="font-display text-2xl text-milk">NUARR Massage Studio</p>
          <p className="text-sm leading-relaxed text-stone">{address}<br />{city}</p>
          <a href={directionsLink} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 border-b border-gold/40 text-sm font-medium text-gold hover:text-milk">
            {directionsLabel}<ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4" />
          </a>
        </div>
      )}
    </div>
  );
}
