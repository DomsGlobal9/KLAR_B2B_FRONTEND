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
  }, [activeFilters]);

  const toggle = (list: string[], item: string) =>
    list.includes(item) ? list.filter(x => x !== item) : [...list, item];

  const applyChanges = (updates: {
    prices?: string[];
    stars?: number[];
    categories?: string[];
    amenities?: string[];
    mealPlans?: string[];
    providers?: string[];
  }) => {
    const prices = updates.prices ?? selectedPrices;
    const starRatings = updates.stars ?? selectedStars;
    const categories = updates.categories ?? selectedCategories;
    const amenitiesList = updates.amenities ?? selectedAmenities;
    const mealPlans = updates.mealPlans ?? selectedMealPlans;
    const providers = updates.providers ?? selectedProviders;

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
      applyChanges({ prices: next });
      return next;
    });
  };

  const handleCategoryToggle = (id: string) => {
    setSelectedCategories(prev => {
      const next = toggle(prev, id);
      applyChanges({ categories: next });
      return next;
    });
  };

  const handleAmenityToggle = (id: string) => {
    setSelectedAmenities(prev => {
      const next = toggle(prev, id);
      applyChanges({ amenities: next });
      return next;
    });
  };

  const handleMealPlanToggle = (id: string) => {
    setSelectedMealPlans(prev => {
      const next = toggle(prev, id);
      applyChanges({ mealPlans: next });
      return next;
    });
  };

  const handleStarToggle = (star: number) => {
    setSelectedStars(prev => {
      const next = prev.includes(star) ? prev.filter(s => s !== star) : [...prev, star];
      applyChanges({ stars: next });
      return next;
    });
  };

  const handleProviderToggle = (id: string) => {
    setSelectedProviders(prev => {
      const next = toggle(prev, id);
      applyChanges({ providers: next });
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

      {/* Map Widget (No Fallback) */}
      {hotels.some(h => h.latitude && h.longitude) && (
        <div
          onClick={() => setIsMapOpen(true)}
          className="relative w-[280px] h-28 rounded-xl overflow-hidden border border-gray-200 shadow-sm cursor-pointer group flex flex-col justify-end p-3 mb-4"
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

      {/* 1. Price Range Card */}
      <div className="w-[280px] h-[200px] border border-gray-200 rounded-[8px] bg-white p-4 mb-4 flex flex-col justify-start">
        <h4 className="font-semibold text-base leading-6 text-gray-800 mb-3" style={{ fontFamily: 'Inter, sans-serif' }}>Price Range</h4>
        <div className="flex flex-col gap-2.5">
          {[
            { id: 'under_1000', label: 'Under ₹1000' },
            { id: '1000_2500', label: '₹1,000 – ₹2,500' },
            { id: '2500_5000', label: '₹2,500 – ₹5,000' },
            { id: 'above_5000', label: 'Above ₹5,000' },
          ].map(opt => (
            <label key={opt.id} className="flex items-center gap-3 cursor-pointer text-sm font-normal text-gray-700 hover:text-gray-900" style={{ fontFamily: 'Inter, sans-serif' }}>
              <input
                type="checkbox"
                checked={selectedPrices.includes(opt.id)}
                onChange={() => handlePriceToggle(opt.id)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Top Locations Card */}
      {topLocations && topLocations.length > 0 && (
        <div className="w-[280px] h-[200px] border border-gray-200 rounded-[8px] bg-white p-4 mb-4 flex flex-col justify-start">
          <h4 className="font-semibold text-base leading-6 text-gray-800 mb-3" style={{ fontFamily: 'Inter, sans-serif' }}>Top Locations</h4>
          <div className="flex flex-col gap-2.5 overflow-y-auto pr-1">
            {topLocations.map(loc => (
              <label key={loc.name} className="flex items-center gap-3 cursor-pointer text-sm font-normal text-gray-700 hover:text-gray-900" style={{ fontFamily: 'Inter, sans-serif' }}>
                <input
                  type="checkbox"
                  checked={selectedLocations.includes(loc.name)}
                  onChange={() => onLocationToggle?.(loc.name)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span className="truncate max-w-[190px]" title={loc.name}>
                  {loc.name}<span className="text-gray-400 font-normal ml-1">({loc.count})</span>
                </span>
              </label>
            ))}
          </div>
          {selectedLocations.length > 0 && (
            <button onClick={onClearLocations} className="text-blue-500 text-xs hover:underline text-left mt-2 shrink-0">
              Clear locations
            </button>
          )}
        </div>
      )}

      {/* 2. Star Category Card */}
      <div className="w-[280px] h-[200px] border border-gray-200 rounded-[8px] bg-white p-4 mb-4 flex flex-col justify-start">
        <h4 className="font-semibold text-base leading-6 text-gray-800 mb-2.5" style={{ fontFamily: 'Inter, sans-serif' }}>Star Category</h4>
        <div className="flex flex-col gap-2 overflow-y-auto pr-1">
          {availableStars.length === 0 ? (
            <p className="text-gray-400 text-xs py-1">No ratings available</p>
          ) : (
            availableStars.map(star => (
              <label key={star} className="flex items-center gap-3 cursor-pointer text-sm font-normal text-gray-700 hover:text-gray-900" style={{ fontFamily: 'Inter, sans-serif' }}>
                <input
                  type="checkbox"
                  checked={selectedStars.includes(star)}
                  onChange={() => handleStarToggle(star)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span className="flex items-center">
                  {star} Star <span className="text-gray-400 font-normal ml-1">({starRatingCounts[star]})</span>
                </span>
              </label>
            ))
          )}
        </div>
      </div>

      {/* Hotel Providers Card */}
      <div className="w-[280px] h-[140px] border border-gray-200 rounded-[8px] bg-white p-4 mb-4 flex flex-col justify-start">
        <h4 className="font-semibold text-base leading-6 text-gray-800 mb-3" style={{ fontFamily: 'Inter, sans-serif' }}>Hotel Providers</h4>
        <div className="flex flex-col gap-2.5">
          {[
            { id: 'TJ', label: 'TripJack' },
            { id: 'RG', label: 'RateGain' },
          ].map(opt => (
            <label key={opt.id} className="flex items-center gap-3 cursor-pointer text-sm font-normal text-gray-700 hover:text-gray-900" style={{ fontFamily: 'Inter, sans-serif' }}>
              <input
                type="checkbox"
                checked={selectedProviders.includes(opt.id)}
                onChange={() => handleProviderToggle(opt.id)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span>{opt.label} <span className="text-gray-400 font-normal ml-1">({providerCounts[opt.id] || 0})</span></span>
            </label>
          ))}
        </div>
      </div>

      {/* 3. Hotel Categories (Stay Type) Card */}
      <div className="w-[280px] h-[200px] border border-gray-200 rounded-[8px] bg-white p-4 mb-4 flex flex-col justify-start">
        <h4 className="font-semibold text-base leading-6 text-gray-800 mb-3" style={{ fontFamily: 'Inter, sans-serif' }}>Stay Type</h4>
        <div className="flex flex-col gap-2.5 overflow-y-auto pr-1">
          {propertyTypesList.length === 0 ? (
            <p className="text-gray-400 text-xs py-1">No stay types available</p>
          ) : (
            propertyTypesList.map(type => (
              <label key={type} className="flex items-center gap-3 cursor-pointer text-sm font-normal text-gray-700 hover:text-gray-900" style={{ fontFamily: 'Inter, sans-serif' }}>
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(type)}
                  onChange={() => handleCategoryToggle(type)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span>{type} <span className="text-gray-400 font-normal ml-1">({propertyTypeCounts[type]})</span></span>
              </label>
            ))
          )}
        </div>
      </div>

      {/* 4. Amenities Card */}
      <div className="w-[280px] h-[240px] border border-gray-200 rounded-[8px] bg-white p-4 mb-4 flex flex-col justify-start">
        <h4 className="font-semibold text-base leading-6 text-gray-800 mb-2.5" style={{ fontFamily: 'Inter, sans-serif' }}>Amenities</h4>
        {/* Inline Search Bar */}
        <div className="relative mb-2 shrink-0">
          <input
            type="text"
            placeholder="Search amenities..."
            value={amenitySearch}
            onChange={(e) => setAmenitySearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-gray-50/50"
            style={{ fontFamily: 'Inter, sans-serif' }}
          />
          <FaSearch className="absolute left-2.5 top-2.5 text-gray-400 w-3.5 h-3.5" />
        </div>
        {/* Scrollable list of checkboxes */}
        <div className="flex-grow overflow-y-auto pr-1 space-y-2.5">
          {filteredAmenitiesList.length === 0 ? (
            <p className="text-gray-400 text-xs py-1">No amenities found</p>
          ) : (
            filteredAmenitiesList.map(opt => (
              <label key={opt.name} className="flex items-center gap-3 cursor-pointer text-sm font-normal text-gray-700 hover:text-gray-900" style={{ fontFamily: 'Inter, sans-serif' }}>
                <input
                  type="checkbox"
                  checked={selectedAmenities.includes(opt.name)}
                  onChange={() => handleAmenityToggle(opt.name)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span>{opt.name} <span className="text-gray-400 font-normal ml-1">({opt.count})</span></span>
              </label>
            ))
          )}
        </div>
      </div>

      {/* 5. Meal Plans Card */}
      <div className="w-[280px] h-[200px] border border-gray-200 rounded-[8px] bg-white p-4 mb-4 flex flex-col justify-start">
        <h4 className="font-semibold text-base leading-6 text-gray-800 mb-3" style={{ fontFamily: 'Inter, sans-serif' }}>Meal Plans</h4>
        <div className="flex flex-col gap-2.5 overflow-y-auto pr-1">
          {displayMealPlans.map(meal => (
            <label key={meal} className="flex items-center gap-3 cursor-pointer text-sm font-normal text-gray-700 hover:text-gray-900" style={{ fontFamily: 'Inter, sans-serif' }}>
              <input
                type="checkbox"
                checked={selectedMealPlans.includes(meal)}
                onChange={() => handleMealPlanToggle(meal)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span>{meal} <span className="text-gray-400 font-normal ml-1">({mealTypeCounts[meal] || 0})</span></span>
            </label>
          ))}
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
