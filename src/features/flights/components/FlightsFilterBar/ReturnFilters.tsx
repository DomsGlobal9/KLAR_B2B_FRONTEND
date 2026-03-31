// src/features/flights/components/Common/ReturnFilters.tsx
import React from 'react';

interface ReturnFiltersProps {
  filters: any;
  setFilters: (filters: any) => void;
  onReset: () => void;
}

export default function ReturnFilters({ filters, setFilters, onReset }: ReturnFiltersProps) {
  return (
    <div className="w-72 flex-shrink-0">
      <div className="sticky top-24 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-10">

        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-xl">Filters</h3>
          <button onClick={onReset} className="text-blue-600 text-sm">Reset</button>
        </div>

        {/* Onward Journey */}
        <div>
          <h4 className="font-semibold text-lg mb-5 border-b pb-2">Onward Journey</h4>
          
          <div className="mb-6">
            <h5 className="font-medium mb-3">Stops From Hyderabad</h5>
            <div className="space-y-3">
              <label className="flex justify-between">
                <div className="flex items-center gap-3">
                  <input type="checkbox" className="w-5 h-5 accent-blue-600" defaultChecked />
                  <span>Non Stop</span>
                </div>
                <span>₹7,972</span>
              </label>
              <label className="flex justify-between">
                <div className="flex items-center gap-3">
                  <input type="checkbox" className="w-5 h-5 accent-blue-600" />
                  <span>1 Stop</span>
                </div>
                <span>₹8,708</span>
              </label>
            </div>
          </div>

          <div>
            <h5 className="font-medium mb-4">Departure From Hyderabad</h5>
            <div className="grid grid-cols-3 gap-3">
              {['6 AM to 12 PM', '12 PM to 6 PM', 'After 6 PM'].map((t, i) => (
                <div key={i} className="border rounded-xl p-3 text-center text-sm hover:border-blue-500 cursor-pointer">
                  ☀️<br />{t}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Return Journey */}
        <div>
          <h4 className="font-semibold text-lg mb-5 border-b pb-2">Return Journey</h4>
          
          <div className="mb-6">
            <h5 className="font-medium mb-3">Stops From Coimbatore</h5>
            <div className="space-y-3">
              <label className="flex justify-between">
                <div className="flex items-center gap-3">
                  <input type="checkbox" className="w-5 h-5 accent-blue-600" defaultChecked />
                  <span>Non Stop</span>
                </div>
                <span>₹7,736</span>
              </label>
              <label className="flex justify-between">
                <div className="flex items-center gap-3">
                  <input type="checkbox" className="w-5 h-5 accent-blue-600" />
                  <span>1 Stop</span>
                </div>
                <span>₹9,915</span>
              </label>
            </div>
          </div>
        </div>

        {/* Airlines (Common) */}
        <div>
          <h4 className="font-medium mb-4">Airlines</h4>
          <div className="space-y-3 text-sm">
            {['Air India', 'Air India Express', 'IndiGo', 'Star Air'].map((name, i) => (
              <label key={i} className="flex justify-between cursor-pointer">
                <div className="flex items-center gap-3">
                  <input type="checkbox" className="w-5 h-5 accent-blue-600" />
                  <span>{name}</span>
                </div>
                <span className="text-gray-500">₹{Math.floor(Math.random() * 10000) + 7000}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}