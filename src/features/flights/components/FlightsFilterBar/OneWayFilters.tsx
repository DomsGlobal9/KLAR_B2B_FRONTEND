import React, { useState, useMemo } from 'react';
import { X, ArrowRight } from 'lucide-react';

interface OneWayFiltersProps {
  filters: {
    refundable: boolean;
    nonRefundable: boolean;
    holdAvailable: boolean;
    nonStop: boolean;
    oneStop: boolean;
    twoPlus: boolean;
    priceMin: number;
    priceMax: number;
    arrivalBefore6: boolean;
    arrival6to12: boolean;
    arrival12to6: boolean;
    arrivalAfter6: boolean;
    airIndia: boolean;
    indigo: boolean;
    indigoAlt: boolean;
  };
  priceSummaries?: {
    airlines: Record<string, number>;
    stops: Record<string, number>;
    minPrice: number;
    maxPrice: number;
  };
  setFilters: React.Dispatch<React.SetStateAction<any>>;
  onReset: () => void;
}

export default function OneWayFilters({ filters, setFilters, onReset, priceSummaries }: OneWayFiltersProps) {
  const [localFilters, setLocalFilters] = useState(filters);
  const [isExpanded, setIsExpanded] = useState(false);

  // Sync with prop when reset from parent
  React.useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const updateFilter = (key: string, value: any) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    // Instantly apply checkbox filters
    if (key !== 'priceMin' && key !== 'priceMax') {
      setFilters(newFilters);
    }
  };

  // Sync with actual min/max price from data if not manually touched
  React.useEffect(() => {
    if (priceSummaries?.minPrice && !filters.priceMin) {
      setLocalFilters(prev => ({ ...prev, priceMin: priceSummaries.minPrice }));
    }
    if (priceSummaries?.maxPrice && filters.priceMax === 100000) {
      setLocalFilters(prev => ({ ...prev, priceMax: priceSummaries.maxPrice }));
    }
  }, [priceSummaries?.minPrice, priceSummaries?.maxPrice]);



  const removeFilter = (key: string) => {
    let newFilters;
    if (key === 'priceRange') {
      newFilters = { ...localFilters, priceMin: 0, priceMax: 100000 };
    } else {
      newFilters = { ...localFilters, [key]: false };
    }
    setLocalFilters(newFilters);
    setFilters(newFilters);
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
    { label: 'Air India', key: 'airIndia' },
    { label: 'IndiGo', key: 'indigo' },
    { label: 'Afternoon Arrival', key: 'arrival12to6' },
  ];

  const visiblePopularFilters = isExpanded ? popularFiltersList : popularFiltersList.slice(0, 4);

  return (
    <div className="w-72">
      <div className="sticky top-24 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
        {/* Applied Filters Section */}
        {appliedFilters.length > 0 && (
          <div className="space-y-3 pb-6 border-b border-gray-100">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg text-gray-900">Applied Filters</h3>
              <button
                onClick={onReset}
                className="text-blue-600 text-xs font-semibold hover:underline tracking-tight uppercase"
              >
                CLEAR ALL
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {appliedFilters.map((filter) => (
                <div
                  key={filter.key}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-black border border-black rounded-full text-[11px] font-bold text-white group transition-all hover:bg-gray-800"
                >
                  <span className="uppercase tracking-wide">{filter.label}</span>
                  <button
                    onClick={() => removeFilter(filter.key)}
                    className="p-0.5 hover:bg-white/20 rounded-full transition-colors"
                  >
                    <X className="w-3 h-3 text-white" />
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
                  <div className="relative flex items-center">
                    <input
                      type="checkbox"
                      checked={(localFilters as any)[item.key]}
                      onChange={(e) => updateFilter(item.key, e.target.checked)}
                      className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer accent-blue-600"
                    />
                  </div>
                  <span className="text-[15px] text-gray-700 group-hover:text-gray-900 transition-colors">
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
                    return (
                      <span className="text-[13px] text-gray-500 tabular-nums">
                        ₹ {p.toLocaleString()}
                      </span>
                    );
                  }
                  return null;
                })()}
              </label>
            ))}
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-blue-600 text-sm font-semibold hover:text-blue-700 transition-colors pt-1"
          >
            {isExpanded ? (
              'Show less'
            ) : (
              <span className="flex items-center gap-1">+ {popularFiltersList.length - 4} more</span>
            )}
          </button>
        </div>

        {/* Refund Type */}
        <div className="pt-2 border-t border-gray-100">
          <h4 className="font-bold text-xs text-gray-400 uppercase tracking-widest mb-4">Refundability</h4>
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={localFilters.refundable}
                onChange={(e) => updateFilter('refundable', e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 accent-blue-600"
              />
              <span className="text-[15px] text-gray-700 group-hover:text-gray-900">Refundable</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={localFilters.nonRefundable}
                onChange={(e) => updateFilter('nonRefundable', e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 accent-blue-600"
              />
              <span className="text-[15px] text-gray-700 group-hover:text-gray-900">Non-refundable</span>
            </label>
          </div>
        </div>

        {/* Stops */}
        <div className="pt-2 border-t border-gray-100">
          <h4 className="font-bold text-xs text-gray-400 uppercase tracking-widest mb-4">Stops</h4>
          <div className="space-y-3">
            <label className="flex items-center justify-between cursor-pointer group">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={localFilters.nonStop}
                  onChange={(e) => updateFilter('nonStop', e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 accent-blue-600"
                />
                <span className="text-[15px] text-gray-700 group-hover:text-gray-900">Non-stop</span>
              </div>
              {priceSummaries?.stops?.['NON_STOP'] && (
                <span className="text-[13px] text-gray-500 tabular-nums">₹ {priceSummaries.stops['NON_STOP']?.toLocaleString()}</span>
              )}
            </label>
            <label className="flex items-center justify-between cursor-pointer group">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={localFilters.oneStop}
                  onChange={(e) => updateFilter('oneStop', e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 accent-blue-600"
                />
                <span className="text-[15px] text-gray-700 group-hover:text-gray-900">1 stop</span>
              </div>
              {priceSummaries?.stops?.['ONE_STOP'] && (
                <span className="text-[13px] text-gray-500 tabular-nums">₹ {priceSummaries.stops['ONE_STOP']?.toLocaleString()}</span>
              )}
            </label>
            <label className="flex items-center justify-between cursor-pointer group">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={localFilters.twoPlus}
                  onChange={(e) => updateFilter('twoPlus', e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 accent-blue-600"
                />
                <span className="text-[15px] text-gray-700 group-hover:text-gray-900">2+ stops</span>
              </div>
              {priceSummaries?.stops?.['TWO_PLUS_STOPS'] && (
                <span className="text-[13px] text-gray-500 tabular-nums">₹ {priceSummaries.stops['TWO_PLUS_STOPS']?.toLocaleString()}</span>
              )}
            </label>
          </div>
        </div>

        {/* Price Range */}
        <div className="pt-2 border-t border-gray-100">
          <h4 className="font-bold text-xs text-gray-400 uppercase tracking-widest mb-4">Price Range</h4>
          <div className="flex flex-col gap-3">
            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]">₹</span>
                <input
                  type="number"
                  placeholder={`Min (₹${priceSummaries?.minPrice || 0})`}
                  value={localFilters.priceMin || ''}
                  onChange={(e) => updateFilter('priceMin', Number(e.target.value) || 0)}
                  className="w-full border border-gray-200 rounded-lg pl-6 pr-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <span className="text-gray-300">−</span>
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]">₹</span>
                <input
                  type="number"
                  placeholder={`Max (₹${priceSummaries?.maxPrice || 100000})`}
                  value={localFilters.priceMax || ''}
                  onChange={(e) => updateFilter('priceMax', Number(e.target.value) || 100000)}
                  className="w-full border border-gray-200 rounded-lg pl-6 pr-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
            <button
              onClick={() => {
                setFilters((prev: any) => ({
                  ...prev,
                  priceMin: localFilters.priceMin,
                  priceMax: localFilters.priceMax
                }));
              }}
              className="mt-1 w-full bg-gray-900 hover:bg-black text-white text-xs font-bold py-2 rounded-lg transition-colors"
            >
              Apply Price Filter
            </button>
          </div>
        </div>

        {/* Arrival Time */}
        <div className="pt-2 border-t border-gray-100">
          <h4 className="font-bold text-xs text-gray-400 uppercase tracking-widest mb-4">Arrival Time</h4>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Morning', sub: 'Before 6 AM', key: 'arrivalBefore6' },
              { label: 'Mid-day', sub: '6 AM – 12 PM', key: 'arrival6to12' },
              { label: 'Afternoon', sub: '12 PM – 6 PM', key: 'arrival12to6' },
              { label: 'Night', sub: 'After 6 PM', key: 'arrivalAfter6' },
            ].map((time) => (
              <label 
                key={time.key} 
                className={`flex flex-col items-center justify-center p-3 border rounded-xl cursor-pointer transition-all hover:bg-gray-50 active:scale-95 ${
                  (localFilters as any)[time.key] ? 'bg-blue-50 border-blue-600 ring-1 ring-blue-600' : 'border-gray-100'
                }`}
              >
                <input
                  type="checkbox"
                  checked={(localFilters as any)[time.key]}
                  onChange={(e) => updateFilter(time.key, e.target.checked)}
                  className="hidden"
                />
                <span className={`text-[12px] font-bold ${(localFilters as any)[time.key] ? 'text-blue-700' : 'text-gray-900'}`}>
                  {time.label}
                </span>
                <span className="text-[9px] text-gray-500 uppercase tracking-tighter">
                  {time.sub}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Airlines */}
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
                         checked={(key && (localFilters as any)[key]) || false}
                         onChange={(e) => key && updateFilter(key, e.target.checked)}
                         className="w-5 h-5 rounded border-gray-300 accent-blue-600"
                       />
                       <span className="text-[15px] text-gray-700 group-hover:text-gray-900">{name}</span>
                     </div>
                     <span className="text-[13px] text-gray-500 tabular-nums">
                       ₹ {price.toLocaleString()}
                     </span>
                   </label>
                 );
               })
             ) : (
               <p className="text-xs text-gray-400 italic">No airline data available</p>
             )}
          </div>
        </div>


      </div>
    </div>
  );
}