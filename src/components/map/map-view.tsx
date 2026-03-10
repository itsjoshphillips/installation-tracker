"use client";

import { useCallback, useMemo, useState } from "react";
import Map, {
  Marker,
  Popup,
  NavigationControl,
  GeolocateControl,
} from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Project } from "@/types/database";
import Link from "next/link";

interface MapViewProps {
  projects: Project[];
  onMapClick?: (lat: number, lng: number) => void;
  interactive?: boolean;
  selectedPosition?: { lat: number; lng: number } | null;
}

const EAST_AFRICA_CENTER = { latitude: -1.5, longitude: 36.8 };
const INITIAL_ZOOM = 5;

const STATUS_COLORS: Record<string, string> = {
  active: "#22c55e",
  inactive: "#eab308",
  decommissioned: "#ef4444",
};

export function MapView({
  projects,
  onMapClick,
  interactive = false,
  selectedPosition,
}: MapViewProps) {
  const [popupProject, setPopupProject] = useState<Project | null>(null);
  const [viewState, setViewState] = useState({
    ...EAST_AFRICA_CENTER,
    zoom: INITIAL_ZOOM,
  });

  const handleMapClick = useCallback(
    (event: { lngLat: { lat: number; lng: number } }) => {
      if (onMapClick) {
        onMapClick(event.lngLat.lat, event.lngLat.lng);
      }
    },
    [onMapClick]
  );

  const markers = useMemo(
    () =>
      projects.map((project) => (
        <Marker
          key={project.id}
          latitude={project.lat}
          longitude={project.lng}
          anchor="bottom"
          onClick={(e) => {
            e.originalEvent.stopPropagation();
            setPopupProject(project);
          }}
        >
          <MapPin
            className="cursor-pointer"
            size={28}
            fill={STATUS_COLORS[project.status] ?? "#6b7280"}
            color="#ffffff"
            strokeWidth={1.5}
          />
        </Marker>
      )),
    [projects]
  );

  return (
    <Map
      {...viewState}
      onMove={(evt) => setViewState(evt.viewState)}
      onClick={interactive ? handleMapClick : undefined}
      mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
      mapStyle="mapbox://styles/mapbox/satellite-streets-v12"
      style={{ width: "100%", height: "100%" }}
      cursor={interactive ? "crosshair" : "grab"}
    >
      <NavigationControl position="top-right" />
      <GeolocateControl position="top-right" />

      {markers}

      {selectedPosition && (
        <Marker
          latitude={selectedPosition.lat}
          longitude={selectedPosition.lng}
          anchor="bottom"
        >
          <MapPin size={36} fill="#3b82f6" color="#ffffff" strokeWidth={2} />
        </Marker>
      )}

      {popupProject && (
        <Popup
          latitude={popupProject.lat}
          longitude={popupProject.lng}
          anchor="top"
          onClose={() => setPopupProject(null)}
          closeOnClick={false}
        >
          <div className="p-1 min-w-[180px]">
            <h3 className="font-semibold text-sm">{popupProject.name}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {popupProject.community_name}, {popupProject.country}
            </p>
            <div className="flex items-center gap-2 mt-1.5">
              <Badge
                variant={
                  popupProject.status === "active" ? "default" : "secondary"
                }
                className="text-xs"
              >
                {popupProject.status}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {popupProject.product_type}
              </span>
            </div>
            <Link
              href={`/projects/${popupProject.id}`}
              className="text-xs text-primary underline mt-1.5 inline-block"
            >
              View details
            </Link>
          </div>
        </Popup>
      )}
    </Map>
  );
}
