import React from 'react';

interface CabSearchBarProps {
  defaultValues?: any;
  onSearch?: (params: any) => void;
  variant?: 'full' | 'compact';
}

export const CabSearchBar: React.FC<CabSearchBarProps> = ({
  defaultValues,
  onSearch,
  variant = 'full',
}) => {
  return (
    <div className={`cab-search-bar ${variant} bg-white p-4 rounded shadow-sm`}>
      {/* 
        TODO: Implement standalone search form: 
        pickup location, drop location, date+time picker, passengers, trip type (one-way / round-trip)
        Uses CabLocationAutocomplete for both pickup and drop
        On submit: saves to sessionStorage('cabSearchParams') and navigates to /cabs/search
      */}
      <div className="flex flex-col gap-4">
        <div className="flex gap-4">
          <label className="flex items-center gap-2">
            <input type="radio" name="tripType" value="one-way" defaultChecked /> One-way
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="tripType" value="round-trip" /> Round-trip
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">From</label>
            <input
              type="text"
              placeholder="Pickup Location"
              className="w-full border rounded p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">To</label>
            <input type="text" placeholder="Drop Location" className="w-full border rounded p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date & Time</label>
            <input type="datetime-local" className="w-full border rounded p-2" />
          </div>
          <div className="flex items-end">
            <button className="w-full bg-blue-600 text-white py-2 px-4 rounded font-bold hover:bg-blue-700">
              Search Cabs
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
