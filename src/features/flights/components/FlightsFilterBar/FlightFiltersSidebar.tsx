// components/FlightFiltersSidebar.tsx

import React from "react";

export default function FlightFiltersSidebar({ filters, setFilters }) {
  const handleCheckbox = (key: string) => {
    setFilters((prev: any) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const clearFilters = () => {
    setFilters({
      refundable: false,
      nonRefundable: false,
      holdAvailable: false,
      nonStop: false,
      oneStop: false,
      twoPlus: false,
      priceMin: 0,
      priceMax: 100000,
      arrivalBefore6: false,
      arrival6to12: false,
      arrivalAfter6: false,
      arrival12to6: false,
      airIndia: false,
      indigo: false,
      indigoAlt: false,
    });
  };

  return (
    <div className="w-72 bg-white rounded-xl shadow p-4 space-y-6 sticky top-20 h-fit">

      {/* Stops */}
      <div>
        <h3 className="font-semibold mb-3">Stops</h3>
        <div className="space-y-2">
          <label className="flex justify-between">
            <span>
              <input type="checkbox" checked={filters.nonStop} onChange={() => handleCheckbox("nonStop")} /> Non Stop
            </span>
          </label>

          <label className="flex justify-between">
            <span>
              <input type="checkbox" checked={filters.oneStop} onChange={() => handleCheckbox("oneStop")} /> 1 Stop
            </span>
          </label>

          <label className="flex justify-between">
            <span>
              <input type="checkbox" checked={filters.twoPlus} onChange={() => handleCheckbox("twoPlus")} /> 2+ Stops
            </span>
          </label>
        </div>
      </div>

      {/* Departure Time */}
      <div>
        <h3 className="font-semibold mb-3">Departure</h3>
        <div className="grid grid-cols-2 gap-2">
          {[
            { key: "arrivalBefore6", label: "Before 6AM" },
            { key: "arrival6to12", label: "6AM - 12PM" },
            { key: "arrival12to6", label: "12PM - 6PM" },
            { key: "arrivalAfter6", label: "After 6PM" },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => handleCheckbox(item.key)}
              className={`border rounded-lg p-2 text-sm ${
                filters[item.key] ? "bg-blue-100 border-blue-500" : ""
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Airlines */}
      <div>
        <h3 className="font-semibold mb-3">Airlines</h3>
        <div className="space-y-2">
          <label>
            <input type="checkbox" checked={filters.indigo} onChange={() => handleCheckbox("indigo")} /> IndiGo
          </label>
          <br />
          <label>
            <input type="checkbox" checked={filters.airIndia} onChange={() => handleCheckbox("airIndia")} /> Air India Express
          </label>
        </div>
      </div>

      {/* Price */}
      <div>
        <h3 className="font-semibold mb-3">Price</h3>
        <input
          type="range"
          min="0"
          max="100000"
          value={filters.priceMax}
          onChange={(e) =>
            setFilters((prev: any) => ({
              ...prev,
              priceMax: Number(e.target.value),
            }))
          }
          className="w-full"
        />
        <div className="flex justify-between text-sm mt-1">
          <span>₹{filters.priceMin}</span>
          <span>₹{filters.priceMax}</span>
        </div>
      </div>

      {/* Clear */}
      <button
        onClick={clearFilters}
        className="w-full bg-gray-100 hover:bg-gray-200 py-2 rounded-lg text-sm"
      >
        Clear Filters
      </button>
    </div>
  );
}