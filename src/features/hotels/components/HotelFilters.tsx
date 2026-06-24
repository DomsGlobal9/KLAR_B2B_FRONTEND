import { useMemo, useState, useEffect, useRef } from 'react';
import {
  FaSearch, FaMapMarkerAlt, FaStar,
  FaMoneyBillWave, FaMapPin, FaBuilding,
  FaConciergeBell, FaUtensils, FaLayerGroup
} from 'react-icons/fa';
import { MdHotel } from 'react-icons/md';
import { useLocation } from 'react-router-dom';
import type { Hotel } from '@/features/hotels/types/hotelTypes';
import HotelMapModal from './HotelMapModal';

export interface FilterState {
  starRatings: number[];
  priceRange: [number, number];
  mealTypes: string[];
  propertyTypes: string[];
  amenities: string[];
  searchText: string;
  showOnlyAltDeals: boolean;
  providers: string[];
}

interface HotelFiltersProps {
  hotels: Hotel[];
  isLoading?: boolean;
  filteredHotels?: Hotel[];
  onFilterChange?: (filters: FilterState) => void;
  activeFilters?: FilterState;
  topLocations?: { name: string; count: number }[];
  selectedLocations?: string[];
  onLocationToggle?: (loc: string) => void;
  onClearLocations?: () => void;
}

const SkeletonHotelFilters = () => (
  <div className="w-[280px] flex flex-col gap-4 animate-pulse">
    {[...Array(4)].map((_, idx) => (
      <div key={idx} className="w-[280px] h-[200px] border border-gray-200 rounded-[8px] bg-white p-4">
        <div className="h-5 bg-gray-200 rounded w-28 mb-4"></div>
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-4 bg-gray-100 rounded w-40"></div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export const parseAmenities = (amenities: any[] | undefined | null): string[] => {
  if (!amenities || !Array.isArray(amenities)) return [];
  const flat: string[] = [];
  for (const item of amenities) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed.startsWith('[')) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            parsed.forEach(p => {
              if (typeof p === 'string' && p.trim()) flat.push(p.trim());
            });
            continue;
          }
        } catch (e) {
          const cleaned = trimmed.replace(/^\[|\]$/g, '');
          cleaned.split(',').forEach(part => {
            const cleanPart = part.replace(/^["'\s]+|["'\s]+$/g, '');
            if (cleanPart) flat.push(cleanPart);
          });
          continue;
        }
      }
      if (trimmed) flat.push(trimmed);
    } else if (Array.isArray(item)) {
      item.forEach(sub => {
        if (typeof sub === 'string' && sub.trim()) flat.push(sub.trim());
      });
    }
  }
  return Array.from(new Set(flat));
};

// Known property type keywords for normalization
const PROPERTY_TYPE_KEYWORDS: Record<string, string> = {
  resort: 'Resort',
  hotel: 'Hotel',
  apartment: 'Apartment',
  villa: 'Villa',
  hostel: 'Hostel',
  guesthouse: 'Guesthouse',
  'b&b': 'B&B',
  motel: 'Motel',
  lodge: 'Lodge',
  camp: 'Camp',
  tent: 'Tent',
  cabin: 'Cabin',
  cottage: 'Cottage',
  palace: 'Hotel',
};

