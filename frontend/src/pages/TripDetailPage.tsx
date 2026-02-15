import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { getTrip } from "../lib/api";
import type { TripWithDetails } from "../lib/api";
import TripDetailClient from "../components/tripdetails/TripDetail";

export default function TripDetailPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const [trip, setTrip] = useState<TripWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrip = useCallback(async () => {
    if (!tripId) return;
    try {
      setLoading(true);
      const data = await getTrip(tripId);
      setTrip(data);
    } catch (err) {
      console.error("Error fetching trip:", err);
      setError("Trip not found");
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    fetchTrip();
  }, [fetchTrip]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-700 text-xl">
        {error || "Trip not found"}
      </div>
    );
  }

  return <TripDetailClient trip={trip} onUpdated={fetchTrip} />;
}
