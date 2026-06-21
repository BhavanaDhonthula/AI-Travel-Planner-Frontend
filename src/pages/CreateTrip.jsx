import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../utils/api";

const INTEREST_OPTIONS = [
  "Food",
  "History",
  "Nature",
  "Nightlife",
  "Shopping",
  "Adventure",
  "Relaxation",
  "Art & Culture",
];

export default function CreateTrip() {
  const navigate = useNavigate();
  const [destination, setDestination] = useState("");
  const [durationDays, setDurationDays] = useState(5);
  const [budgetTier, setBudgetTier] = useState("Medium");
  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleInterest = (interest) => {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest],
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const trip = await api.generateTrip({
        destination,
        durationDays,
        budgetTier,
        interests,
      });
      navigate("/dashboard", { state: { newTripId: trip._id } });
    } catch (err) {
      setError(
        err.message ||
          "Failed to generate trip. Please check your Gemini API key on the server.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <header className="max-w-2xl mx-auto flex justify-between items-center pb-5 mb-8">
        <Link
          to="/dashboard"
          className="text-sm text-slate-400 hover:text-white"
        >
          ← Back to dashboard
        </Link>
      </header>

      <main className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-8">
        <h1 className="text-2xl font-extrabold mb-1">Plan a new trip</h1>
        <p className="text-sm text-slate-400 mb-6">
          Tell the AI agent what you're looking for, and we'll build a full
          itinerary.
        </p>

        {error && (
          <p className="text-sm text-red-400 mb-4 bg-red-950/40 border border-red-900 rounded-lg p-3">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-xs text-slate-400">Destination</label>
            <input
              type="text"
              required
              placeholder="e.g. Kyoto, Japan"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400">
                Trip length (days)
              </label>
              <input
                type="number"
                min={1}
                max={30}
                required
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
                className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400">Budget tier</label>
              <select
                value={budgetTier}
                onChange={(e) => setBudgetTier(e.target.value)}
                className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-2">
              Interests
            </label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((interest) => (
                <button
                  type="button"
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition ${
                    interests.includes(interest)
                      ? "bg-indigo-600 border-indigo-500 text-white"
                      : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 transition text-white rounded-lg py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            {loading ? "Generating your itinerary..." : "Generate Trip"}
          </button>
        </form>
      </main>
    </div>
  );
}
