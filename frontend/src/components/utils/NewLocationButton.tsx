import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import type { Trip } from "../../lib/api";

interface NewLocationButtonProps {
  trip: Trip;
}

export default function NewLocationButton({ trip }: NewLocationButtonProps) {
  return (
    <Link to={`/trips/${trip.id}/itinerary/new`}>
      <button className="flex gap-2 border-2 border-gray-500 px-4 py-2 rounded-xl shadow cursor-pointer bg-white">
        <Plus />
        Add Location
      </button>
    </Link>
  );
}
