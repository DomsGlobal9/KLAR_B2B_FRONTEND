// src/features/flights/components/Common/MultiCityFilters.tsx
import React from 'react';
import { FlightSegment } from '../../types/types.multiCityFlight';

interface MultiCityFiltersProps {
  currentSegment: number;
  segments: FlightSegment[];
  filters: any;
  setFilters: (filters: any) => void;
  onReset: () => void;
}

export default function MultiCityFilters({
  currentSegment,
  segments,
  filters,
  setFilters,
  onReset,
}: MultiCityFiltersProps) {
  const currentSeg = segments[currentSegment];

  if (!currentSeg) return null;

  const fromCity = currentSeg.from.split(' (')[0] || currentSeg.from;

  return (
    <div className="w-72 flex-shrink-0">
      <div className="sticky top-24 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-8">
        
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-xl">Filters</h3>
          <button onClick={onReset} className="text-blue-600 text-sm">Reset</button>
        </div>

        <div className="text-sm text-gray-500">
          Segment {currentSegment + 1}: <span className="font-medium text-gray-900">{currentSeg.from} → {currentSeg.to}</span>
        </div>

        {/* Stops */}
        <div>
          <h4 className="font-medium mb-3">Stops From {fromCity}</h4>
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
          <h4 className="font-medium mb-4">Departure From {fromCity}</h4>
          <div className="grid grid-cols-3 gap-3">
            {['6 AM to 12 PM', '12 PM to 6 PM', 'After 6 PM'].map((time, i) => (
              <div key={i} className="border rounded-xl p-3 text-center text-xs hover:border-blue-500 cursor-pointer">
                ☀️<br />{time}
              </div>
            ))}
          </div>
        </div>

        {/* Airlines */}
        <div>
          <h4 className="font-medium mb-4">Airlines</h4>
          <div className="space-y-3">
            {['IndiGo', 'Air India', 'Air India Express', 'Star Air'].map((name) => (
              <label key={name} className="flex justify-between cursor-pointer">
                <div className="flex items-center gap-3">
                  <input type="checkbox" className="w-5 h-5 accent-blue-600" />
                  <span>{name}</span>
                </div>
                <span className="text-gray-500">₹7,972</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}