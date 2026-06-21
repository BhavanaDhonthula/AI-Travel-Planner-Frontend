import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../utils/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newActivityName, setNewActivityName] = useState("");
  const [targetDay, setTargetDay] = useState(1);
  const [regenerateFeedback, setRegenerateFeedback] = useState("");
  const [regenerateDayNum, setRegenerateDayNum] = useState(null);
  const [regenerating, setRegenerating] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    fetchUserTrips();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchUserTrips = async () => {
    try {
      const data = await api.getTrips();
      setTrips(data);
      if (data.length > 0) setSelectedTrip(data[0]);
    } catch (err) {
      console.error("Failed to query user records", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddActivity = async (dayNum) => {
    if (!newActivityName.trim() || !selectedTrip) return;

    const updatedItinerary = selectedTrip.itinerary.map((day) => {
      if (day.dayNumber === dayNum) {
        return {
          ...day,
          activities: [
            ...day.activities,
            {
              title: newActivityName,
              description: "Added by traveler",
              estimatedCostUSD: 0,
              timeOfDay: "Afternoon",
            },
          ],
        };
      }
      return day;
    });

    try {
      const updatedTrip = await api.updateTrip(selectedTrip._id, {
        itinerary: updatedItinerary,
      });
      applyTripUpdate(updatedTrip);
      setNewActivityName("");
    } catch (err) {
      setActionError(err.message || "Dynamic update failed.");
    }
  };

  const handleRemoveActivity = async (dayNum, index) => {
    if (!selectedTrip) return;

    const updatedItinerary = selectedTrip.itinerary.map((day) => {
      if (day.dayNumber === dayNum) {
        return {
          ...day,
          activities: day.activities.filter((_, i) => i !== index),
        };
      }
      return day;
    });

    try {
      const updatedTrip = await api.updateTrip(selectedTrip._id, {
        itinerary: updatedItinerary,
      });
      applyTripUpdate(updatedTrip);
    } catch (err) {
      setActionError(err.message || "Failed to remove activity.");
    }
  };

  const togglePackingItem = async (itemId) => {
    if (!selectedTrip) return;

    const updatedPacking = selectedTrip.packingList.map((item) => {
      if (item._id === itemId) {
        return { ...item, isPacked: !item.isPacked };
      }
      return item;
    });

    try {
      const updatedTrip = await api.updateTrip(selectedTrip._id, {
        packingList: updatedPacking,
      });
      applyTripUpdate(updatedTrip);
    } catch (err) {
      setActionError(err.message || "Checkbox update failed.");
    }
  };

  const handleRegenerateDay = async () => {
    if (
      !selectedTrip ||
      regenerateDayNum === null ||
      !regenerateFeedback.trim()
    )
      return;
    setRegenerating(true);
    setActionError("");
    try {
      const updatedTrip = await api.regenerateDay(
        selectedTrip._id,
        regenerateDayNum,
        regenerateFeedback,
      );
      applyTripUpdate(updatedTrip);
      setRegenerateDayNum(null);
      setRegenerateFeedback("");
    } catch (err) {
      setActionError(err.message || "Could not regenerate this day.");
    } finally {
      setRegenerating(false);
    }
  };

  const handleDeleteTrip = async (tripId) => {
    if (!confirm("Delete this trip permanently?")) return;
    try {
      await api.deleteTrip(tripId);
      const remaining = trips.filter((t) => t._id !== tripId);
      setTrips(remaining);
      setSelectedTrip(remaining.length > 0 ? remaining[0] : null);
    } catch (err) {
      setActionError(err.message || "Failed to delete trip.");
    }
  };

  const applyTripUpdate = (updatedTrip) => {
    setSelectedTrip(updatedTrip);
    setTrips((prev) =>
      prev.map((t) => (t._id === updatedTrip._id ? updatedTrip : t)),
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-slate-900 text-white">
        <p className="text-xl animate-pulse">Loading secure user vault...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <header className="max-w-7xl mx-auto flex justify-between items-center border-b border-slate-800 pb-5 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
            AI Travel Dashboard
          </h1>
          <p className="text-sm text-slate-400">User Data Enclave Connected</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/create-trip"
            className="bg-indigo-600 hover:bg-indigo-500 transition text-white px-4 py-2 rounded-lg text-sm font-semibold"
          >
            + New Trip
          </Link>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              navigate("/login");
            }}
            className="bg-red-500 hover:bg-red-600 transition text-white px-4 py-2 rounded-lg text-sm"
          >
            Sign Out
          </button>
        </div>
      </header>

      {actionError && (
        <div className="max-w-7xl mx-auto mb-6">
          <p className="text-sm text-red-400 bg-red-950/40 border border-red-900 rounded-lg p-3">
            {actionError}
          </p>
        </div>
      )}

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-4">Your Active Trips</h2>
            {trips.length === 0 ? (
              <div>
                <p className="text-slate-500 mb-4">
                  No itineraries found. Create one to begin!
                </p>
                <Link
                  to="/create-trip"
                  className="text-indigo-400 text-sm hover:underline"
                >
                  Plan your first trip →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {trips.map((trip) => (
                  <div key={trip._id} className="relative group">
                    <button
                      onClick={() => setSelectedTrip(trip)}
                      className={`w-full text-left p-4 rounded-xl transition ${
                        selectedTrip?._id === trip._id
                          ? "bg-blue-600 border border-blue-500 text-white"
                          : "bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700"
                      }`}
                    >
                      <p className="font-bold pr-6">{trip.destination}</p>
                      <p className="text-xs opacity-80">
                        {trip.durationDays} Days • {trip.budgetTier} Budget
                      </p>
                    </button>
                    <button
                      onClick={() => handleDeleteTrip(trip._id)}
                      title="Delete trip"
                      className="absolute top-3 right-3  text-xs text-white  hover:bg-red-900/40  hover:text-red-500  px-1 rounded-sm opacity-0 group-hover:opacity-100 transition"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedTrip && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-4">Financial Cost Ledger</h2>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">
                    Lodging & Accommodations:
                  </span>
                  <span className="font-semibold">
                    ${selectedTrip.estimatedBudget.accommodation}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Culinary & Dining:</span>
                  <span className="font-semibold">
                    ${selectedTrip.estimatedBudget.food}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">
                    Activities & Sightseeing:
                  </span>
                  <span className="font-semibold">
                    ${selectedTrip.estimatedBudget.activities}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Transport:</span>
                  <span className="font-semibold">
                    ${selectedTrip.estimatedBudget.transport}
                  </span>
                </div>
                <div className="flex justify-between text-sm border-t border-slate-800 pt-3 text-white font-bold">
                  <span>Grand Total Estimated Budget:</span>
                  <span>${selectedTrip.estimatedBudget.total}</span>
                </div>
              </div>
            </div>
          )}

          {selectedTrip && selectedTrip.hotels?.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-4">Recommended Hotels</h2>
              <div className="space-y-3">
                {selectedTrip.hotels.map((hotel, i) => (
                  <div
                    key={i}
                    className="bg-slate-800 p-3 rounded-lg border border-slate-700"
                  >
                    <div className="flex justify-between">
                      <span className="font-semibold text-white text-sm">
                        {hotel.name}
                      </span>
                      <span className="text-xs text-slate-400">
                        {hotel.rating}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {hotel.tier} • ${hotel.estimatedCostNightUSD}/night
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-6">
          {selectedTrip ? (
            <>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h2 className="text-2xl font-bold mb-6 text-white border-b border-slate-800 pb-3">
                  Day-by-Day Timeline: {selectedTrip.destination}
                </h2>

                <div className="space-y-6">
                  {selectedTrip.itinerary.map((day) => (
                    <div
                      key={day.dayNumber}
                      className="border-l-2 border-indigo-500 pl-6 relative"
                    >
                      <div className="absolute -left-[9px] top-1 w-4 h-4 bg-indigo-500 rounded-full border-4 border-slate-900" />
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-bold text-slate-200">
                          Day {day.dayNumber}
                        </h3>
                        <button
                          onClick={() => {
                            setRegenerateDayNum(day.dayNumber);
                            setRegenerateFeedback("");
                          }}
                          className="text-xs text-indigo-400 hover:underline"
                        >
                          Regenerate with AI
                        </button>
                      </div>

                      {regenerateDayNum === day.dayNumber && (
                        <div className="bg-slate-800/60 border border-indigo-900 rounded-lg p-3 mb-4 transition space-y-2">
                          <input
                            type="text"
                            placeholder="e.g. Swap shopping for a hike in the mountains"
                            value={regenerateFeedback}
                            onChange={(e) =>
                              setRegenerateFeedback(e.target.value)
                            }
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg text-xs px-3 py-1.5 focus:outline-none focus:border-indigo-500"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={handleRegenerateDay}
                              disabled={regenerating}
                              className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50"
                            >
                              {regenerating ? "Regenerating..." : "Submit"}
                            </button>
                            <button
                              onClick={() => setRegenerateDayNum(null)}
                              className="text-xs text-slate-400 hover:text-white px-3 py-1.5"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="space-y-3 mb-4">
                        {day.activities.map((act, index) => (
                          <div
                            key={index}
                            className="bg-slate-800 p-3 rounded-lg border border-slate-700"
                          >
                            <div className="flex justify-between items-start">
                              <span className="font-semibold text-white">
                                {act.title}
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="text-xs bg-indigo-900/40 text-indigo-300 px-2 py-0.5 rounded-full">
                                  {act.timeOfDay}
                                </span>
                                <button
                                  onClick={() =>
                                    handleRemoveActivity(day.dayNumber, index)
                                  }
                                  className="text-xs text-slate-500 hover:text-red-400"
                                  title="Remove activity"
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                            <p className="text-xs text-slate-400 mt-1">
                              {act.description}
                            </p>
                            {act.estimatedCostUSD > 0 && (
                              <p className="text-xs text-emerald-400 mt-1">
                                ${act.estimatedCostUSD}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 max-w-sm mt-3">
                        <input
                          type="text"
                          placeholder="Inject new activity item..."
                          value={
                            targetDay === day.dayNumber ? newActivityName : ""
                          }
                          onChange={(e) => {
                            setTargetDay(day.dayNumber);
                            setNewActivityName(e.target.value);
                          }}
                          className="bg-slate-950 border border-slate-800 rounded-lg text-xs px-3 py-1.5 focus:outline-none focus:border-indigo-500 w-full"
                        />
                        <button
                          onClick={() => handleAddActivity(day.dayNumber)}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-3 py-1.5 text-xs font-semibold transition"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-xl font-bold mb-1 text-white">
                  ⛈️ AI Weather-Aware Packing Assistant
                </h3>
                <p className="text-xs text-slate-400 mb-6">
                  Based on your active planned locations and local forecasted
                  climate, pack these items:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedTrip.packingList &&
                  selectedTrip.packingList.length > 0 ? (
                    selectedTrip.packingList.map((item) => (
                      <div
                        key={item._id}
                        onClick={() => togglePackingItem(item._id)}
                        className="flex items-center gap-3 p-3 bg-slate-800 border border-slate-700 rounded-xl cursor-pointer hover:bg-slate-750 transition"
                      >
                        <input
                          type="checkbox"
                          checked={item.isPacked}
                          readOnly
                          className="h-4 w-4 rounded bg-slate-950 border-slate-800 accent-emerald-500 cursor-pointer"
                        />
                        <span
                          className={`text-sm ${item.isPacked ? "line-through text-slate-500" : "text-slate-200"}`}
                        >
                          {item.item}
                        </span>
                        <span className="ml-auto text-[10px] uppercase bg-slate-900 text-slate-400 px-2 py-0.5 rounded font-mono">
                          {item.category}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500">
                      Generating weather checklists...
                    </p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col justify-center items-center h-96 bg-slate-900 border border-slate-800 rounded-2xl">
              <span className="text-6xl mb-4">✈️</span>
              <p className="text-slate-400 mb-4">
                Select an existing itinerary or create a new trip to begin
                exploring.
              </p>
              <Link
                to="/create-trip"
                className="text-indigo-400 text-sm hover:underline"
              >
                Plan a new trip →
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
