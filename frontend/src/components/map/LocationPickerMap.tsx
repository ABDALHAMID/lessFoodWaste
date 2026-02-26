"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Leaflet's default icon issue with Next.js/Webpack
const icon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

interface MapProps {
    initialLat: number;
    initialLng: number;
    onLocationSelect: (lat: number, lng: number) => void;
}

function LocationMarker({ position, setPosition, onLocationSelect }: any) {
    useMapEvents({
        click(e) {
            setPosition(e.latlng);
            onLocationSelect(e.latlng.lat, e.latlng.lng);
        },
    });

    return position === null ? null : (
        <Marker position={position} icon={icon} />
    );
}

// Map Updater Component to center map when props change from form
function MapUpdater({ center }: { center: [number, number] }) {
    const map = useMap();
    useEffect(() => {
        map.setView(center, map.getZoom());
    }, [center, map]);
    return null;
}

export default function LocationPickerMap({ initialLat, initialLng, onLocationSelect }: MapProps) {
    const [position, setPosition] = useState<L.LatLng | null>(L.latLng(initialLat, initialLng));

    // When the external props change significantly, update marker state
    useEffect(() => {
        setPosition(L.latLng(initialLat, initialLng));
    }, [initialLat, initialLng]);

    // This check is required because Next.js will crash if Leaflet is rendered on the server
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) return <div className="h-[300px] w-full bg-muted/20 animate-pulse rounded-lg flex items-center justify-center text-sm text-muted-foreground">Loading Map...</div>;

    return (
        <div className="h-[300px] w-full rounded-lg overflow-hidden border border-border shadow-sm z-0 relative">
            <MapContainer center={[initialLat, initialLng]} zoom={13} scrollWheelZoom={false} className="h-full w-full">
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker position={position} setPosition={setPosition} onLocationSelect={onLocationSelect} />
                <MapUpdater center={[initialLat, initialLng]} />
            </MapContainer>
        </div>
    );
}
