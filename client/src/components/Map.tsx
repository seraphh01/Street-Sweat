import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { Workout } from "@shared/schema";
import { Link } from "wouter";
import { Button } from "./ui/button";

// Fix for default Leaflet marker icons not loading in React
const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface MapProps {
  workouts: Workout[];
}

export function MapComponent({ workouts }: MapProps) {
  // Default to a central location (e.g., NYC) if no geolocation
  const [center, setCenter] = useState<[number, number]>([40.7128, -74.0060]);
  const [hasLocation, setHasLocation] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCenter([position.coords.latitude, position.coords.longitude]);
          setHasLocation(true);
        },
        () => {
          console.log("Could not get location, using default");
        }
      );
    }
  }, []);

  return (
    <div className="w-full h-full rounded-xl overflow-hidden border border-border shadow-inner">
      <MapContainer 
        center={center} 
        zoom={13} 
        style={{ height: "100%", width: "100%" }}
        key={hasLocation ? "located" : "default"} // Re-render when location found
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {workouts.map((workout) => (
          workout.latitude && workout.longitude ? (
            <Marker 
              key={workout.id} 
              position={[workout.latitude, workout.longitude]}
              icon={icon}
            >
              <Popup className="custom-popup">
                <div className="p-1 min-w-[150px]">
                  <h3 className="font-bold text-sm mb-1">{workout.title}</h3>
                  <p className="text-xs text-gray-600 mb-2">{workout.locationName}</p>
                  <Link href={`/workouts/${workout.id}`}>
                    <Button size="sm" className="w-full h-7 text-xs">View Details</Button>
                  </Link>
                </div>
              </Popup>
            </Marker>
          ) : null
        ))}
      </MapContainer>
    </div>
  );
}
