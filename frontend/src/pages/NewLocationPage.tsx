import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DayPicker } from "react-day-picker";
import TimePicker from "react-time-picker";
import "react-time-picker/dist/TimePicker.css";
import { addLocation, getTrip } from "../lib/api";
import type { Trip } from "../lib/api";

export default function NewLocationPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const navigate = useNavigate();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);

  const [isPending, setIsPending] = useState(false);
  const [address, setAddress] = useState("");
  const [dateSelected, setDateSelected] = useState<Date | undefined>();
  const [timeSelected, setTimeSelected] = useState<string | null>("00:00");
  const [iconSelected, setIconSelected] = useState<string>("📍");

  useEffect(() => {
    if (!tripId) return;
    const fetchTrip = async () => {
      try {
        const data = await getTrip(tripId);
        setTrip(data);
      } catch {
        console.error("Trip not found");
      } finally {
        setLoading(false);
      }
    };
    fetchTrip();
  }, [tripId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-700 text-xl">
        Trip not found
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!dateSelected) {
      alert("Please select a date.");
      return;
    }

    if (!timeSelected) {
      alert("Please select a time.");
      return;
    }

    setIsPending(true);
    try {
      const arrivalTime = new Date(
        dateSelected.toDateString() + " " + timeSelected
      ).toISOString();

      await addLocation({
        address,
        icon: iconSelected,
        arrivalTime,
        tripId: trip.id,
      });
      navigate(`/trips/${trip.id}`);
    } catch (error) {
      console.error("Error adding location:", error);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white p-8 shadow-lg rounded-lg">
          <h1 className="text-3xl font-bold text-center mb-6">
            Add New Location
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-6 flex flex-col items-center">
              <div className="w-full">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address Name
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="text-black w-full border border-black px-3 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                  required
                />
                <div className="w-full mt-2">
                  <div className="grid grid-cols-5 gap-2">
                    {["📍", "🏨", "🍽️", "🚌", "🏞️"].map((icon) => (
                      <button
                        type="button"
                        key={icon}
                        className={`text-2xl p-2 rounded-lg border ${
                          iconSelected === icon
                            ? "border-gray-700 bg-blue-100"
                            : "border-gray-300"
                        }`}
                        onClick={() => setIconSelected(icon)}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl shadow w-fit">
                <DayPicker
                  mode="single"
                  selected={dateSelected}
                  onSelect={setDateSelected}
                  classNames={{
                    selected: "bg-blue-500 font-bold rounded-full text-white",
                    today: "",
                    disabled: "opacity-0",
                  }}
                  showOutsideDays
                  fixedWeeks
                  startMonth={new Date(trip.startDate)}
                  endMonth={new Date(trip.endDate)}
                  required
                  disabled={{
                    before: new Date(trip.startDate),
                    after: new Date(trip.endDate),
                  }}
                />
              </div>

              <div className="shadow rounded-xl border-0 p-2">
                <TimePicker
                  className="custom-time-picker"
                  onChange={setTimeSelected}
                  value={timeSelected}
                  disableClock
                  clearIcon={null}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="bg-gray-700 p-2 rounded-lg w-full text-sm text-white hover:cursor-pointer hover:bg-gray-500"
              disabled={isPending}
            >
              {isPending ? "Adding..." : "Add Location"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
