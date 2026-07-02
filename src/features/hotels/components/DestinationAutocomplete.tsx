import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MapPin, Building2, Loader2, Search, TrendingUp } from 'lucide-react';
import { getHotelSuggestions, getPopularDestinations } from '../services/hotelSearchService';
import type { HotelSuggestion } from '../types/hotelTypes';

interface DestinationAutocompleteProps {
  value: string;
  onChange: (value: string, code: string, hotelId?: string) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
}

// Hardcoded popular sub-areas for well-known Indian cities.
// Keys are the first word of the city name in lowercase (e.g. "hyderabad india" → "hyderabad")
const POPULAR_AREAS: Record<
  string,
  { name: string; description: string; tag?: 'POPULAR' | 'TRENDING' }[]
> = {
  hyderabad: [
    { name: 'Gachibowli', description: 'IT hub with premium stays', tag: 'POPULAR' },
    { name: 'Hitech City', description: 'Digital Innovation Hub', tag: 'TRENDING' },
    { name: 'Banjara Hills', description: 'Upscale stays & dining' },
    { name: 'Jubilee Hills', description: 'Luxury hotels & resorts' },
    { name: 'Secunderabad', description: 'Twin city business stays' },
  ],
  mumbai: [
    { name: 'Bandra', description: 'Trendy stays near sea link', tag: 'POPULAR' },
    { name: 'Colaba', description: 'Heritage & business hotels', tag: 'TRENDING' },
    { name: 'Andheri', description: 'Near airport, business stays' },
    { name: 'Lower Parel', description: 'Corporate & luxury hotels' },
    { name: 'Juhu', description: 'Beach-facing premium hotels' },
  ],
  delhi: [
    { name: 'Connaught Place', description: 'Central Delhi stays', tag: 'POPULAR' },
    { name: 'Aerocity', description: 'Close to IGI Airport', tag: 'TRENDING' },
    { name: 'Karol Bagh', description: 'Budget & mid-range stays' },
    { name: 'Saket', description: 'South Delhi premium hotels' },
    { name: 'Noida', description: 'NCR business & tech stays' },
  ],
  new: [
    // matches "new delhi"
    { name: 'Connaught Place', description: 'Central Delhi stays', tag: 'POPULAR' },
    { name: 'Aerocity', description: 'Close to IGI Airport', tag: 'TRENDING' },
    { name: 'Karol Bagh', description: 'Budget & mid-range stays' },
  ],
  bangalore: [
    { name: 'Whitefield', description: 'IT corridor business stays', tag: 'POPULAR' },
    { name: 'Indiranagar', description: 'Trendy locality with boutique hotels', tag: 'TRENDING' },
    { name: 'MG Road', description: 'Central Bangalore hotels' },
    { name: 'Electronic City', description: 'Tech park proximity stays' },
    { name: 'Koramangala', description: 'Startup hub & cafes' },
  ],
  bengaluru: [
    { name: 'Whitefield', description: 'IT corridor business stays', tag: 'POPULAR' },
    { name: 'Indiranagar', description: 'Trendy locality with boutique hotels', tag: 'TRENDING' },
    { name: 'MG Road', description: 'Central Bangalore hotels' },
    { name: 'Electronic City', description: 'Tech park proximity stays' },
    { name: 'Koramangala', description: 'Startup hub & cafes' },
  ],
  chennai: [
    { name: 'T Nagar', description: 'Shopping & business hub', tag: 'POPULAR' },
    { name: 'Adyar', description: 'Upscale residential & hotels', tag: 'TRENDING' },
    { name: 'Anna Nagar', description: 'Mid-range family stays' },
    { name: 'OMR', description: 'IT corridor hotels' },
    { name: 'Velachery', description: 'South Chennai business stays' },
  ],
  kolkata: [
    { name: 'Park Street', description: 'Heritage & luxury stays', tag: 'POPULAR' },
    { name: 'Salt Lake', description: 'IT sector business hotels', tag: 'TRENDING' },
    { name: 'New Town', description: 'Modern planned area hotels' },
    { name: 'Howrah', description: 'Station-side budget stays' },
  ],
  goa: [
    { name: 'Calangute', description: 'North Goa beach stays', tag: 'POPULAR' },
    { name: 'Baga', description: 'Beach party hub hotels', tag: 'TRENDING' },
    { name: 'Panjim', description: 'Capital city heritage stays' },
    { name: 'Candolim', description: 'Quiet north Goa resorts' },
    { name: 'Anjuna', description: 'Bohemian beach boutique stays' },
  ],
  jaipur: [
    { name: 'MI Road', description: 'Central Jaipur stays', tag: 'POPULAR' },
    { name: 'C Scheme', description: 'Upscale residential hotels', tag: 'TRENDING' },
    { name: 'Amer', description: 'Fort-view heritage hotels' },
    { name: 'Vaishali Nagar', description: 'West Jaipur budget stays' },
  ],
  pune: [
    { name: 'Koregaon Park', description: 'Upscale stays & nightlife', tag: 'POPULAR' },
    { name: 'Hinjewadi', description: 'IT hub business hotels', tag: 'TRENDING' },
    { name: 'Camp', description: 'Central Pune colonial stays' },
    { name: 'Kharadi', description: 'East Pune IT corridor' },
    { name: 'Baner', description: 'West Pune residential hotels' },
  ],
  ahmedabad: [
    { name: 'SG Highway', description: 'Business corridor stays', tag: 'POPULAR' },
    { name: 'Navrangpura', description: 'Central city hotels', tag: 'TRENDING' },
    { name: 'Prahlad Nagar', description: 'Upscale western Ahmedabad' },
  ],
  surat: [
    { name: 'Athwa', description: 'Central Surat commercial stays', tag: 'POPULAR' },
    { name: 'Vesu', description: 'South Surat upscale hotels', tag: 'TRENDING' },
  ],
  kochi: [
    { name: 'Marine Drive', description: 'Waterfront hotels', tag: 'POPULAR' },
    { name: 'Fort Kochi', description: 'Heritage & boutique stays', tag: 'TRENDING' },
    { name: 'Edapally', description: 'Near airport business stays' },
  ],
  cochin: [
    { name: 'Marine Drive', description: 'Waterfront hotels', tag: 'POPULAR' },
    { name: 'Fort Kochi', description: 'Heritage & boutique stays', tag: 'TRENDING' },
  ],
  agra: [
    { name: 'Taj Ganj', description: 'Closest to Taj Mahal', tag: 'POPULAR' },
    { name: 'Fatehabad Road', description: 'Heritage hotel strip', tag: 'TRENDING' },
    { name: 'Sadar Bazaar', description: 'Central Agra budget stays' },
  ],
  varanasi: [
    { name: 'Assi Ghat', description: 'Riverside spiritual stays', tag: 'POPULAR' },
    { name: 'Dashashwamedh', description: 'Near main ghat hotels', tag: 'TRENDING' },
    { name: 'Cantonment', description: 'Near station business stays' },
  ],
  udaipur: [
    { name: 'Lake Pichola', description: 'Lake-view luxury hotels', tag: 'POPULAR' },
    { name: 'Fateh Sagar', description: 'Lakeside boutique stays', tag: 'TRENDING' },
    { name: 'Hiran Magri', description: 'Budget & mid-range areas' },
  ],
};