export const getPropertyTypeLabel = (hotel: any): string => {
  const explicit = hotel.accTypeDesc || hotel.accMultiDesc;
  if (explicit && typeof explicit === 'string' && explicit.trim().length > 2) {
    const clean = explicit.trim();
    for (const [key, label] of Object.entries(PROPERTY_TYPE_KEYWORDS)) {
      if (clean.toLowerCase().includes(key)) return label;
    }
    return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
  }

  // First scan specific sources (name, distinct descriptors) for non-hotel unique keywords
  const specificSources = [
    hotel.accTypeDesc,
    hotel.accMultiDesc,
    hotel.name || '',
    ...(hotel.amenities || []),
    ...(hotel.features || []),
  ];

  // Specific keywords to check before settling for generic 'Hotel'
  const specificEntries = Object.entries(PROPERTY_TYPE_KEYWORDS).filter(([key]) => key !== 'hotel');

  for (const src of specificSources) {
    const text = Array.isArray(src) ? src.join(' ') : String(src || '');
    const lower = text.toLowerCase();
    for (const [key, label] of specificEntries) {
      if (lower.includes(key)) return label;
    }
  }

  // Fallback to segment if it contains anything other than just 'Hotel'
  if (hotel.hotelSegment && typeof hotel.hotelSegment === 'string') {
    const cleanSeg = hotel.hotelSegment.trim();
    if (cleanSeg.toLowerCase() !== 'hotel') {
      for (const [key, label] of Object.entries(PROPERTY_TYPE_KEYWORDS)) {
        if (cleanSeg.toLowerCase().includes(key)) return label;
      }
      return cleanSeg;
    }
  }

  return 'Hotel';
};

