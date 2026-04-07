import React, { useState, useMemo } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { FlightSegment } from '../../types/types.multiCityFlight';

interface MultiCityFiltersProps {
  currentSegment: number;
  segments: FlightSegment[];
  filters: any;
  setFilters: React.Dispatch<React.SetStateAction<any>>;
  onReset: () => void;
  priceSummaries?: {
    airlines: Record<string, number>;
    stops: Record<string, number>;
  };
}

export default function MultiCityFilters({
  currentSegment,
  segments,
  filters,
  setFilters,
  onReset,
  priceSummaries
}: MultiCityFiltersProps) {
  const [localFilters, setLocalFilters] = useState(filters);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const currentSeg = segments[currentSegment];
  const fromCity = currentSeg?.from?.split(' (')[0] || currentSeg?.from || 'this segment';

  // Sync with prop when reset from parent
  React.useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const updateFilter = (key: string, value: any) => {
    setLocalFilters((prev: any) => ({ ...prev, [key]: value }));
  };

  const handleApply = () => {
    setFilters(localFilters);
  };

  const removeFilter = (key: string) => {
    if (key === 'priceRange') {
      setLocalFilters((prev: any) => ({ ...prev, priceMin: 0, priceMax: 100000 }));
    } else {
      updateFilter(key, false);
    }
  };

  const appliedFilters = useMemo(() => {
    const list: { label: string; key: string }[] = [];
    if (filters.nonStop) list.push({ label: 'NON STOP', key: 'nonStop' });
    if (filters.oneStop) list.push({ label: '1 STOP', key: 'oneStop' });
    if (filters.twoPlus) list.push({ label: '2+ STOPS', key: 'twoPlus' });
    if (filters.refundable) list.push({ label: 'REFUNDABLE', key: 'refundable' });
    if (filters.nonRefundable) list.push({ label: 'NON-REFUNDABLE', key: 'nonRefundable' });
    if (filters.airIndia) list.push({ label: 'AIR INDIA', key: 'airIndia' });
    if (filters.indigo) list.push({ label: 'INDIGO', key: 'indigo' });
    if (filters.arrivalBefore6) list.push({ label: 'BEFORE 6 AM', key: 'arrivalBefore6' });
    if (filters.arrival6to12) list.push({ label: '6 AM - 12 PM', key: 'arrival6to12' });
    if (filters.arrival12to6) list.push({ label: '12 PM - 6 PM', key: 'arrival12to6' });
    if (filters.arrivalAfter6) list.push({ label: 'AFTER 6 PM', key: 'arrivalAfter6' });

    if (filters.priceMin > 0 || filters.priceMax < 100000) {
      list.push({
        label: `₹ ${filters.priceMin.toLocaleString()} - ₹ ${filters.priceMax.toLocaleString()}`,
        key: 'priceRange',
      });
    }

    return list;
  }, [filters]);

  const popularFiltersList = [
    { label: 'Non Stop', key: 'nonStop' },
    { label: 'Refundable Fares', key: 'refundable' },
    { label: '1 Stop', key: 'oneStop' },
    { label: `${fromCity} Morning Depart`, key: 'arrivalBefore6' },
    { label: 'Air India', key: 'airIndia' },
    { label: 'IndiGo', key: 'indigo' },
  ];

  const visiblePopularFilters = isExpanded ? popularFiltersList : popularFiltersList.slice(0, 4);

  if (!currentSeg) {
    return (
      <div className="w-72 flex-shrink-0">
        <div className="sticky top-24 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-xl text-gray-900">Filters</h3>
          <p className="text-gray-500 text-sm mt-4">Loading segment data...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="w-72 flex-shrink-0">
      <div className="sticky top-24 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
        
        {/* Header with Reset */}
        <div className="flex justify-between items-center pb-2">
          <div className="flex flex-col">
            <h3 className="font-bold text-xl text-gray-900">Filters</h3>
            <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider mt-0.5">
              Segment {currentSegment + 1}
            </span>
          </div>
          <button onClick={onReset} className="text-blue-600 text-sm font-semibold hover:underline">Reset</button>
        </div>

        {/* Applied Filters Section */}
        {appliedFilters.length > 0 && (
          <div className="space-y-3 pb-6 border-b border-gray-100">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-base text-gray-900">Applied</h3>
              <button
                onClick={onReset}
                className="text-blue-600 text-[10px] font-bold hover:underline tracking-tight uppercase"
              >
                CLEAR ALL
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {appliedFilters.map((filter) => (
                <div
                  key={filter.key}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-black border border-black rounded-full text-[10px] font-bold text-white group transition-all hover:bg-gray-800"
                >
                  <span className="uppercase tracking-wide">{filter.label}</span>
                  <button
                    onClick={() => removeFilter(filter.key)}
                    className="p-0.5 hover:bg-white/20 rounded-full transition-colors"
                  >
                    <X className="w-2.5 h-2.5 text-white" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Popular Filters Section */}
        <div className="space-y-4">
          <h3 className="font-bold text-lg text-gray-900">Popular Filters</h3>
          <div className="space-y-3">
            {visiblePopularFilters.map((item) => (
              <label key={item.key} className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={(localFilters as any)[item.key]}
                    onChange={(e) => updateFilter(item.key, e.target.checked)}
                    className="w-5 h-5 rounded border-gray-300 text-blue-600 cursor-pointer accent-blue-600"
                  />
                  <span className="text-[14px] text-gray-700 group-hover:text-gray-900 transition-colors">
                    {item.label}
                  </span>
                </div>
                {(() => {
                  let p: number | undefined;
                  if (item.key === 'airIndia') p = priceSummaries?.airlines?.['Air India'];
                  else if (item.key === 'indigo') p = priceSummaries?.airlines?.['IndiGo'];
                  else if (item.key === 'nonStop' || item.key === 'oneStop' || item.key === 'twoPlus') {
                    const stopKey = item.key === 'nonStop' ? 'NON_STOP' : item.key === 'oneStop' ? 'ONE_STOP' : 'TWO_PLUS_STOPS';
                    p = priceSummaries?.stops?.[stopKey];
                  }
                  
                  if (p && p > 0) {
                    return <span className="text-[12px] text-gray-500">₹{p.toLocaleString()}</span>;
                  }
                  return null;
                })()}
              </label>
            ))}
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-blue-600 text-sm font-semibold hover:text-blue-700 transition-colors"
          >
            {isExpanded ? 'Show less' : <span className="flex items-center gap-1">+ {popularFiltersList.length - 4} more</span>}
          </button>
        </div>

        {/* Stops Section */}
        <div className="pt-2 border-t border-gray-100">
          <h4 className="font-bold text-xs text-gray-400 uppercase tracking-widest mb-4">Stops from {fromCity}</h4>
          <div className="space-y-3">
            {[
              { label: 'Non Stop', key: 'nonStop', stopType: 'NON_STOP' },
              { label: '1 Stop', key: 'oneStop', stopType: 'ONE_STOP' },
              { label: '2+ Stops', key: 'twoPlus', stopType: 'TWO_PLUS_STOPS' },
            ].map((stop) => (
              <label key={stop.key} className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={localFilters[stop.key]}
                    onChange={(e) => updateFilter(stop.key, e.target.checked)}
                    className="w-5 h-5 rounded border-gray-300 accent-blue-600"
                  />
                  <span className="text-[14px] text-gray-700 group-hover:text-gray-900">{stop.label}</span>
                </div>
                {(() => {
                  const sPrice = priceSummaries?.stops?.[stop.stopType];
                  if (sPrice) {
                    return <span className="text-[12px] text-gray-500">₹{sPrice.toLocaleString()}</span>;
                  }
                  return null;
                })()}
              </label>
            ))}
          </div>
        </div>

        {/* Departure Time */}
        <div className="pt-2 border-t border-gray-100">
          <h4 className="font-bold text-xs text-gray-400 uppercase tracking-widest mb-4">Departure From {fromCity}</h4>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Early Morning', sub: 'Before 6 AM', key: 'arrivalBefore6' },
              { label: 'Morning', sub: '6 AM – 12 PM', key: 'arrival6to12' },
              { label: 'Afternoon', sub: '12 PM – 6 PM', key: 'arrival12to6' },
              { label: 'Evening', sub: 'After 6 PM', key: 'arrivalAfter6' },
            ].map((time) => (
              <label 
                key={time.key} 
                className={`flex flex-col items-center justify-center p-3 border rounded-xl cursor-pointer transition-all hover:bg-gray-50 ${
                  localFilters[time.key] ? 'bg-blue-50 border-blue-600 ring-1 ring-blue-600' : 'border-gray-100'
                }`}
              >
                <input
                  type="checkbox"
                  checked={localFilters[time.key]}
                  onChange={(e) => updateFilter(time.key, e.target.checked)}
                  className="hidden"
                />
                <span className={`text-[11px] font-bold ${localFilters[time.key] ? 'text-blue-700' : 'text-gray-900'}`}>
                  {time.label}
                </span>
                <span className="text-[8px] text-gray-500 uppercase tracking-tighter">
                  {time.sub}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Airlines Section */}
        <div className="pt-2 border-t border-gray-100">
          <h4 className="font-bold text-xs text-gray-400 uppercase tracking-widest mb-4">Airlines</h4>
          <div className="space-y-3">
             {Object.entries(priceSummaries?.airlines || {}).length > 0 ? (
               Object.entries(priceSummaries?.airlines || {}).map(([name, price]) => {
                 const key = name.toLowerCase().includes('air india') ? 'airIndia' : 
                             name.toLowerCase().includes('indigo') ? 'indigo' : '';
                 
                 return (
                   <label key={name} className="flex items-center justify-between cursor-pointer group">
                     <div className="flex items-center gap-3">
                       <input
                         type="checkbox"
                         checked={(key && localFilters[key]) || false}
                         onChange={(e) => key && updateFilter(key, e.target.checked)}
                         className="w-5 h-5 rounded border-gray-300 accent-blue-600"
                       />
                       <span className="text-[14px] text-gray-700 group-hover:text-gray-900">{name}</span>
                     </div>
                     <span className="text-[12px] text-gray-500">₹{price.toLocaleString()}</span>
                   </label>
                 );
               })
             ) : (
               <p className="text-[10px] text-gray-400 italic">No airline data for this segment</p>
             )}
          </div>
        </div>

        {/* Price Range */}
        <div className="pt-2 border-t border-gray-100">
          <h4 className="font-bold text-xs text-gray-400 uppercase tracking-widest mb-4">Price Range</h4>
          <div className="px-1">
            <input
              type="range"
              min="0"
              max="100000"
              step="500"
              value={localFilters.priceMax}
              onChange={(e) => updateFilter('priceMax', Number(e.target.value))}
              className="w-full accent-blue-600 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-bold text-gray-500 mt-2">
              <span>₹{localFilters.priceMin.toLocaleString()}</span>
              <span>₹{localFilters.priceMax.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Apply Filters Button */}
        <div className="pt-4 mt-6 border-t border-gray-100">
          <button
            onClick={handleApply}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-blue-100 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group"
          >
            <span>Apply Filters</span>
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

      </div>
    </div>
  );
}