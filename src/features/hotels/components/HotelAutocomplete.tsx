import { useState, useRef, useEffect, useCallback } from 'react';
import { MapPin, Building2, History, TrendingUp, Loader2, Search } from 'lucide-react';
import { getHotelSuggestions, getPopularDestinations } from '../services/hotelSearchService';
import { getRecentSearches, clearRecentSearches } from '@/utils/hotelUtils';
import type { HotelSuggestion } from '../types/hotelTypes';

// Popular sub-areas for major Indian cities — shown under the matched city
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
    // "new delhi"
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

interface HotelAutocompleteProps {
  value: string;
  onChange: (location: string, code: string, hotelId?: string) => void;
  placeholder?: string;
  className?: string;
}

export default function HotelAutocomplete({
  value,
  onChange,
  placeholder,
  className,
}: HotelAutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<HotelSuggestion[]>([]);
  const [popularDestinations, setPopularDestinations] = useState<HotelSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<any[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (isOpen) {
      setRecentSearches(getRecentSearches());
    }
  }, [isOpen]);

  // Load popular destinations once for the empty-state
  useEffect(() => {
    getPopularDestinations()
      .then((data) => setPopularDestinations(data.slice(0, 6)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = useCallback(async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    if (abortControllerRef.current) abortControllerRef.current.abort();
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setIsLoading(true);
    try {
      const data = await getHotelSuggestions(query, abortController.signal);
      if (!abortController.signal.aborted) {
        const seen = new Map<string, HotelSuggestion>();
        for (const item of data) {
          const key = `${item.type}::${(item.name || '').toLowerCase()}::${(item.country || '').toLowerCase()}`;
          if (!seen.has(key)) seen.set(key, item);
        }
        setSuggestions(Array.from(seen.values()));
      }
    } catch (error: any) {
      if (!abortController.signal.aborted) console.error('Autocomplete error:', error);
    } finally {
      if (!abortController.signal.aborted) setIsLoading(false);
    }
  }, []);

  const handleInputChange = (inputValue: string) => {
    onChange(inputValue, '', undefined);
    setIsOpen(true);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (inputValue.length < 2) {
      setSuggestions([]);
      return;
    }
    debounceTimer.current = setTimeout(() => fetchSuggestions(inputValue), 500);
  };

  const handleSelect = (suggestion: HotelSuggestion) => {
    const displayValue = suggestion.name;
    if (suggestion.type === 'hotel') {
      onChange(displayValue, '', suggestion.hotelId);
    } else {
      onChange(displayValue, suggestion.destCode || suggestion.id, undefined);
    }
    setIsOpen(false);
    setSuggestions([]);
  };

  const handleAreaSelect = (cityName: string, areaName: string, cityCode: string) => {
    onChange(`${areaName}, ${cityName}`, cityCode, undefined);
    setIsOpen(false);
    setSuggestions([]);
  };



  // Separate city vs hotel suggestions
  const citySuggestions = suggestions.filter((s) => s.type === 'city');
  const hotelSuggestions = suggestions.filter((s) => s.type === 'hotel');

  // Find the first city in results that has known sub-areas.
  // Scan all city suggestions, not just the top one — so "hyd" → "hyde park" (no areas),
  // "hyderabad india" (has areas) correctly shows Hyderabad sub-areas.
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

  const showEmpty = value.length >= 2 && !isLoading && suggestions.length === 0;

  return (
    <div className="relative w-full h-full" ref={wrapperRef}>
      <div className="relative w-full h-full">
        <input
          type="text"
          value={value}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => {
            setIsOpen(true);
            if (value.length >= 2 && suggestions.length === 0) fetchSuggestions(value);
          }}
          placeholder={placeholder}
          className={className}
          autoComplete="off"
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
          </div>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-40 w-[calc(100%+48px)] -left-6 mt-1 bg-white border border-gray-200 rounded-xl shadow-2xl max-h-[440px] overflow-y-auto overflow-x-hidden thin-scrollbar">
          {/* ── Empty / recent searches ── */}
          {value.length < 2 && (
            <div className="py-2">
              {recentSearches.length > 0 && (
                <>
                  <div className="px-4 py-2 flex items-center justify-between border-b border-gray-50 mb-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Recent Searches
                    </span>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        clearRecentSearches();
                        setRecentSearches([]);
                      }}
                      className="text-[10px] font-bold text-blue-600 hover:text-blue-800 transition-colors uppercase tracking-wider cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                  {recentSearches.map((search, idx) => (
                    <button
                      key={`recent-${idx}`}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect({ ...search, id: search.hotelId || search.destCode || '' });
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-blue-100 transition-colors flex-shrink-0">
                          <History className="w-4 h-4 text-gray-500 group-hover:text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 text-sm leading-tight truncate">
                            {search.name}
                          </p>
                          <p className="text-xs text-gray-400 uppercase tracking-tight mt-0.5">
                            {new Date(search.checkIn!).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                            })}{' '}
                            -{' '}
                            {new Date(search.checkOut!).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                            })}{' '}
                            | 1 Room
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </>
              )}
              {recentSearches.length === 0 && popularDestinations.length > 0 && (
                <>
                  <div className="px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Popular Destinations
                  </div>
                  {popularDestinations.map((dest, i) => (
                    <button
                      key={`pop-${i}`}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(dest);
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                          <TrendingUp className="w-4 h-4 text-orange-500" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">
                            {dest.name || dest.id}
                          </p>
                          {dest.country && (
                            <p className="text-xs text-gray-400 uppercase tracking-tight">
                              {dest.country}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </>
              )}
            </div>
          )}

          {/* ── Typed suggestions — grouped ── */}
          {value.length >= 2 && !isLoading && suggestions.length > 0 && (
            <div className="py-1">
              {/* City results */}
              {citySuggestions.length > 0 && (
                <div>
                  {citySuggestions.slice(0, 4).map((s) => (
                    <button
                      key={`city-${s.id}`}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(s);
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors border-b border-gray-50 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-blue-100 transition-colors flex-shrink-0">
                          <MapPin className="w-4 h-4 text-gray-500 group-hover:text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 text-sm leading-tight truncate">
                            {s.name}
                          </p>
                          <p className="text-xs text-gray-400 uppercase tracking-tight mt-0.5">
                            {s.country ? `City · ${s.country}` : 'City'}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Popular sub-areas — MMT style */}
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
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleAreaSelect(
                            topCity.name.split(',')[0],
                            area.name,
                            topCity.destCode || topCity.id || '',
                          );
                        }}
                        className="w-full px-3 py-2.5 text-left hover:bg-blue-50 transition-colors rounded-lg group flex items-start gap-3"
                      >
                        <MapPin className="w-3.5 h-3.5 text-gray-300 mt-0.5 flex-shrink-0 group-hover:text-blue-500" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-gray-800 text-sm">{area.name}</span>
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
                          <p className="text-[11px] text-gray-400 mt-0.5">{area.description}</p>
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
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(s);
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-blue-100 transition-colors flex-shrink-0">
                          <Building2 className="w-4 h-4 text-gray-500 group-hover:text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 text-sm leading-tight truncate">
                            {s.name}
                          </p>
                          <p className="text-xs text-gray-400 uppercase tracking-tight mt-0.5">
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
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(value, '', undefined);
                }}
                className="w-full px-5 py-4 text-left hover:bg-blue-50 transition-colors group flex items-center gap-4"
              >
                <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                  <Search className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-[15px]">Search for "{value}"</p>
                  <p className="text-[11px] text-gray-500 uppercase tracking-tight">
                    Global Search
                  </p>
                </div>
              </button>
            </div>
          )}

          {/* ── Loading skeleton ── */}
          {isLoading && value.length >= 2 && (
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