const DEBOUNCE_MS = 500;
const MIN_CHARS = 2;

export default function DestinationAutocomplete({
  value,
  onChange,
  placeholder,
  className,
  style,
}: DestinationAutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<HotelSuggestion[]>([]);
  const [popularDestinations, setPopularDestinations] = useState<HotelSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Load popular destinations once for showing when input is empty
  useEffect(() => {
    getPopularDestinations()
      .then((data) => setPopularDestinations(data.slice(0, 6)))
      .catch(() => {});
  }, []);

  // Click-outside close
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchSuggestions = useCallback(async (query: string) => {
    if (query.length < MIN_CHARS) {
      setSuggestions([]);
      return;
    }

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setIsLoading(true);
    try {
      const results = await getHotelSuggestions(query, abortRef.current.signal);
      if (!abortRef.current.signal.aborted) {
        // Client-side dedup by name+type
        const seen = new Map<string, HotelSuggestion>();
        for (const item of results) {
          const key = `${item.type}::${(item.name || item.id || '').toLowerCase()}`;
          if (!seen.has(key)) seen.set(key, item);
        }
        setSuggestions(Array.from(seen.values()));
      }
    } catch {
      // ignore abort errors
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleInputChange = (inputValue: string) => {
    onChange(inputValue, '', undefined);
    setIsOpen(true);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (inputValue.length < MIN_CHARS) {
      setSuggestions([]);
      return;
    }

    debounceTimer.current = setTimeout(() => fetchSuggestions(inputValue), DEBOUNCE_MS);
  };

  const handleSelect = (s: HotelSuggestion) => {
    const displayName = s.name;
    if (s.type === 'hotel') {
      onChange(displayName, '', s.hotelId);
    } else {
      onChange(displayName, s.destCode || s.id || '', undefined);
    }
    setIsOpen(false);
    setSuggestions([]);
  };

  const handleAreaSelect = (cityName: string, areaName: string, cityCode: string) => {
    // Search as "<Area>, <City>" — e.g. "Gachibowli, Hyderabad"
    onChange(`${areaName}, ${cityName}`, cityCode, undefined);
    setIsOpen(false);
    setSuggestions([]);
  };

  // Separate city and hotel suggestions for grouped rendering
  const citySuggestions = suggestions.filter((s) => s.type === 'city');
  const hotelSuggestions = suggestions.filter((s) => s.type === 'hotel');

  // Find the first city in results that has known sub-areas.
  // Scan all city suggestions — so "hyd" → skips "hyde park" (no areas),
  // finds "hyderabad india" and correctly shows Hyderabad sub-areas.
  let topCity: HotelSuggestion | undefined;
  let popularAreas: { name: string; description: string; tag?: 'POPULAR' | 'TRENDING' }[] = [];
  for (const city of citySuggestions) {
    const firstWord = city.name.toLowerCase().split(/[\s,]/)[0].trim();
    const areas = POPULAR_AREAS[firstWord];
    if (areas && areas.length > 0) {
      topCity = city;
      popularAreas = areas;
      break;
    }
  }

  const showEmpty = value.length >= MIN_CHARS && !isLoading && suggestions.length === 0;

  return (
    <div className="relative w-full h-full" ref={wrapperRef}>
      {/* Input */}
      <div className="relative w-full h-full">
        <input
          type="text"
          value={value}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => {
            setIsOpen(true);
            if (value.length >= MIN_CHARS && suggestions.length === 0) {
              fetchSuggestions(value);
            }
          }}
          placeholder={placeholder}
          className={`${className} pr-10`}
          style={style}
          autoComplete="off"
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
          </div>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 w-full md:min-w-[480px] mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl max-h-[440px] overflow-y-auto thin-scrollbar">
          {/* ── Empty state: show popular destinations ── */}
          {value.length < MIN_CHARS && popularDestinations.length > 0 && (
            <div className="py-2">
              <div className="px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Popular Destinations
              </div>
              {popularDestinations.map((dest, i) => (
                <button
                  key={`pop-${i}`}
                  onClick={() => handleSelect(dest)}
                  className="w-full px-4 py-2.5 text-left hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                      <TrendingUp className="w-4 h-4 text-orange-500" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-xs">{dest.name || dest.id}</p>
                      {dest.country && (
                        <p className="text-[10px] text-gray-400 uppercase tracking-tight">
                          {dest.country}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* ── Typed suggestions ── */}
          {value.length >= MIN_CHARS && !isLoading && suggestions.length > 0 && (
            <div className="py-1">
              {/* City results */}
              {citySuggestions.length > 0 && (
                <div>
                  {citySuggestions.slice(0, 4).map((s) => (
                    <button
                       key={`city-${s.id}`}
                      onClick={() => handleSelect(s)}
                      className="w-full px-4 py-2.5 text-left hover:bg-blue-50 transition-colors border-b border-gray-50 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-blue-100 transition-colors flex-shrink-0">
                          <MapPin className="w-4 h-4 text-gray-500 group-hover:text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 text-xs leading-tight truncate">
                            {s.name}
                          </p>
                          <p className="text-[10px] text-gray-400 uppercase tracking-tight mt-0.5">
                            {s.country ? `City · ${s.country}` : 'City'}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Popular sub-areas for top matched city — MMT style */}
              {topCity && popularAreas.length > 0 && (
                <div className="border-b border-gray-100">
                  <div className="px-4 pt-3 pb-1 flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Popular areas in{' '}
                      <span className="text-blue-600">{topCity.name.split(',')[0]}</span>
                    </span>
                  </div>
                  <div className="pl-6 border-l-2 border-gray-100 ml-6 mb-2">
                    {popularAreas.map((area, i) => (
                      <button
                        key={`area-${i}`}
                        onClick={() =>
                          handleAreaSelect(
                            topCity.name.split(',')[0],
                            area.name,
                            topCity.destCode || topCity.id || '',
                          )
                        }
                        className="w-full px-3 py-2 text-left hover:bg-blue-50 transition-colors rounded-lg group flex items-start gap-3"
                      >
                        <MapPin className="w-3.5 h-3.5 text-gray-300 mt-0.5 flex-shrink-0 group-hover:text-blue-500" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-gray-800 text-xs">{area.name}</span>
                            {area.tag && (
                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${
                                  area.tag === 'POPULAR'
                                    ? 'text-purple-600 border-purple-300 bg-purple-50'
                                    : 'text-orange-600 border-orange-300 bg-orange-50'
                                }`}
                              >
                                {area.tag}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-gray-400 mt-0.5">{area.description}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Hotel results */}
              {hotelSuggestions.length > 0 && (
                <div>
                  <div className="px-4 pt-3 pb-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Hotels
                  </div>
                  {hotelSuggestions.slice(0, 5).map((s) => (
                    <button
                      key={`hotel-${s.id}`}
                      onClick={() => handleSelect(s)}
                      className="w-full px-4 py-2.5 text-left hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-blue-100 transition-colors flex-shrink-0">
                          <Building2 className="w-4 h-4 text-gray-500 group-hover:text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 text-xs leading-tight truncate">
                            {s.name}
                          </p>
                          <p className="text-[10px] text-gray-400 uppercase tracking-tight mt-0.5">
                            {s.city ? `Hotel · ${s.city}` : 'Hotel'}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── No results fallback ── */}
          {showEmpty && (
            <div className="py-1">
              <button
                onClick={() => onChange(value, '', undefined)}
                className="w-full px-4 py-4 text-left hover:bg-blue-50 transition-colors group flex items-center gap-3"
              >
                <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors flex-shrink-0">
                  <Search className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm">Search for "{value}"</p>
                  <p className="text-[11px] text-gray-400 uppercase tracking-tight">
                    Global Search
                  </p>
                </div>
              </button>
            </div>
          )}

          {/* ── Loading skeleton ── */}
          {isLoading && value.length >= MIN_CHARS && (
            <div className="py-3 px-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="w-9 h-9 bg-gray-100 rounded-lg flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-gray-100 rounded w-3/4" />
                    <div className="h-2.5 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
