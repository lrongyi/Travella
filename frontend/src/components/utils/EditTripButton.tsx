import { Pencil } from "lucide-react";
import { useState } from "react";
import EditTrip from "../tripdetails/EditTrip";
import type { TripWithDetails } from "../../lib/api";

interface EditTripButtonProps {
  trip: TripWithDetails;
  onUpdated: () => void;
}

export default function EditTripButton({ trip, onUpdated }: EditTripButtonProps) {
  const [isPopUp, setIsPopUp] = useState(false);

  return (
    <>
      <button
        className="flex gap-2 border-2 border-gray-700 rounded-xl shadow cursor-pointer lg:px-4 lg:py-2 px-2 py-2 items-center bg-white"
        onClick={() => setIsPopUp(!isPopUp)}
      >
        <Pencil />
        Edit Trip
      </button>

      {isPopUp && (
        <EditTrip
          trip={trip}
          onClose={() => setIsPopUp(false)}
          onUpdated={onUpdated}
        />
      )}
    </>
  );
}