const HotelFilters = ({
  hotels = [],
  isLoading = false,
  filteredHotels = [],
  onFilterChange,
  activeFilters,
  topLocations = [],
  selectedLocations = [],
  onLocationToggle,
  onClearLocations,
}: HotelFiltersProps) => {
  const [selectedPrices, setSelectedPrices] = useState<string[]>([]);
  const [selectedStars, setSelectedStars] = useState<number[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [selectedMealPlans, setSelectedMealPlans] = useState<string[]>([]);
  const [selectedProviders, setSelectedProviders] = useState<string[]>([]);
  const [isMapOpen, setIsMapOpen] = useState(false);

  const filterStateRef = useRef({
    prices: [] as string[],
    stars: [] as number[],
    categories: [] as string[],
    amenities: [] as string[],
    mealPlans: [] as string[],
    providers: [] as string[]
  });

  const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  // Dynamic Provider counts
  const providerCounts = useMemo(() => {
    const counts: Record<string, number> = { TJ: 0, RG: 0 };
    hotels.forEach(h => {
      if (h.source) {
        counts[h.source] = (counts[h.source] || 0) + 1;
      }
    });
    return counts;
  }, [hotels]);

  // Dynamic Star Rating counts and list
  const starRatingCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    hotels.forEach(h => {
      const rating = h.starRating || h.rating || 0;
      const r = Math.round(Number(rating));
      if (r >= 1 && r <= 5) {
        counts[r] = (counts[r] || 0) + 1;
      }
    });
    return counts;
  }, [hotels]);

  const availableStars = useMemo(() => {
    return Object.keys(starRatingCounts).map(Number).sort((a, b) => b - a);
  }, [starRatingCounts]);

  // Dynamic Property Type (Hotel Category) counts and list
  const propertyTypeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    hotels.forEach(h => {
      const label = getPropertyTypeLabel(h);
      if (label) {
        counts[label] = (counts[label] || 0) + 1;
      }
    });
    return counts;
  }, [hotels]);

  const propertyTypesList = useMemo(() => {
    return Object.keys(propertyTypeCounts).sort();
  }, [propertyTypeCounts]);

  // Dynamic Amenity counts and lists
  const [amenitySearch, setAmenitySearch] = useState('');

  const allAmenitiesWithCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    hotels.forEach(h => {
      const parsed = parseAmenities(h.amenities);
      parsed.forEach(amenity => {
        const normalized = amenity.trim().split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
        if (normalized) {
          counts[normalized] = (counts[normalized] || 0) + 1;
        }
      });
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [hotels]);

  const filteredAmenitiesList = useMemo(() => {
    let list = allAmenitiesWithCounts;
    if (amenitySearch.trim()) {
      const query = amenitySearch.toLowerCase();
      list = list.filter(item => item.name.toLowerCase().includes(query));
    }
    return list.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [allAmenitiesWithCounts, amenitySearch]);

  // Dynamic Meal Plan/Board counts from hotelBoards and mealBasis (works for both RG and TJ)
  const mealTypeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    hotels.forEach(h => {
      (h.hotelBoards || []).forEach(board => {
        if (typeof board === 'string' && board.trim()) {
          const label = board.trim().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
          counts[label] = (counts[label] || 0) + 1;
        }
      });
      if (h.mealBasis && typeof h.mealBasis === 'string' && h.mealBasis.trim()) {
        const label = h.mealBasis.trim().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
        counts[label] = (counts[label] || 0) + 1;
      }
    });
    return counts;
  }, [hotels]);

  const displayMealPlans = useMemo(() => {
    const standard = [
      'Room Only',
      'Breakfast Included',
      'Half Board',
      'Full Board',
      'All Inclusive'
    ];
    const dynamicMeals = Object.keys(mealTypeCounts);
    const all = [...standard];
    dynamicMeals.forEach(meal => {
      if (!all.includes(meal)) {
        all.push(meal);
      }
    });
    return all;
  }, [mealTypeCounts]);

  // Sync state from activeFilters when they change externally (e.g. on reset or clear)
  useEffect(() => {
    if (!activeFilters) return;

    // Price range sync
    const priceRange = activeFilters.priceRange || [0, 0];
    const prices: string[] = [];
    if (priceRange[1] > 0) {
      if (priceRange[0] <= 0 && priceRange[1] >= 1000) prices.push('under_1000');
      if (priceRange[0] <= 1000 && priceRange[1] >= 2500) prices.push('1000_2500');
      if (priceRange[0] <= 2500 && priceRange[1] >= 5000) prices.push('2500_5000');
      if (priceRange[1] >= 5000) prices.push('above_5000');
    }
    setSelectedPrices(prices);

    // Star rating sync
    setSelectedStars(activeFilters.starRatings || []);

    // Hotel categories sync (sync propertyTypes array directly now)
    setSelectedCategories(activeFilters.propertyTypes || []);

    // Amenities sync
    setSelectedAmenities(activeFilters.amenities || []);

    // Meal plans sync
    setSelectedMealPlans(activeFilters.mealTypes || []);

    // Providers sync
    setSelectedProviders(activeFilters.providers || []);

    filterStateRef.current = {
      prices,
      stars: activeFilters.starRatings || [],
      categories: activeFilters.propertyTypes || [],
      amenities: activeFilters.amenities || [],
      mealPlans: activeFilters.mealTypes || [],
      providers: activeFilters.providers || []
    };
  }, [activeFilters]);

  const toggle = (list: string[], item: string) =>
    list.includes(item) ? list.filter(x => x !== item) : [...list, item];

  const applyChanges = () => {
    const prices = filterStateRef.current.prices;
    const starRatings = filterStateRef.current.stars;
    const categories = filterStateRef.current.categories;
    const amenitiesList = filterStateRef.current.amenities;
    const mealPlans = filterStateRef.current.mealPlans;
    const providers = filterStateRef.current.providers;

    // 1. Calculate price range
    let minPriceVal = 0;
    let maxPriceVal = 0;
    if (prices.length > 0) {
      const minVals = prices.map(id => {
        if (id === 'under_1000') return 0;
        if (id === '1000_2500') return 1000;
        if (id === '2500_5000') return 2500;
        if (id === 'above_5000') return 5000;
        return 0;
      });
      const maxVals = prices.map(id => {
        if (id === 'under_1000') return 1000;
        if (id === '1000_2500') return 2500;
        if (id === '2500_5000') return 5000;
        if (id === 'above_5000') return 1000000;
        return 0;
      });
      minPriceVal = Math.min(...minVals);
      maxPriceVal = Math.max(...maxVals);
    }

    // 2. Calculate property types (categories are now the raw dynamic property type strings!)
    const propertyTypes = categories;

    // 3. Calculate amenities
    const amenities = amenitiesList;

    const nextFilters: FilterState = {
      starRatings,
      priceRange: [minPriceVal, maxPriceVal],
      mealTypes: mealPlans,
      propertyTypes,
      amenities,
      searchText: activeFilters?.searchText || '',
      showOnlyAltDeals: !!activeFilters?.showOnlyAltDeals,
      providers,
    };

    onFilterChange?.(nextFilters);
  };

  const handlePriceToggle = (id: string) => {
    setSelectedPrices(prev => {
      const next = toggle(prev, id);
      filterStateRef.current.prices = next;
      applyChanges();
      return next;
    });
  };

  const handleCategoryToggle = (id: string) => {
    setSelectedCategories(prev => {
      const next = toggle(prev, id);
      filterStateRef.current.categories = next;
      applyChanges();
      return next;
    });
  };

  const handleAmenityToggle = (id: string) => {
    setSelectedAmenities(prev => {
      const next = toggle(prev, id);
      filterStateRef.current.amenities = next;
      applyChanges();
      return next;
    });
  };

  const handleMealPlanToggle = (id: string) => {
    setSelectedMealPlans(prev => {
      const next = toggle(prev, id);
      filterStateRef.current.mealPlans = next;
      applyChanges();
      return next;
    });
  };

  const handleStarToggle = (star: number) => {
    setSelectedStars(prev => {
      const next = prev.includes(star) ? prev.filter(s => s !== star) : [...prev, star];
      filterStateRef.current.stars = next;
      applyChanges();
      return next;
    });
  };

  const handleProviderToggle = (id: string) => {
    setSelectedProviders(prev => {
      const next = toggle(prev, id);
      filterStateRef.current.providers = next;
      applyChanges();
      return next;
    });
  };

  const handleClearAll = () => {
    setSelectedPrices([]);
    setSelectedStars([]);
    setSelectedCategories([]);
    setSelectedAmenities([]);
    setSelectedMealPlans([]);
    setSelectedProviders([]);
    filterStateRef.current = {
      prices: [], stars: [], categories: [], amenities: [], mealPlans: [], providers: []
    };
    onClearLocations?.();

    const cleared: FilterState = {
      starRatings: [],
      priceRange: [0, 0],
      mealTypes: [],
      propertyTypes: [],
      amenities: [],
      searchText: '',
      showOnlyAltDeals: false,
      providers: [],
    };
    onFilterChange?.(cleared);
  };

  if (isLoading) return <SkeletonHotelFilters />;

  return (
    <div className="w-[280px] flex flex-col select-none">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 px-1">
        <h3 className="font-semibold text-gray-800 text-lg">Filters</h3>
        <button onClick={handleClearAll} className="text-blue-600 text-sm hover:underline font-medium">
          Clear All
        </button>
      </div>

      {/* Map Widget */}
      {hotels.some(h => h.latitude && h.longitude) && (
        googleMapsApiKey ? (
          <div
            onClick={() => setIsMapOpen(true)}
            className="relative w-[280px] h-28 rounded-xl overflow-hidden border border-gray-200 shadow-sm cursor-pointer group flex flex-col justify-end p-3 mb-4"
          >
            <img
              src={`https://maps.googleapis.com/maps/api/staticmap?center=${hotels.find(h => h.latitude)?.latitude},${hotels.find(h => h.longitude)?.longitude}&zoom=13&size=600x400&maptype=satellite&key=${googleMapsApiKey}`}
              alt="Satellite Map Background"
              className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-700 bg-blue-50"
            />
            <button className="relative z-10 bg-white text-[#008cff] font-extrabold border-[1.5px] border-[#008cff] rounded-lg px-4 py-2 text-[11px] shadow-sm uppercase tracking-wider hover:bg-[#f0f8ff] transition w-full flex items-center justify-center gap-1.5">
              EXPLORE ON MAP <FaMapMarkerAlt size={12} />
            </button>
          </div>
        ) : (
          <div className="w-[280px] h-28 rounded-xl border border-gray-200 bg-gray-100 flex items-center justify-center mb-4">
            <span className="text-gray-500 text-sm font-medium">Map preview unavailable</span>
          </div>
        )
      )}

      {/* ── 1. Price Range ── */}
      <div className="w-[280px] border border-gray-200 rounded-[10px] bg-white p-4 mb-3 flex flex-col gap-2.5">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-md bg-blue-50 flex items-center justify-center shrink-0">
            <FaMoneyBillWave className="text-blue-500 w-3.5 h-3.5" />
          </div>
          <h4 className="font-semibold text-sm text-gray-800" style={{ fontFamily: 'Inter, sans-serif' }}>Price Range</h4>
        </div>
        {[
          { id: 'under_1000', label: 'Under ₹1,000' },
          { id: '1000_2500', label: '₹1,000 – ₹2,500' },
          { id: '2500_5000', label: '₹2,500 – ₹5,000' },
          { id: 'above_5000', label: 'Above ₹5,000' },
        ].map(opt => {
          const checked = selectedPrices.includes(opt.id);
          return (
            <label key={opt.id} className="flex items-center gap-3 cursor-pointer group" style={{ fontFamily: 'Inter, sans-serif' }}>
              <span className={`w-[18px] h-[18px] rounded-[5px] border-2 flex items-center justify-center shrink-0 transition-all duration-150 ${checked ? 'bg-blue-500 border-blue-500' : 'border-gray-300 bg-white group-hover:border-blue-400'}`}>
                {checked && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
              </span>
              <input type="checkbox" checked={checked} onChange={() => handlePriceToggle(opt.id)} className="sr-only" />
              <span className={`text-sm transition-colors ${checked ? 'text-blue-700 font-medium' : 'text-gray-600 group-hover:text-gray-900'}`}>{opt.label}</span>
            </label>
          );
        })}
      </div>

      {/* ── Top Locations ── */}
      {topLocations && topLocations.length > 0 && (
        <div className="w-[280px] border border-gray-200 rounded-[10px] bg-white p-4 mb-3 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-md bg-pink-50 flex items-center justify-center shrink-0">
              <FaMapPin className="text-pink-500 w-3.5 h-3.5" />
            </div>
            <h4 className="font-semibold text-sm text-gray-800" style={{ fontFamily: 'Inter, sans-serif' }}>Top Locations</h4>
          </div>
          <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[140px] pr-1">
            {topLocations.map(loc => {
              const checked = selectedLocations.includes(loc.name);
              return (
                <label key={loc.name} className="flex items-center gap-3 cursor-pointer group" style={{ fontFamily: 'Inter, sans-serif' }}>
                  <span className={`w-[18px] h-[18px] rounded-[5px] border-2 flex items-center justify-center shrink-0 transition-all duration-150 ${checked ? 'bg-pink-500 border-pink-500' : 'border-gray-300 bg-white group-hover:border-pink-400'}`}>
                    {checked && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                  </span>
                  <input type="checkbox" checked={checked} onChange={() => onLocationToggle?.(loc.name)} className="sr-only" />
                  <span className={`text-sm truncate max-w-[185px] transition-colors ${checked ? 'text-pink-700 font-medium' : 'text-gray-600 group-hover:text-gray-900'}`} title={loc.name}>
                    {loc.name}<span className="text-gray-400 font-normal ml-1">({loc.count})</span>
                  </span>
                </label>
              );
            })}
          </div>
          {selectedLocations.length > 0 && (
            <button onClick={onClearLocations} className="text-pink-500 text-xs hover:underline text-left mt-1 shrink-0">Clear locations</button>
          )}
        </div>
      )}

      {/* ── 2. Star Category ── */}
      <div className="w-[280px] border border-gray-200 rounded-[10px] bg-white p-4 mb-3 flex flex-col gap-2.5">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-md bg-amber-50 flex items-center justify-center shrink-0">
            <FaStar className="text-amber-400 w-3.5 h-3.5" />
          </div>
          <h4 className="font-semibold text-sm text-gray-800" style={{ fontFamily: 'Inter, sans-serif' }}>Star Category</h4>
        </div>
        {availableStars.length === 0 ? (
          <p className="text-gray-400 text-xs py-1">No ratings available</p>
        ) : (
          availableStars.map(star => {
            const checked = selectedStars.includes(star);
            return (
              <label key={star} className="flex items-center gap-3 cursor-pointer group" style={{ fontFamily: 'Inter, sans-serif' }}>
                <span className={`w-[18px] h-[18px] rounded-[5px] border-2 flex items-center justify-center shrink-0 transition-all duration-150 ${checked ? 'bg-amber-400 border-amber-400' : 'border-gray-300 bg-white group-hover:border-amber-300'}`}>
                  {checked && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                </span>
                <input type="checkbox" checked={checked} onChange={() => handleStarToggle(star)} className="sr-only" />
                <span className={`text-sm flex items-center gap-1 transition-colors ${checked ? 'text-amber-700 font-medium' : 'text-gray-600 group-hover:text-gray-900'}`}>
                  {[...Array(star)].map((_, i) => <FaStar key={i} className="text-amber-400 w-3 h-3" />)}
                  <span className="text-gray-400 font-normal ml-1">({starRatingCounts[star]})</span>
                </span>
              </label>
            );
          })
        )}
      </div>

      {/* ── Hotel Providers ── */}
      <div className="w-[280px] border border-gray-200 rounded-[10px] bg-white p-4 mb-3 flex flex-col gap-2.5">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-md bg-indigo-50 flex items-center justify-center shrink-0">
            <FaLayerGroup className="text-indigo-500 w-3.5 h-3.5" />
          </div>
          <h4 className="font-semibold text-sm text-gray-800" style={{ fontFamily: 'Inter, sans-serif' }}>Hotel Providers</h4>
        </div>
        {[{ id: 'TJ', label: 'TripJack' }, { id: 'RG', label: 'RateGain' }].map(opt => {
          const checked = selectedProviders.includes(opt.id);
          return (
            <label key={opt.id} className="flex items-center gap-3 cursor-pointer group" style={{ fontFamily: 'Inter, sans-serif' }}>
              <span className={`w-[18px] h-[18px] rounded-[5px] border-2 flex items-center justify-center shrink-0 transition-all duration-150 ${checked ? 'bg-indigo-500 border-indigo-500' : 'border-gray-300 bg-white group-hover:border-indigo-400'}`}>
                {checked && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
              </span>
              <input type="checkbox" checked={checked} onChange={() => handleProviderToggle(opt.id)} className="sr-only" />
              <span className={`text-sm transition-colors ${checked ? 'text-indigo-700 font-medium' : 'text-gray-600 group-hover:text-gray-900'}`}>
                {opt.label} <span className="text-gray-400 font-normal">({providerCounts[opt.id] || 0})</span>
              </span>
            </label>
          );
        })}
      </div>

      {/* ── 3. Stay Type ── */}
      <div className="w-[280px] border border-gray-200 rounded-[10px] bg-white p-4 mb-3 flex flex-col gap-2.5">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-md bg-teal-50 flex items-center justify-center shrink-0">
            <MdHotel className="text-teal-500 w-4 h-4" />
          </div>
          <h4 className="font-semibold text-sm text-gray-800" style={{ fontFamily: 'Inter, sans-serif' }}>Stay Type</h4>
        </div>
        <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[150px] pr-1">
          {propertyTypesList.length === 0 ? (
            <p className="text-gray-400 text-xs py-1">No stay types available</p>
          ) : (
            propertyTypesList.map(type => {
              const checked = selectedCategories.includes(type);
              return (
                <label key={type} className="flex items-center gap-3 cursor-pointer group" style={{ fontFamily: 'Inter, sans-serif' }}>
                  <span className={`w-[18px] h-[18px] rounded-[5px] border-2 flex items-center justify-center shrink-0 transition-all duration-150 ${checked ? 'bg-teal-500 border-teal-500' : 'border-gray-300 bg-white group-hover:border-teal-400'}`}>
                    {checked && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                  </span>
                  <input type="checkbox" checked={checked} onChange={() => handleCategoryToggle(type)} className="sr-only" />
                  <span className={`text-sm transition-colors ${checked ? 'text-teal-700 font-medium' : 'text-gray-600 group-hover:text-gray-900'}`}>
                    {type} <span className="text-gray-400 font-normal">({propertyTypeCounts[type]})</span>
                  </span>
                </label>
              );
            })
          )}
        </div>
      </div>

      {/* ── 4. Amenities ── */}
      <div className="w-[280px] border border-gray-200 rounded-[10px] bg-white p-4 mb-3 flex flex-col" style={{ minHeight: '200px', maxHeight: '260px' }}>
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-md bg-violet-50 flex items-center justify-center shrink-0">
            <FaConciergeBell className="text-violet-500 w-3.5 h-3.5" />
          </div>
          <h4 className="font-semibold text-sm text-gray-800" style={{ fontFamily: 'Inter, sans-serif' }}>Amenities</h4>
        </div>
        <div className="relative mb-2 shrink-0">
          <input
            type="text"
            placeholder="Search amenities..."
            value={amenitySearch}
            onChange={(e) => setAmenitySearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-400 bg-gray-50"
            style={{ fontFamily: 'Inter, sans-serif' }}
          />
          <FaSearch className="absolute left-2.5 top-2.5 text-gray-400 w-3 h-3" />
        </div>
        <div className="flex-grow overflow-y-auto pr-1 flex flex-col gap-2.5">
          {filteredAmenitiesList.length === 0 ? (
            <p className="text-gray-400 text-xs py-1">No amenities found</p>
          ) : (
            filteredAmenitiesList.map(opt => {
              const checked = selectedAmenities.includes(opt.name);
              return (
                <label key={opt.name} className="flex items-center gap-3 cursor-pointer group" style={{ fontFamily: 'Inter, sans-serif' }}>
                  <span className={`w-[18px] h-[18px] rounded-[5px] border-2 flex items-center justify-center shrink-0 transition-all duration-150 ${checked ? 'bg-violet-500 border-violet-500' : 'border-gray-300 bg-white group-hover:border-violet-400'}`}>
                    {checked && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                  </span>
                  <input type="checkbox" checked={checked} onChange={() => handleAmenityToggle(opt.name)} className="sr-only" />
                  <span className={`text-sm transition-colors ${checked ? 'text-violet-700 font-medium' : 'text-gray-600 group-hover:text-gray-900'}`}>
                    {opt.name} <span className="text-gray-400 font-normal">({opt.count})</span>
                  </span>
                </label>
              );
            })
          )}
        </div>
      </div>

      {/* ── 5. Meal Plans ── */}
      <div className="w-[280px] border border-gray-200 rounded-[10px] bg-white p-4 mb-3 flex flex-col gap-2.5">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-md bg-orange-50 flex items-center justify-center shrink-0">
            <FaUtensils className="text-orange-500 w-3.5 h-3.5" />
          </div>
          <h4 className="font-semibold text-sm text-gray-800" style={{ fontFamily: 'Inter, sans-serif' }}>Meal Plans</h4>
        </div>
        <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[180px] pr-1">
          {displayMealPlans.map(meal => {
            const checked = selectedMealPlans.includes(meal);
            return (
              <label key={meal} className="flex items-center gap-3 cursor-pointer group" style={{ fontFamily: 'Inter, sans-serif' }}>
                <span className={`w-[18px] h-[18px] rounded-[5px] border-2 flex items-center justify-center shrink-0 transition-all duration-150 ${checked ? 'bg-orange-500 border-orange-500' : 'border-gray-300 bg-white group-hover:border-orange-400'}`}>
                  {checked && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                </span>
                <input type="checkbox" checked={checked} onChange={() => handleMealPlanToggle(meal)} className="sr-only" />
                <span className={`text-sm transition-colors ${checked ? 'text-orange-700 font-medium' : 'text-gray-600 group-hover:text-gray-900'}`}>
                  {meal} <span className="text-gray-400 font-normal">({mealTypeCounts[meal] || 0})</span>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Map Modal Overlay */}
      <HotelMapModal
        hotels={filteredHotels.length > 0 ? filteredHotels : hotels}
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
      />
    </div>
  );
};

export default HotelFilters;
