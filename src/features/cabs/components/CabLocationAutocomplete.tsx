import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { searchCabLocations, getCabLatLong } from '@/api/cabs.api';

interface CabLocation {
  place_id: string;
  description: string;
  structured_formatting?: {
    main_text: string;
    secondary_text: string;
  };
  lat?: number;
  long?: number;
}

const POPULAR_LOCATIONS: CabLocation[] = [
  { 
    place_id: 'pop_del_air', 
    description: 'Indira Gandhi International Airport (DEL), Delhi', 
    structured_formatting: { main_text: 'Delhi Airport (IGI)', secondary_text: 'New Delhi, Delhi, India' },
    lat: 28.5562, long: 77.0878 
  },
  { 
    place_id: 'pop_del_rly', 
    description: 'New Delhi Railway Station, Bhavbhuti Marg, Delhi', 
    structured_formatting: { main_text: 'New Delhi Railway Station', secondary_text: 'Bhavbhuti Marg, New Delhi, India' },
    lat: 28.6431, long: 77.2223 
  },
  { 
    place_id: 'pop_mum', 
    description: 'Mumbai, Maharashtra, India', 
    structured_formatting: { main_text: 'Mumbai', secondary_text: 'Maharashtra, India' },
    lat: 19.0760, long: 72.8777 
  },
  { 
    place_id: 'pop_hyd', 
    description: 'Hyderabad, Telangana, India', 
    structured_formatting: { main_text: 'Hyderabad', secondary_text: 'Telangana, India' },
    lat: 17.3850, long: 78.4867 
  },
  { 
    place_id: 'pop_del', 
    description: 'Delhi, India', 
    structured_formatting: { main_text: 'Delhi', secondary_text: 'India' },
    lat: 28.6139, long: 77.2090 
  },
  { 
    place_id: 'pop_lon', 
    description: 'London, United Kingdom', 
    structured_formatting: { main_text: 'London', secondary_text: 'United Kingdom' },
    lat: 51.5074, long: -0.1278 
  },
  { 
    place_id: 'pop_lhr', 
    description: 'London Heathrow Airport (LHR), London', 
    structured_formatting: { main_text: 'London Heathrow Airport', secondary_text: '(LHR), London, UK' },
    lat: 51.4700, long: -0.4543 
  },
  { 
    place_id: 'pop_blr', 
    description: 'Bangalore, Karnataka, India', 
    structured_formatting: { main_text: 'Bangalore', secondary_text: 'Karnataka, India' },
    lat: 12.9716, long: 77.5946 
  },
  { 
    place_id: 'pop_pun', 
    description: 'Pune, Maharashtra, India', 
    structured_formatting: { main_text: 'Pune', secondary_text: 'Maharashtra, India' },
    lat: 18.5204, long: 73.8567 
  }
];

interface CabLocationAutocompleteProps {
  value: string;
  onChange: (value: string, coords?: { lat: number, long: number }) => void;
  placeholder?: string;
  className?: string;
}

export default function CabLocationAutocomplete({
  value,
  onChange,
  placeholder = 'Search location...',
  className = '',
}: CabLocationAutocompleteProps) {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<CabLocation[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = async (searchTerm: string) => {
    if (searchTerm.length < 3) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await searchCabLocations(searchTerm);
      const predictions = response?.response?.predictions || [];
      
      // If API returns no results, we still show our filtered fallbacks
      setSuggestions(predictions);
    } catch (error) {
      console.error('Error fetching cab locations:', error);
      setSuggestions([]); // Fallback to local filtering will happen in render
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setQuery(newValue);
    onChange(newValue);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      fetchSuggestions(newValue);
    }, 400);

    setShowSuggestions(true);
  };

  const handleSelectLocation = async (location: CabLocation) => {
    setQuery(location.description);
    setShowSuggestions(false);

    // If it's a popular location with hardcoded coords, use them
    if (location.lat && location.long) {
      onChange(location.description, { lat: location.lat, long: location.long });
      return;
    }

    setIsLoading(true);
    try {
      const latLongRes = await getCabLatLong(location.place_id);
      const coords = latLongRes?.response;
      if (coords?.lat && coords?.lng) {
        onChange(location.description, { lat: coords.lat, long: coords.lng });
      } else {
        onChange(location.description);
      }
    } catch (error) {
      console.error('Error selecting location:', error);
      onChange(location.description);
    } finally {
      setIsLoading(false);
    }
  };

  const getVisibleSuggestions = () => {
    // If we have API suggestions, show those
    if (suggestions.length > 0) return suggestions;
    
    // If query is small or loading or empty results, show filtered popular locations
    if (!query) return POPULAR_LOCATIONS;
    
    const lowerQuery = query.toLowerCase();
    return POPULAR_LOCATIONS.filter(loc => 
      loc.description.toLowerCase().includes(lowerQuery) || 
      loc.structured_formatting?.main_text.toLowerCase().includes(lowerQuery)
    );
  };

  const visibleSuggestions = getVisibleSuggestions();

  return (
    <div className="relative w-full h-full" ref={containerRef}>
      <div className="relative w-full h-full flex items-center">
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => setShowSuggestions(true)}
          placeholder={placeholder}
          className={`w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none placeholder:text-gray-400 ${className}`}
        />
        {isLoading && <Loader2 className="w-4 h-4 text-orange-500 animate-spin ml-2" />}
      </div>

      {showSuggestions && (visibleSuggestions.length > 0 || isLoading) && (
        <div className="absolute top-[calc(100%+8px)] left-0 right-0 bg-white border border-gray-100 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] z-[100] max-h-80 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="sticky top-0 bg-gray-50 px-4 py-2 border-b border-gray-100 flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              {suggestions.length > 0 ? "Search Results" : "Popular Destinations"}
            </span>
            {isLoading && <Loader2 className="w-3 h-3 text-orange-500 animate-spin" />}
          </div>
          
          <ul className="py-2">
            {visibleSuggestions.map((loc) => (
              <li key={loc.place_id}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault(); // Prevent blur before selection
                    handleSelectLocation(loc);
                  }}
                  className="w-full px-5 py-3 text-left hover:bg-orange-50/50 focus:bg-orange-50/50 focus:outline-none transition-colors group border-b border-gray-50 last:border-0"
                >
                  <div className="flex items-start gap-4">
                    <div className="mt-1 p-1.5 bg-gray-50 rounded-lg group-hover:bg-white transition-colors">
                      <MapPin className="w-4 h-4 text-gray-400 group-hover:text-orange-500 transition-colors" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-bold text-gray-900 line-clamp-1 leading-tight mb-0.5">
                        {loc.structured_formatting?.main_text || loc.description.split(',')[0]}
                      </p>
                      <p className="text-[11px] font-medium text-gray-500 line-clamp-1">
                        {loc.structured_formatting?.secondary_text || loc.description.split(',').slice(1).join(',').trim()}
                      </p>
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
