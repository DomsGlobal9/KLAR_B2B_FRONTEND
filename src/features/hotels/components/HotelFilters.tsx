import React, { useMemo, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import type { Hotel } from '@/features/hotels/types/hotelTypes';

export interface FilterState {
  starRatings: number[];
  priceRange: [number, number];
  mealTypes: string[];
  propertyTypes: string[];
  amenities: string[];
  searchText: string;
}

interface HotelFiltersProps {
  hotels: Hotel[];
  onFilterChange?: (filters: FilterState) => void;
}

// Known meal/board type keywords to scan from amenities / hotelSegment
const MEAL_TYPE_KEYWORDS: Record<string, string> = {
  'room only': 'Room Only',
  'ro': 'Room Only',
  'bed and breakfast': 'Bed and Breakfast',
  'bb': 'Bed and Breakfast',
  'b&b': 'Bed and Breakfast',
  'half board': 'Half Board',
  'hb': 'Half Board',
  'full board': 'Full Board',
  'fb': 'Full Board',
  'all inclusive': 'All Inclusive',
  'ai': 'All Inclusive',
  'all-inclusive': 'All Inclusive',
};

// Known property type keywords
const PROPERTY_TYPE_KEYWORDS: Record<string, string> = {
  'hotel': 'Hotel',
  'apartment': 'Apartment',
  'villa': 'Villa',
  'resort': 'Resort',
  'hostel': 'Hostel',
  'guesthouse': 'Guesthouse',
  'b&b': 'B&B',
  'motel': 'Motel',
};

/** Extracts the canonical meal type label from a raw string, or null if no match */
const getMealTypeLabel = (raw: string): string | null => {
  const lower = raw.toLowerCase().trim();
  for (const [key, label] of Object.entries(MEAL_TYPE_KEYWORDS)) {
    if (lower === key || lower.includes(key)) return label;
  }
  return null;
};

/** Extracts the canonical property type label from hotel data */
const getPropertyTypeLabel = (hotel: Hotel): string | null => {
  const sources = [
    hotel.hotelSegment,
    ...(hotel.amenities || []),
    ...(hotel.features || []),
    hotel.name || '',
  ];
  for (const src of sources) {
    const text = Array.isArray(src) ? src.join(' ') : String(src || '');
    const lower = text.toLowerCase();
    for (const [key, label] of Object.entries(PROPERTY_TYPE_KEYWORDS)) {
      if (lower.includes(key)) return label;
    }
  }
  return 'Hotel'; // default
};

/** Scan all possible sources for a meal type in a hotel */
const getHotelMealType = (hotel: Hotel): string | null => {
  const sources: string[] = [
    ...(hotel.features || []),
    ...(hotel.amenities || []),
    ...(Array.isArray(hotel.hotelSegment) ? hotel.hotelSegment : [hotel.hotelSegment || '']),
  ];
  for (const src of sources) {
    const label = getMealTypeLabel(src);
    if (label) return label;
  }
  return null;
};

const AMENITIES_SHOW_INITIAL = 5;

const HotelFilters = ({ hotels, onFilterChange }: HotelFiltersProps) => {
  const [filters, setFilters] = useState<FilterState>({
    starRatings: [],
    priceRange: [0, 0], // will be initialised from data
    mealTypes: [],
    propertyTypes: [],
    amenities: [],
    searchText: '',
  });
  const [showAllAmenities, setShowAllAmenities] = useState(false);

  // ── Derived price range from real data ──────────────────────────────────────
  const { minPrice, maxPrice } = useMemo(() => {
    if (!hotels.length) return { minPrice: 0, maxPrice: 50000 };
    const prices = hotels.map((h) => h.price || 0).filter((p) => p > 0);
    if (!prices.length) return { minPrice: 0, maxPrice: 50000 };
    return { minPrice: Math.min(...prices), maxPrice: Math.max(...prices) };
  }, [hotels]);

  // Initialise price range only once data arrives
  const effectiveMax = filters.priceRange[1] === 0 ? maxPrice : filters.priceRange[1];
  const effectiveMin = filters.priceRange[0] === 0 ? minPrice : filters.priceRange[0];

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
      const label = getHotelMealType(h);
      if (label) counts[label] = (counts[label] || 0) + 1;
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
      const seen = new Set<string>();
      (h.amenities || []).forEach((a) => {
        const key = a.trim();
        if (key && !seen.has(key)) {
          seen.add(key);
          counts[key] = (counts[key] || 0) + 1;
        }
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
      ...filters,
      ...partial,
      priceRange: partial.priceRange ?? ([effectiveMin, effectiveMax] as [number, number]),
    };
    // If caller provided priceRange, use it
    if (partial.priceRange) next.priceRange = partial.priceRange;
    setFilters(next);
    onFilterChange?.(next);
  };

  const toggle = <T,>(list: T[], item: T): T[] =>
    list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

  const handleStarChange = (star: number) => update({ starRatings: toggle(filters.starRatings, star) });

  const handleMealTypeChange = (type: string) =>
    update({ mealTypes: toggle(filters.mealTypes, type) });

  const handlePropertyTypeChange = (type: string) =>
    update({ propertyTypes: toggle(filters.propertyTypes, type) });

  const handleAmenityChange = (amenity: string) =>
    update({ amenities: toggle(filters.amenities, amenity) });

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
    };
    setFilters(cleared);
    onFilterChange?.(cleared);
  };

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="w-full bg-white rounded-lg shadow-sm p-4 border border-gray-100">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-gray-800">Filters</h3>
        <button onClick={handleClearAll} className="text-blue-600 text-sm hover:underline">
          Clear All
        </button>
      </div>

      {/* Location / Hotel Name Search */}
      <div className="relative mb-6">
        <FaSearch className="absolute left-3 top-3 text-gray-400" />
        <input
          type="text"
          value={filters.searchText}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="location / hotel name"
          className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Star Category */}
      {availableStars.length > 0 && (
        <div className="mb-6">
          <h4 className="font-medium mb-3 text-gray-700">Star Category</h4>
          <div className="space-y-2">
            {availableStars.map((star) => (
              <div key={star} className="flex items-center justify-between">
                <label className="flex items-center space-x-2 text-gray-600 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.starRatings.includes(star)}
                    onChange={() => handleStarChange(star)}
                    className="rounded text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span>{star} Star</span>
                </label>
                <span className="text-gray-400 text-xs">({starCounts[star]})</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Meal Type */}
      {availableMealTypes.length > 0 && (
        <div className="mb-6">
          <h4 className="font-medium mb-3 text-gray-700">Meal Type</h4>
          <div className="space-y-2">
            {availableMealTypes.map((type) => (
              <div key={type} className="flex items-center justify-between">
                <label className="flex items-center space-x-2 text-gray-600 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.mealTypes.includes(type)}
                    onChange={() => handleMealTypeChange(type)}
                    className="rounded text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span>{type}</span>
                </label>
                <span className="text-gray-400 text-xs">({mealTypeCounts[type]})</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Property Type */}
      {availablePropertyTypes.length > 0 && (
        <div className="mb-6">
          <h4 className="font-medium mb-3 text-gray-700">Property Type</h4>
          <div className="space-y-2">
            {availablePropertyTypes.map((type) => (
              <div key={type} className="flex items-center justify-between">
                <label className="flex items-center space-x-2 text-gray-600 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.propertyTypes.includes(type)}
                    onChange={() => handlePropertyTypeChange(type)}
                    className="rounded text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span>{type}</span>
                </label>
                <span className="text-gray-400 text-xs">({propertyTypeCounts[type]})</span>
              </div>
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
            className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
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
          <h4 className="font-medium mb-3 text-gray-700">Amenities</h4>
          <div className="space-y-2">
            {visibleAmenities.map((item) => (
              <div key={item} className="flex items-center justify-between">
                <label className="flex items-center space-x-2 text-gray-600 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.amenities.includes(item)}
                    onChange={() => handleAmenityChange(item)}
                    className="rounded text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span>{item}</span>
                </label>
                <span className="text-gray-400 text-xs">({amenityCounts[item]})</span>
              </div>
            ))}
          </div>
          {amenityList.length > AMENITIES_SHOW_INITIAL && (
            <button
              className="text-blue-500 text-xs mt-2 hover:underline"
              onClick={() => setShowAllAmenities((v) => !v)}
            >
              {showAllAmenities ? 'Show Less' : `Show ${hiddenCount} More`}
            </button>
          )}
        </div>
      )}

      {/* Empty state */}
      {hotels.length === 0 && (
        <p className="text-gray-400 text-xs text-center py-4">
          Filters will appear after search results load.
        </p>
      )}
    </div>
  );
};

export default HotelFilters;
