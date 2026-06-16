import { useState, useRef, useEffect, useCallback } from 'react';
import { MapPin, Building2, History, TrendingUp, Loader2, Search } from 'lucide-react';
import { getHotelSuggestions, getPopularDestinations } from '../services/hotelSearchService';
import { getRecentSearches } from '@/utils/hotelUtils';
import type { HotelSuggestion } from '../types/hotelTypes';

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
  const [isLoading, setIsLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [popularDestinations, setPopularDestinations] = useState<HotelSuggestion[]>([]);

  useEffect(() => {
    getPopularDestinations().then(data => {
      if (data && data.length > 0) setPopularDestinations(data);
    });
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
    if (query.length < 2) { setSuggestions([]); return; }

    if (abortControllerRef.current) abortControllerRef.current.abort();
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setIsLoading(true);
    try {
      const data = await getHotelSuggestions(query, abortController.signal);
      if (!abortController.signal.aborted) {
        // Client-side final dedup: same name + same country = same entry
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
    if (inputValue.length < 2) { setSuggestions([]); return; }
    debounceTimer.current = setTimeout(() => fetchSuggestions(inputValue), 300);
  };

  const handleSelect = (suggestion: HotelSuggestion) => {
    const displayValue = suggestion.name;
    if (suggestion.type === 'hotel') {
      onChange(displayValue, '', suggestion.hotelId);
    } else {
      onChange(displayValue, suggestion.destCode || suggestion.id, undefined);
    }
    setIsOpen(false);
  };

  const recentSearches = getRecentSearches();

  return (
    <div className="relative w-full h-full" ref={wrapperRef}>
      <div className="relative w-full h-full">
        <input
          type="text"
          value={value}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className={className}
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
          </div>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl max-h-[400px] overflow-y-auto overflow-x-hidden thin-scrollbar">
          {value.length < 2 ? (
            <div className="py-2">
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div className="mb-4">
                  <div className="px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Recent Searches
                  </div>
                  {recentSearches.map((search, idx) => (
                    <button
                      key={`recent-${idx}`}
                      onClick={() => handleSelect({ ...search, id: search.hotelId || search.destCode || '' })}
                      className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0"
                    >
                      <div className="flex items-start gap-3">
                        <History className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="font-semibold text-gray-900 text-sm leading-tight">{search.name}</p>
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            {new Date(search.checkIn!).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} -{' '}
                            {new Date(search.checkOut!).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} | 1 Room
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Popular Destinations */}
              <div>
                <div className="px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Popular Destinations
                </div>
                {popularDestinations.map((dest) => (
                  <button
                    key={`pop-${dest.id}`}
                    onClick={() => handleSelect(dest)}
                    className="w-full px-4 py-2.5 text-left hover:bg-blue-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <TrendingUp className="w-4 h-4 text-blue-500" />
                      <span className="font-medium text-gray-700 text-sm">{dest.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-1">
              {suggestions.length > 0 ? (
                suggestions.map((suggestion) => (
                  <button
                    key={`${suggestion.type}-${suggestion.id}`}
                    onClick={() => handleSelect(suggestion)}
                    className="w-full px-5 py-3 text-left hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-blue-100 transition-colors flex-shrink-0">
                        {suggestion.type === 'city' ? (
                          <MapPin className="w-5 h-5 text-gray-500 group-hover:text-blue-600" />
                        ) : (
                          <Building2 className="w-5 h-5 text-gray-500 group-hover:text-blue-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900 text-[15px] leading-tight truncate">
                          {suggestion.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5 uppercase tracking-tight">
                          {suggestion.type === 'city'
                            ? suggestion.country
                              ? `City · ${suggestion.country}`
                              : 'City'
                            : `Hotel · ${suggestion.city || ''}${suggestion.country ? `, ${suggestion.country}` : ''}`
                          }
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              ) : !isLoading && (
                <div className="py-1">
                  <button
                    onClick={() => onChange(value, '', undefined)}
                    className="w-full px-5 py-4 text-left hover:bg-blue-50 transition-colors border-b border-gray-50 group flex items-center gap-4"
                  >
                    <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                      <Search className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-[15px]">Search for "{value}"</p>
                      <p className="text-[11px] text-gray-500 uppercase tracking-tight">Global Search</p>
                    </div>
                  </button>
                  <div className="px-5 py-6 text-center bg-gray-50/20">
                    <p className="text-[11px] text-gray-400">Click above to search this exact location</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
