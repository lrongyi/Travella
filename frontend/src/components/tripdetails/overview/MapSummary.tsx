import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";
import type { Location } from "../../../lib/api";

interface MapSummaryProps {
  itineraries: Location[];
}

export default function MapSummary({ itineraries }: MapSummaryProps) {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
  });

  if (!isLoaded) return <div>Loading Map...</div>;
  if (loadError) return <div>Error Loading Map</div>;

  const center =
    itineraries.length > 0
      ? { lat: itineraries[0].lat, lng: itineraries[0].lng }
      : { lat: 0, lng: 0 };

  return (
    <GoogleMap
      mapContainerStyle={{ width: "100%", height: "100%" }}
      zoom={12}
      center={center}
      options={{ streetViewControl: false }}
    >
      {itineraries.map((location, key) => (
        <Marker
          key={key}
          position={{ lat: location.lat, lng: location.lng }}
          title={location.locationTitle}
        />
      ))}
    </GoogleMap>
  );
}
