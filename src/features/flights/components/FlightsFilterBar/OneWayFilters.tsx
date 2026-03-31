// src/features/flights/components/Common/OneWayFilters.tsx
import React from 'react';

interface OneWayFiltersProps {
  filters: any;
  setFilters: (filters: any) => void;
  onReset: () => void;
}

export default function OneWayFilters({ filters, setFilters, onReset }: OneWayFiltersProps) {
  return (
    <div className="w-72 flex-shrink-0">
      <div className="sticky top-24 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-8">
        
        {/* Popular Filters */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-xl text-gray-900">Popular Filters</h3>
            <button onClick={onReset} className="text-blue-600 text-sm font-medium hover:underline">
              Reset
            </button>
          </div>

          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={filters.nonStop}
                  onChange={(e) => setFilters({ ...filters, nonStop: e.target.checked })}
                  className="w-5 h-5 accent-blue-600 rounded"
                />
                <span className="text-gray-700">Non Stop</span>
              </div>
              <span className="text-gray-500">₹7,972</span>
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-3">
                <input type="checkbox" className="w-5 h-5 accent-blue-600 rounded" />
                <span className="text-gray-700">Refundable Fares</span>
              </div>
              <span className="text-gray-500">₹7,972</span>
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={filters.indigo}
                  onChange={(e) => setFilters({ ...filters, indigo: e.target.checked })}
                  className="w-5 h-5 accent-blue-600 rounded"
                />
                <span className="flex items-center gap-2">
                  <span className="text-blue-600 font-bold">IndiGo</span>
                </span>
              </div>
              <span className="text-gray-500">₹7,972</span>
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-3">
                <input type="checkbox" className="w-5 h-5 accent-blue-600 rounded" />
                <span className="text-gray-700">Morning Departures</span>
              </div>
              <span className="text-gray-500">₹7,972</span>
            </label>
          </div>
          <button className="mt-3 text-blue-600 text-sm font-medium">+3 more</button>
        </div>

        {/* One Way Price */}
        <div>
          <h4 className="font-medium mb-3">One Way Price</h4>
          <div className="px-1">
            <input
              type="range"
              min="5000"
              max="25000"
              value={filters.priceMax}
              onChange={(e) => setFilters({ ...filters, priceMax: Number(e.target.value) })}
              className="w-full accent-blue-600"
            />
            <div className="flex justify-between text-sm text-gray-500 mt-1">
              <span>₹{filters.priceMin}</span>
              <span>₹{filters.priceMax}</span>
            </div>
          </div>
        </div>

        {/* Stops From Hyderabad */}
        <div>
          <h4 className="font-medium mb-3">Stops From Hyderabad</h4>
          <div className="space-y-3">
            <label className="flex justify-between cursor-pointer">
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={filters.nonStop} onChange={(e) => setFilters({ ...filters, nonStop: e.target.checked })} className="w-5 h-5 accent-blue-600" />
                <span>Non Stop</span>
              </div>
              <span>₹7,972</span>
            </label>
            <label className="flex justify-between cursor-pointer">
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={filters.oneStop} onChange={(e) => setFilters({ ...filters, oneStop: e.target.checked })} className="w-5 h-5 accent-blue-600" />
                <span>1 Stop</span>
              </div>
              <span>₹8,708</span>
            </label>
          </div>
        </div>

        {/* Departure Time */}
        <div>
          <h4 className="font-medium mb-4">Departure From Hyderabad</h4>
          <div className="grid grid-cols-3 gap-3">
            {['6 AM to 12 PM', '12 PM to 6 PM', 'After 6 PM'].map((time, i) => (
              <div
                key={i}
                className="border rounded-xl p-4 text-center hover:border-blue-500 cursor-pointer transition-all active:scale-95"
                onClick={() => {/* handle time filter */}}
              >
                <div className="text-3xl mb-2">☀️</div>
                <div className="text-xs leading-tight">{time}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Airlines */}
        <div>
          <h4 className="font-medium mb-4">Airlines</h4>
          <div className="space-y-3">
            {[
              { name: 'Air India', price: '17,689' },
              { name: 'Air India Express', price: '11,455' },
              { name: 'IndiGo', price: '7,972' },
              { name: 'Star Air', price: '10,667' },
            ].map((airline) => (
              <label key={airline.name} className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-3">
                  <input type="checkbox" className="w-5 h-5 accent-blue-600" />
                  <span>{airline.name}</span>
                </div>
                <span className="text-gray-500">₹{airline.price}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}