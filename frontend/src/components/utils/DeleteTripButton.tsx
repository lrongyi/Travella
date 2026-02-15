import { Trash } from "lucide-react";
import { deleteTrip } from "../../lib/api";
import type { TripWithDetails } from "../../lib/api";
import { useNavigate } from "react-router-dom";

interface DeleteTripButtonProps {
  trip: TripWithDetails;
}

export default function DeleteTripButton({ trip }: DeleteTripButtonProps) {
  const navigate = useNavigate();

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this trip? \nAll contributors will no longer be able to see this trip."
    );
    if (confirmed) {
      try {
        await deleteTrip(trip.id);
      } catch (error) {
        console.error("Failed to delete trip:", error);
      } finally {
        navigate("/trips");
      }
    }
  };

  return (
    <button
      className="flex gap-2 border-2 border-red-400 px-4 py-2 rounded-xl shadow cursor-pointer bg-white"
      onClick={handleDelete}
    >
      <Trash className="text-red-400" />
      <p className="text-red-400">Delete Trip</p>
    </button>
  );
}
