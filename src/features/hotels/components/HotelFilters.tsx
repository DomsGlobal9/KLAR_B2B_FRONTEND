import { useMemo, useState, useEffect } from 'react';
import { FaSearch, FaMapMarkerAlt, FaStar } from 'react-icons/fa';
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
}

interface HotelFiltersProps {
  hotels: Hotel[];
  isLoading?: boolean;
  filteredHotels?: Hotel[];
  onFilterChange?: (filters: FilterState) => void;
  activeFilters?: FilterState;
}

const SkeletonHotelFilters = () => (
  <div className="w-full bg-white rounded-lg shadow-sm p-4 border border-gray-100 animate-pulse">
    <div className="flex justify-between items-center mb-6">
      <div className="h-5 bg-gray-200 rounded w-16"></div>
      <div className="h-4 bg-gray-100 rounded w-12"></div>
    </div>

    <div className="h-28 bg-gray-100 rounded-xl mb-6"></div>

    <div className="mb-8">
      <div className="h-4 bg-gray-200 rounded w-32 mb-4"></div>
      <div className="flex flex-wrap gap-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-8 bg-gray-100 rounded-full w-20"></div>
        ))}
      </div>
    </div>

    <div className="h-10 bg-gray-50 rounded-xl mb-8"></div>

    <div className="mb-8">
      <div className="h-4 bg-gray-200 rounded w-24 mb-4"></div>
      <div className="flex gap-2">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-10 bg-gray-100 rounded-xl flex-1"></div>
        ))}
      </div>
    </div>

    <div>
      <div className="h-4 bg-gray-200 rounded w-28 mb-4"></div>
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-8 bg-gray-50 rounded-lg w-full"></div>
        ))}
      </div>
    </div>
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

/** Scan all possible sources for meal types in a hotel */
const getHotelMealTypes = (hotel: Hotel): string[] => {
  const types = new Set<string>();

  // 1. Primary source from API: hotelBoards
  if (Array.isArray(hotel.hotelBoards) && hotel.hotelBoards.length > 0) {
    hotel.hotelBoards.forEach(b => {
      if (typeof b === 'string' && b.trim()) {
        const titleCase = b.trim().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
        types.add(titleCase);
      }
    });
  }

  return Array.from(types);
};

const AMENITIES_SHOW_INITIAL = 5;

