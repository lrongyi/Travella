import { X } from "lucide-react";
import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { DayPicker } from "react-day-picker";
import { editTrip as editTripApi } from "../../lib/api";
import type { TripWithDetails } from "../../lib/api";

interface EditTripProps {
  trip: TripWithDetails;
  onClose: () => void;
  onUpdated: () => void;
}

export default function EditTrip({ trip, onClose, onUpdated }: EditTripProps) {
  const [isPending, setIsPending] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(trip.imageUrl);
  const [title, setTitle] = useState(trip.title);
  const [description, setDescription] = useState(trip.description);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(trip.startDate),
    to: new Date(trip.endDate),
  });
  const [contributors, setContributors] = useState<string[]>(
    trip.contributors.map((c) => c.email)
  );
  const [contributorInput, setContributorInput] = useState("");

  const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!dateRange?.from || !dateRange?.to) {
      alert("Please select a date range.");
      return;
    }

    const from = new Date(dateRange.from.toDateString());
    const to = new Date(dateRange.to.toDateString());

    const invalidLocation = trip.locations.find((location) => {
      const arrivalDate = new Date(
        new Date(location.arrivalTime).toDateString()
      );
      return arrivalDate < from || arrivalDate > to;
    });

    if (invalidLocation) {
      alert(
        "One or more locations have arrival dates outside the selected date range.\nPlease delete them before editing the dates of your trip."
      );
      return;
    }

    setIsPending(true);
    try {
      await editTripApi(trip.id, {
        title,
        description,
        imageUrl: imageUrl || undefined,
        startDate: from.toISOString().split("T")[0],
        endDate: to.toISOString().split("T")[0],
        contributors: contributors.join(","),
      });
      onUpdated();
      onClose();
    } catch (error) {
      console.error("Error editing trip:", error);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-30 bg-black/75 h-full mx-auto flex flex-col items-center justify-center">
      <div className="w-8/10 p-8 rounded-2xl shadow bg-white max-h-[90vh] overflow-y-auto">
        <div className="relative">
          <h1 className="text-center font-bold text-black text-3xl mb-6">
            Edit Trip
          </h1>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 hover:cursor-pointer text-xl absolute top-0 right-0"
            aria-label="Close"
          >
            <X />
          </button>
        </div>

        <form className="space-y-6 w-full" onSubmit={handleSubmit}>
          <div className="flex flex-col lg:flex-row gap-8 justify-center items-center lg:items-stretch lg:justify-around">
            <div className="space-y-6 w-3/10">
              <div>
                <label className="block font-medium mb-1 text-black">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-black w-full border border-black px-3 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block font-medium mb-1 text-black">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="text-black w-full h-36 border border-black px-3 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                  style={{ resize: "none" }}
                  required
                />
              </div>

              <div>
                <label className="block font-medium mb-1 text-black">
                  Image URL
                </label>
                <input
                  type="text"
                  value={imageUrl || ""}
                  onChange={(e) => setImageUrl(e.target.value || null)}
                  placeholder="https://example.com/image.jpg"
                  className="text-black w-full border border-black px-3 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                />
                {imageUrl && (
                  <div className="w-full mt-2 rounded-md h-48 overflow-hidden border border-black shadow">
                    <img
                      src={imageUrl}
                      alt="Trip"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <DayPicker
                fixedWeeks
                selected={dateRange}
                onSelect={setDateRange}
                numberOfMonths={2}
                defaultMonth={new Date(trip.startDate)}
                mode="range"
                captionLayout="dropdown-years"
                classNames={{
                  selected: "bg-blue-500 font-bold rounded-full text-white",
                  today: "",
                  range_start: "text-black",
                  range_middle: "bg-blue-500",
                  range_end: "bg-blue-500",
                  chevron: "fill-blue-500",
                }}
              />

              <div className="flex gap-8">
                <div>
                  <label className="block font-medium mb-1 text-black">
                    Contributor Gmails
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      className="text-black border border-black px-3 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                      value={contributorInput}
                      onChange={(e) => setContributorInput(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          contributorInput &&
                          gmailRegex.test(contributorInput) &&
                          !contributors.includes(contributorInput)
                        ) {
                          setContributors((prev) => [
                            ...prev,
                            contributorInput,
                          ]);
                          setContributorInput("");
                        }
                      }}
                      className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-700 hover:cursor-pointer"
                      disabled={
                        !gmailRegex.test(contributorInput) ||
                        contributors.includes(contributorInput)
                      }
                    >
                      Add
                    </button>
                  </div>
                  {contributorInput && !gmailRegex.test(contributorInput) && (
                    <p className="text-red-500 text-sm mt-1">
                      Please enter a valid Gmail address.
                    </p>
                  )}
                </div>

                <div className="mt-2 space-y-2 max-h-28 overflow-y-auto w-full">
                  {contributors.map((email, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center bg-gray-100 px-3 py-1 rounded"
                    >
                      <span className="text-sm text-black">{email}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setContributors((prev) =>
                            prev.filter((e) => e !== email)
                          )
                        }
                        className="text-red-500 text-sm hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-16">
            <button
              className="w-1/2 text-white bg-black p-4 rounded-xl text-lg cursor-pointer hover:bg-gray-500"
              type="submit"
              disabled={isPending}
            >
              {isPending ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
