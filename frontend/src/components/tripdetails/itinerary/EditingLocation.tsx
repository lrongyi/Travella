import { X } from "lucide-react";
import { useState } from "react";
import { DayPicker } from "react-day-picker";
import TimePicker from "react-time-picker";
import "react-time-picker/dist/TimePicker.css";
import { editLocation as editLocationApi } from "../../../lib/api";
import type { Location, TripWithDetails } from "../../../lib/api";

interface EditingLocationProps {
  location: Location;
  trip: TripWithDetails;
  onClose: () => void;
  onSave: (updatedLocation: Location) => void;
}

export default function EditingLocation({
  location,
  trip,
  onClose,
  onSave,
}: EditingLocationProps) {
  const [address, setAddress] = useState(location.locationTitle);
  const [dateSelected, setDateSelected] = useState<Date>(
    new Date(location.arrivalTime)
  );
  const [timeSelected, setTimeSelected] = useState<string | null>(
    new Date(location.arrivalTime).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
  );
  const [iconSelected, setIconSelected] = useState<string>(location.icon);
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!dateSelected || !timeSelected) {
      alert("Please select a date and time.");
      return;
    }

    setIsPending(true);
    try {
      const arrivalTime = new Date(
        dateSelected.toDateString() + " " + timeSelected
      ).toISOString();

      const updated = await editLocationApi(location.id, {
        address,
        icon: iconSelected,
        arrivalTime,
      });
      onSave(updated);
    } catch (error) {
      console.error("Error editing location:", error);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-30 bg-black/75 flex items-center justify-center overflow-visible w-full mx-auto">
      <div className="bg-white p-8 rounded-lg shadow-lg flex flex-col relative">
        <button
          type="button"
          onClick={onClose}
          className="text-gray-400 hover:text-gray-700 hover:cursor-pointer text-xl absolute top-4 right-4"
          aria-label="Close"
        >
          <X />
        </button>
        <h1 className="text-3xl font-bold text-center mb-6">
          Editing Location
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

            <div className="shadow rounded-xl border-0 p-2 relative overflow-visible z-50">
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
            {isPending ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
