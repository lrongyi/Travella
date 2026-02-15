import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { getTrips } from "../lib/api";
import type { Trip } from "../lib/api";
import NewTripButton from "../components/utils/NewTripButton";
import Card from "../components/utils/Card";

export default function TripsPage() {
  const { user, loading: authLoading } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [sharedTrips, setSharedTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchTrips = async () => {
      try {
        const data = await getTrips();
        setTrips(data.trips);
        setSharedTrips(data.sharedTrips);
      } catch (error) {
        console.error("Error fetching trips:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrips();
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-700 text-xl">
        Please Sign In
      </div>
    );
  }

  return (
    <div className="space-y-6 container mx-auto px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, {user.name}
        </h1>
        <NewTripButton />
      </div>

      <div>
        {trips.length === 0 ? (
          <Card>
            <div className="space-y-4">
              <h2 className="text-black text-center">No trips planned.</h2>
              <div className="flex justify-center">
                <NewTripButton />
              </div>
            </div>
          </Card>
        ) : (
          <div>
            <h2 className="text-xl font-semibold mb-4">Your Trips</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {trips.map((trip) => (
                <Link key={trip.id} to={`/trips/${trip.id}`}>
                  <Card className="hover:shadow-md transition-shadow duration-200 relative">
                    <h1 className="line-clamp-1 font-semibold text-lg">
                      {trip.title}
                    </h1>
                    <p className="text-sm line-clamp-2 mb-2">
                      {trip.description}
                    </p>
                    <div className="text-sm mb-2">
                      {new Date(trip.startDate).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}{" "}
                      -{" "}
                      {new Date(trip.endDate).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <div>
        {sharedTrips.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Shared with You</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sharedTrips.map((trip) => (
                <Link key={trip.id} to={`/trips/${trip.id}`}>
                  <Card className="hover:shadow-md transition-shadow duration-200">
                    <h1 className="line-clamp-1 font-semibold text-lg">
                      {trip.title}
                    </h1>
                    <p className="text-sm line-clamp-2 mb-2">
                      {trip.description}
                    </p>
                    <div className="text-sm mb-2">
                      {new Date(trip.startDate).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}{" "}
                      -{" "}
                      {new Date(trip.endDate).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