const HotelFilters = ({ hotels = [], isLoading = false, filteredHotels = [], onFilterChange, activeFilters }: HotelFiltersProps) => {
  const location = useLocation();
  const [filters, setFilters] = useState<FilterState>(() => ({
    starRatings: [],
    priceRange: [0, 0], // will be initialised from data
    mealTypes: [],
    propertyTypes: location.state?.propertyType ? [location.state.propertyType] : [],
    amenities: [],
    searchText: '',
    showOnlyAltDeals: false,
  }));
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);

  useEffect(() => {
    if (location.state?.propertyType) {
      setFilters(prev => ({
        ...prev,
        propertyTypes: [location.state.propertyType]
      }));
    }
  }, [location.state?.propertyType]);

  // ── Derived price range from real data ──────────────────────────────────────
  const { minPrice, maxPrice } = useMemo(() => {
    if (!hotels.length) return { minPrice: 0, maxPrice: 50000 };
    const prices = hotels.map((h) => h.price || 0).filter((p) => p > 0);
    if (!prices.length) return { minPrice: 0, maxPrice: 50000 };
    return { minPrice: Math.min(...prices), maxPrice: Math.max(...prices) };
  }, [hotels]);

  // Effective source of truth
  const currentFilters = activeFilters || filters;
  const safeFilters = {
    starRatings: currentFilters.starRatings || [],
    priceRange: currentFilters.priceRange || [0, 0],
    mealTypes: currentFilters.mealTypes || [],
    propertyTypes: currentFilters.propertyTypes || [],
    amenities: currentFilters.amenities || [],
    searchText: currentFilters.searchText || '',
    showOnlyAltDeals: !!currentFilters.showOnlyAltDeals,
  };

  // Initialise price range only once data arrives
  const effectiveMax = safeFilters.priceRange[1] === 0 ? maxPrice : safeFilters.priceRange[1];
  const effectiveMin = safeFilters.priceRange[0] === 0 ? minPrice : safeFilters.priceRange[0];

  // ── Star counts ──────────────────────────────────────────────────────────────
  const starCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    hotels.forEach((h) => {
      const s = h.starRating || 0;
      if (s > 0) counts[s] = (counts[s] || 0) + 1;
    });
    return counts;
  }, [hotels]);

  const availableStars = useMemo(
    () => Object.keys(starCounts).map(Number).sort((a, b) => b - a),
    [starCounts],
  );

  // ── Meal type counts ─────────────────────────────────────────────────────────
  const mealTypeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    hotels.forEach((h) => {
      const labels = getHotelMealTypes(h);
      labels.forEach(label => {
        counts[label] = (counts[label] || 0) + 1;
      });
    });
    return counts;
  }, [hotels]);

  const availableMealTypes = useMemo(() => Object.keys(mealTypeCounts), [mealTypeCounts]);

  // ── Property type counts ─────────────────────────────────────────────────────
  const propertyTypeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    hotels.forEach((h) => {
      const label = getPropertyTypeLabel(h);
      if (label) counts[label] = (counts[label] || 0) + 1;
    });
    return counts;
  }, [hotels]);

  const availablePropertyTypes = useMemo(() => Object.keys(propertyTypeCounts), [propertyTypeCounts]);

  // ── Amenity counts ───────────────────────────────────────────────────────────
  const { amenityList, amenityCounts } = useMemo(() => {
    const counts: Record<string, number> = {};
    hotels.forEach((h) => {
      const flat = parseAmenities(h.amenities);
      flat.forEach((key) => {
        counts[key] = (counts[key] || 0) + 1;
      });
    });
    // Sort by frequency desc
    const list = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name);
    return { amenityList: list, amenityCounts: counts };
  }, [hotels]);

  const visibleAmenities = showAllAmenities ? amenityList : amenityList.slice(0, AMENITIES_SHOW_INITIAL);
  const hiddenCount = amenityList.length - AMENITIES_SHOW_INITIAL;

  // ── Filter update helpers ────────────────────────────────────────────────────
  const update = (partial: Partial<FilterState>) => {
    const next: FilterState = {
      ...safeFilters,
      ...partial,
      priceRange: partial.priceRange ?? ([effectiveMin, effectiveMax] as [number, number]),
    };
    if (partial.priceRange) next.priceRange = partial.priceRange;
    setFilters(next);
    onFilterChange?.(next);
  };

  const toggle = <T,>(list: T[], item: T): T[] =>
    list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

  const handleStarChange = (star: number) => update({ starRatings: toggle(safeFilters.starRatings, star) });

  const handleMealTypeChange = (type: string) =>
    update({ mealTypes: toggle(safeFilters.mealTypes, type) });

  const handlePropertyTypeChange = (type: string) =>
    update({ propertyTypes: toggle(safeFilters.propertyTypes, type) });

  const handleAmenityChange = (amenity: string) =>
    update({ amenities: toggle(safeFilters.amenities, amenity) });

  const handlePriceChange = (max: number) =>
    update({ priceRange: [effectiveMin, max] });

  const handleSearchChange = (text: string) => update({ searchText: text });

  const handleClearAll = () => {
    const cleared: FilterState = {
      starRatings: [],
      priceRange: [minPrice, maxPrice],
      mealTypes: [],
      propertyTypes: [],
      amenities: [],
      searchText: '',
      showOnlyAltDeals: false,
    };
    setFilters(cleared);
    onFilterChange?.(cleared);
  };

  // ── Render ───────────────────────────────────────────────────────────────────
  if (isLoading) return <SkeletonHotelFilters />;

  return (
    <div className="w-full bg-white rounded-lg shadow-sm p-4 border border-gray-100">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-gray-800">Filters</h3>
        <button onClick={handleClearAll} className="text-blue-600 text-sm hover:underline">
          Clear All
        </button>
      </div>

      {/* Map Widget (No Fallback) */}
      {hotels.some(h => h.latitude && h.longitude) && (
        <div
          onClick={() => setIsMapOpen(true)}
          className="relative mb-6 rounded-xl overflow-hidden border border-gray-100 shadow-sm cursor-pointer group h-28 flex flex-col justify-end p-3"
        >
          <img
            src={`https://maps.googleapis.com/maps/api/staticmap?center=${hotels.find(h => h.latitude)?.latitude},${hotels.find(h => h.longitude)?.longitude}&zoom=13&size=600x400&maptype=satellite&key=AIzaSyCJQ2BOwkC6OL58ctcZRXwmLBqWuJ2Q1mg`}
            alt="Satellite Map Background"
            className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-700 bg-blue-50"
          />
          <button
            className="relative z-10 bg-white text-[#008cff] font-extrabold border-[1.5px] border-[#008cff] rounded-lg px-4 py-2 text-[11px] shadow-sm uppercase tracking-wider hover:bg-[#f0f8ff] transition w-full flex items-center justify-center gap-1.5"
          >
            EXPLORE ON MAP <FaMapMarkerAlt size={12} />
          </button>
        </div>
      )}

      {/* Suggested For You - Modern Pills */}
      {(availableStars.includes(5) || availableStars.includes(4) || amenityList.some((a: string) => a.toLowerCase().includes('breakfast'))) && (
        <div className="mb-6 pb-6 border-b border-gray-100">
          <h4 className="font-bold text-gray-900 mb-3 text-sm">Suggested For You</h4>
          <div className="flex flex-wrap gap-2">
            {hotels.some(h => h.altDeal) && (
              <button
                onClick={() => update({ showOnlyAltDeals: !safeFilters.showOnlyAltDeals })}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all outline-none border ${safeFilters.showOnlyAltDeals
                    ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
              >
                Alternative Deals <span className="text-gray-400 font-normal">({hotels.filter(h => h.altDeal).length})</span>
              </button>
            )}
            {availableStars.includes(5) && (
              <button
                onClick={() => handleStarChange(5)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all outline-none border ${safeFilters.starRatings.includes(5)
                    ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
              >
                5 Star <span className="text-gray-400 font-normal">({starCounts[5]})</span>
              </button>
            )}
            {availableStars.includes(4) && (
              <button
                onClick={() => handleStarChange(4)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all outline-none border ${safeFilters.starRatings.includes(4)
                    ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
              >
                4 Star <span className="text-gray-400 font-normal">({starCounts[4]})</span>
              </button>
            )}
            {amenityList.find((a: string) => a.toLowerCase().includes('breakfast')) && (
              <button
                onClick={() => handleAmenityChange(amenityList.find((a: string) => a.toLowerCase().includes('breakfast'))!)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all outline-none border ${safeFilters.amenities.includes(amenityList.find((a: string) => a.toLowerCase().includes('breakfast'))!)
                    ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
              >
                Breakfast <span className="text-gray-400 font-normal">({amenityCounts[amenityList.find((a: string) => a.toLowerCase().includes('breakfast'))!]})</span>
              </button>
            )}
            {amenityList.find((a: string) => a.toLowerCase().includes('pool')) && (
              <button
                onClick={() => handleAmenityChange(amenityList.find((a: string) => a.toLowerCase().includes('pool'))!)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all outline-none border ${safeFilters.amenities.includes(amenityList.find((a: string) => a.toLowerCase().includes('pool'))!)
                    ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
              >
                Swimming Pool <span className="text-gray-400 font-normal">({amenityCounts[amenityList.find((a: string) => a.toLowerCase().includes('pool'))!]})</span>
              </button>
            )}
            {amenityList.find((a: string) => a.toLowerCase().includes('wifi') || a.toLowerCase().includes('wi-fi')) && (
              <button
                onClick={() => handleAmenityChange(amenityList.find((a: string) => a.toLowerCase().includes('wifi') || a.toLowerCase().includes('wi-fi'))!)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all outline-none border ${safeFilters.amenities.includes(amenityList.find((a: string) => a.toLowerCase().includes('wifi') || a.toLowerCase().includes('wi-fi'))!)
                    ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
              >
                Free WiFi <span className="text-gray-400 font-normal">({amenityCounts[amenityList.find((a: string) => a.toLowerCase().includes('wifi') || a.toLowerCase().includes('wi-fi'))!]})</span>
              </button>
            )}
            {amenityList.find((a: string) => a.toLowerCase().includes('spa')) && (
              <button
                onClick={() => handleAmenityChange(amenityList.find((a: string) => a.toLowerCase().includes('spa'))!)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all outline-none border ${safeFilters.amenities.includes(amenityList.find((a: string) => a.toLowerCase().includes('spa'))!)
                    ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
              >
                Spa / Wellness <span className="text-gray-400 font-normal">({amenityCounts[amenityList.find((a: string) => a.toLowerCase().includes('spa'))!]})</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Location / Hotel Name Search */}
      <div className="relative mb-6 group">
        <FaSearch className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={14} />
        <input
          type="text"
          value={safeFilters.searchText}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search location or hotel name..."
          className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white transition-all font-medium"
        />
      </div>

      {/* Star Category - Modern Row Selector */}
      {availableStars.length > 0 && (
        <div className="mb-6">
          <h4 className="font-bold text-gray-900 mb-3 text-sm">Star Category</h4>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].filter(star => availableStars.includes(star)).map((star) => (
              <button
                key={star}
                onClick={() => handleStarChange(star)}
                className={`flex-1 py-2 flex flex-col items-center justify-center rounded-xl border transition-all ${safeFilters.starRatings.includes(star)
                    ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                  }`}
              >
                <div className="flex items-center text-xs font-bold mb-0.5">
                  {star} <FaStar className={safeFilters.starRatings.includes(star) ? 'text-blue-600 ml-1' : 'text-gray-400 ml-1'} size={10} />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Meal Type */}
      {availableMealTypes.length > 0 && (
        <div className="mb-6">
          <h4 className="font-bold text-gray-900 mb-3 text-sm">Meal Type</h4>
          <div className="flex flex-wrap gap-2">
            {availableMealTypes.map((type) => (
              <button
                key={type}
                onClick={() => handleMealTypeChange(type)}
                className={`px-3 py-1.5 flex-grow text-left rounded-lg text-xs font-semibold transition-all border flex items-center justify-between ${safeFilters.mealTypes.includes(type)
                    ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
              >
                <span>{type}</span>
                <span className="text-gray-400 font-normal text-[10px] ml-2 bg-gray-100/50 px-1.5 py-0.5 rounded">
                  {mealTypeCounts[type]}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Property Type */}
      {availablePropertyTypes.length > 0 && (
        <div className="mb-6">
          <h4 className="font-bold text-gray-900 mb-3 text-sm">Property Type</h4>
          <div className="flex flex-wrap gap-2">
            {availablePropertyTypes.map((type) => (
              <button
                key={type}
                onClick={() => handlePropertyTypeChange(type)}
                className={`px-3 py-1.5 flex-grow text-left rounded-lg text-xs font-semibold transition-all border flex items-center justify-between ${safeFilters.propertyTypes.includes(type)
                    ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
              >
                <span>{type}</span>
                <span className="text-gray-400 font-normal text-[10px] ml-2 bg-gray-100/50 px-1.5 py-0.5 rounded">
                  {propertyTypeCounts[type]}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      {maxPrice > 0 && (
        <div className="mb-6">
          <h4 className="font-medium mb-3 text-gray-700">Price Range</h4>
          <input
            type="range"
            min={minPrice}
            max={maxPrice}
            value={effectiveMax}
            onChange={(e) => handlePriceChange(parseInt(e.target.value))}
            className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>₹ {minPrice.toLocaleString()}</span>
            <span>₹ {effectiveMax.toLocaleString()}{effectiveMax >= maxPrice ? '+' : ''}</span>
          </div>
        </div>
      )}

      {/* Amenities */}
      {amenityList.length > 0 && (
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-bold text-gray-900 text-sm">Amenities</h4>
            {amenityList.length > AMENITIES_SHOW_INITIAL && (
              <button
                className="text-blue-600 font-bold text-[10px] uppercase tracking-wide hover:underline bg-blue-50 px-2 py-1 rounded"
                onClick={() => setShowAllAmenities((v) => !v)}
              >
                {showAllAmenities ? 'Show Less' : `+${hiddenCount} More`}
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {visibleAmenities.map((item) => (
              <button
                key={item}
                onClick={() => handleAmenityChange(item)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${safeFilters.amenities.includes(item)
                    ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
              >
                {item} <span className="text-gray-400 font-normal ml-1">({amenityCounts[item]})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {hotels.length === 0 && (
        <p className="text-gray-400 text-xs text-center py-4">
          Filters will appear after search results load.
        </p>
      )}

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
