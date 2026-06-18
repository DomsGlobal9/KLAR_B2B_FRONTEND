import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import HotelFilters, { getPropertyTypeLabel } from '@/features/hotels/components/HotelFilters';
import type { FilterState } from '@/features/hotels/components/HotelFilters';
import HotelList from '@/features/hotels/components/HotelList';
import { FaChevronRight, FaFilter, FaTimes, FaPen, FaFilePdf } from 'react-icons/fa';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

import type { RoomOccupancy, Hotel, HotelSearchResponse } from '@/features/hotels/types/hotelTypes';
import { searchHotels } from '@/features/hotels/services/hotelSearchService';
import { useMarkup } from '@/features/hotels/hooks/useMarkup';
import HotelAutocomplete from '@/features/hotels/components/HotelAutocomplete';
import DestinationAutocomplete from '@/features/hotels/components/DestinationAutocomplete';
import RoomGuestSelector from '@/features/hotels/components/RoomGuestSelector';
import { encodeRoomsToUrl, decodeRoomsFromUrl } from '@/utils/hotelUtils';
import { config } from '@/config/env.config';
import SearchLoader from '@/features/hotels/components/SearchLoader';
import { SearchResultsPdfTemplate } from './SearchResultsPdfTemplate';

const HotelSearchPage = () => {
  const { applyMarkup } = useMarkup('HOTELS');
  const [searchParams, setSearchParams] = useState<{
    location: string;
    destinationCode: string;
    checkIn: string;
    checkOut: string;
    rooms: RoomOccupancy[];
    bookForGroup: boolean;
    hotelId?: string | undefined;
    PropertyId?: string;
    echotoken?: string;
    Currency?: string;
  } | null>(null);

  // allHotels = full unfiltered API result
  const [allHotels, setAllHotels] = useState<Hotel[]>([]);
  // Initialize isLoading to true if we have search params but no results yet (or if a fresh search is triggered)
  const [isLoading, setIsLoading] = useState(() => {
    const hasParams = !!sessionStorage.getItem('hotelSearchParams');
    const hasResults = !!sessionStorage.getItem('hotelSearchResults');
    return hasParams && !hasResults;
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [totalHotels, setTotalHotels] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Track only the LATEST batch of hotels fetched (page-specific, not cumulative)
  const [currentBatchHotels, setCurrentBatchHotels] = useState<Hotel[]>([]);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const pdfTemplateRef = useRef<HTMLDivElement>(null);

  const [sortBy, setSortBy] = useState<string>('');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  // Active filter state
  const [activeFilters, setActiveFilters] = useState<FilterState>({
    starRatings: [],
    priceRange: [0, 0],
    mealTypes: [],
    propertyTypes: [],
    amenities: [],
    searchText: '',
    showOnlyAltDeals: false,
    providers: [],
  });


  const location = useLocation();
  const navigate = useNavigate();
  const [urlSearchParams, setUrlSearchParams] = useSearchParams();

  // Use a ref to track the last searched parameters and avoid redundant calls
  const lastSearchKeyRef = useRef<string>('');
  const isMountedRef = useRef<boolean>(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => { isMountedRef.current = false; };
  }, []);

  useEffect(() => {
    const city = urlSearchParams.get('city');
    const destCode = urlSearchParams.get('destCode');
    const checkin = urlSearchParams.get('checkin');
    const checkout = urlSearchParams.get('checkout');
    const roomsStr = urlSearchParams.get('rooms');

    const searchKey = `${city}-${destCode}-${checkin}-${checkout}-${roomsStr}`;

    // Avoid redundant calls if the search key hasn't changed
    if (searchKey === lastSearchKeyRef.current && !location.state?.triggerSearch) {
      return;
    }

    const storedParams = sessionStorage.getItem('hotelSearchParams');
    const storedResults = sessionStorage.getItem('hotelSearchResults');

    let currentParams = null;
    let triggerSearchFromLink = false;

    if (city && checkin && checkout) {
      currentParams = {
        location: city,
        destinationCode: destCode || '',
        checkIn: checkin,
        checkOut: checkout,
        rooms: decodeRoomsFromUrl(roomsStr),
        bookForGroup: false,
      };

      // Check if params in URL differ from session storage
      let paramsMatch = false;
      if (storedParams) {
        try {
          const parsed = JSON.parse(storedParams);
          if (parsed.location === city && parsed.checkIn === checkin && parsed.checkOut === checkout && JSON.stringify(parsed.rooms) === JSON.stringify(currentParams.rooms)) {
            paramsMatch = true;
          }
        } catch (e) { }
      }

      if (!paramsMatch) {
        sessionStorage.setItem('hotelSearchParams', JSON.stringify(currentParams));
        sessionStorage.removeItem('hotelSearchResults');
        triggerSearchFromLink = true;
      }
      setSearchParams(currentParams);
    } else if (storedParams) {
      try {
        currentParams = JSON.parse(storedParams);
        setSearchParams(currentParams);
        // Sync back to URL keep it shareable
        if (isMountedRef.current) {
          setUrlSearchParams({
            city: currentParams.location || '',
            destCode: currentParams.destinationCode || '',
            checkin: currentParams.checkIn || '',
            checkout: currentParams.checkOut || '',
            rooms: encodeRoomsToUrl(currentParams.rooms)
          }, { replace: true });
        }
      } catch (error) {
        console.error('Error parsing search params:', error);
      }
    }

    if (storedResults && !triggerSearchFromLink && !location.state?.triggerSearch) {
      try {
        const results: HotelSearchResponse = JSON.parse(storedResults);
        setAllHotels(results.hotels || []);
        setTotalHotels(results.total || 0);
      } catch (error) {
        console.error('Error parsing search results:', error);
      }
    }

    if (currentParams && (triggerSearchFromLink || location.state?.triggerSearch || (!storedResults && !triggerSearchFromLink))) {
      lastSearchKeyRef.current = searchKey;
      handleInitialSearch(currentParams);
      // clear triggerSearch state to avoid loop
      if (location.state?.triggerSearch) {
        window.history.replaceState({}, document.title);
      }
    } else if (searchKey !== '----') {
      lastSearchKeyRef.current = searchKey;
    }
  }, [location.search, location.state]);

  const handleInitialSearch = async (params: any) => {
    try {
      if (!params.location) {
        setIsLoading(false);
        return;
      }
      setError(null);
      setAllHotels([]);
      setCurrentBatchHotels([]);
      setTotalHotels(0);
      const apiParams = {
        destination: params.hotelId || params.location,
        hotelId: params.hotelId,
        destinationCode: params.destinationCode,
        checkin: params.checkIn,
        checkout: params.checkOut,
        rooms: params.rooms.map((room: any) => ({
          numberOfRoom: room.numberOfRoom || 1,
          Adults: room.Adults || 2,
          Children: room.Children || 0,
          childrenAges: room.childrenAges || [],
          paxes: room.paxes || [],
        })),
        countryCode: 'IN',
        currency: params.Currency || 'INR',
        pageNo: 1,
      };

      const response = await searchHotels(apiParams);
      if (response.hotels.length === 0) {
        setError(`No hotels found in "${params.location}". Please check the spelling or try selecting a location from the suggestions.`);
      }
      setAllHotels(response.hotels);
      setCurrentBatchHotels(response.hotels); // page 1 batch = all hotels from page 1
      setTotalHotels(response.total || response.hotels.length);
      sessionStorage.setItem('hotelSearchResults', JSON.stringify(response));
    } catch (error) {
      console.error('Initial search failed', error);
      setError('Something went wrong while searching for hotels. Please check your internet connection or try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const isFetchingRef = useRef<boolean>(false);

  const handleSearch = async (page = 1) => {
    if (!searchParams || isFetchingRef.current) return;

    if (!searchParams.location) {
      return;
    }

    if (searchParams.hotelId && page === 1) {
      isFetchingRef.current = false;
      const roomsStr = encodeRoomsToUrl(searchParams.rooms);
      navigate(`/hotels/${searchParams.hotelId}?city=${encodeURIComponent(searchParams.location)}&checkin=${searchParams.checkIn}&checkout=${searchParams.checkOut}&rooms=${roomsStr}`);
      return;
    }

    if (page > 1) {
      setIsFetchingMore(true);
    } else {
      setIsLoading(true);
    }

    isFetchingRef.current = true;
    setCurrentPage(page);

    if (page === 1) {
      setError(null);
      setAllHotels([]);
      setCurrentBatchHotels([]);
      setTotalHotels(0);
      setUrlSearchParams({
        city: searchParams.location || '',
        destCode: searchParams.destinationCode || '',
        checkin: searchParams.checkIn || '',
        checkout: searchParams.checkOut || '',
        rooms: encodeRoomsToUrl(searchParams.rooms)
      }, { replace: true });
      sessionStorage.setItem('hotelSearchParams', JSON.stringify(searchParams));
    }

    try {
      const apiParams = {
        destination: searchParams.hotelId || searchParams.location,
        hotelId: searchParams.hotelId,
        destinationCode: searchParams.destinationCode,
        checkin: searchParams.checkIn,
        checkout: searchParams.checkOut,
        rooms: searchParams.rooms.map((room: any) => ({
          numberOfRoom: room.numberOfRoom || 1,
          Adults: room.Adults || 2,
          Children: room.Children || 0,
          childrenAges: room.childrenAges || [],
          paxes: room.paxes || [],
        })),
        countryCode: 'IN',
        currency: searchParams.Currency || 'INR',
        pageNo: page,
        providers: activeFilters.providers && activeFilters.providers.length > 0 ? activeFilters.providers : undefined,
      };

      const startTime = Date.now();
      if (page > 1) {
        console.log(`[PAGINATION] 🚀 Infinite Scroll started for Page ${page}...`);
        console.log(`[PAGINATION] 📦 Request Payload:`, JSON.stringify(apiParams, null, 2));
      }

      const response = await searchHotels(apiParams);
      const duration = Date.now() - startTime;

      if (page === 1) {
        if (response.hotels.length === 0) {
          setError(`No hotels found in "${searchParams.location}". Please check the spelling or try selecting a location from the suggestions.`);
        }
        setAllHotels(response.hotels);
        setCurrentBatchHotels(response.hotels); // page 1 batch
        sessionStorage.setItem('hotelSearchResults', JSON.stringify(response));
      } else {
        console.log(`[PAGINATION] ⏱️ Response received in ${duration}ms`);

        setAllHotels((prev) => {
          // Deduplicate based on id (frontend-mapped property)
          const existingIds = new Set(prev.map(h => h.id));
          const newUniqueHotels = response.hotels.filter(h => !existingIds.has(h.id));
          const skippedCount = response.hotels.length - newUniqueHotels.length;

          if (skippedCount > 0) {
            console.log(`[PAGINATION] ⚠️ Skipped ${skippedCount} hotels already in list (Duplicates).`);
          }
          console.log(`[PAGINATION] ✅ UI Updated: Added ${newUniqueHotels.length} new hotels to the list.`);
          return [...prev, ...newUniqueHotels];
        });

        // For PDF: track exactly the hotels from this page's API response (not cumulative)
        setCurrentBatchHotels(response.hotels);

        const storedResults = sessionStorage.getItem('hotelSearchResults');
        if (storedResults) {
          try {
            const parsed = JSON.parse(storedResults);
            // Also deduplicate for storage
            const existingIds = new Set(parsed.hotels.map((h: any) => h.id));
            const uniqueForStorage = response.hotels.filter((h: any) => !existingIds.has(h.id));
            parsed.hotels = [...parsed.hotels, ...uniqueForStorage];
            sessionStorage.setItem('hotelSearchResults', JSON.stringify(parsed));
          } catch (e) { }
        }
      }

      setTotalHotels(response.total || response.hotels.length);

      // Reset filters on new search only if page 1
      if (page === 1) {
        setActiveFilters({
          starRatings: [],
          priceRange: [0, 0],
          mealTypes: [],
          propertyTypes: [],
          amenities: [],
          searchText: '',
          showOnlyAltDeals: false,
          providers: [],
        });
      }
    } catch (error) {
      console.error('Search failed', error);
      if (page === 1) {
        setError('Something went wrong while searching for hotels. Please check your internet connection or try again.');
      }
    } finally {
      setIsLoading(false);
      setIsFetchingMore(false);
      isFetchingRef.current = false;
    }
  };

  // ── PDF Generation ──────────────────────────────────────────────────────────
  const handleDownloadPdf = useCallback(async () => {
    if (!pdfTemplateRef.current || isPdfGenerating) return;
    setIsPdfGenerating(true);
    try {
      const canvas = await html2canvas(pdfTemplateRef.current, {
        scale: 1.8,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a3',
      });

      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = pdf.internal.pageSize.getHeight();
      const ratio = canvas.height / canvas.width;
      const imgH = pdfW * ratio;

      let yPos = 0;
      let heightLeft = imgH;

      pdf.addImage(imgData, 'PNG', 0, yPos, pdfW, imgH);
      heightLeft -= pdfH;

      while (heightLeft > 0) {
        yPos -= pdfH;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, yPos, pdfW, imgH);
        heightLeft -= pdfH;
      }

      const dest = searchParams?.location?.replace(/\s+/g, '_') || 'Results';
      const dateStr = new Date().toISOString().slice(0, 10);
      pdf.save(`Klar_Hotels_${dest}_Page${currentPage}_${dateStr}.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      setIsPdfGenerating(false);
    }
  }, [pdfTemplateRef, isPdfGenerating, searchParams, currentPage]);

  const handleAutocompleteChange = (loc: string, code: string, hId?: string) => {
    setSearchParams(prev => {
      if (!prev) return null;
      return {
        ...prev,
        location: loc,
        destinationCode: code,
        hotelId: hId
      };
    });
  };



  // ── Client-side filtering ────────────────────────────────────────────────────
  const hotelsWithMarkup = useMemo(() => {
    console.log(`[DEBUG] allHotels: ${allHotels.length}, markup applied.`);
    return allHotels.map(hotel => ({
      ...hotel,
      apiPrice: hotel.price || 0,
      price: applyMarkup(hotel.price || 0),
      originalPrice: hotel.originalPrice ? applyMarkup(hotel.originalPrice) : hotel.originalPrice,
      altDeal: hotel.altDeal ? { ...hotel.altDeal, price: applyMarkup(hotel.altDeal.price || 0) } : hotel.altDeal
    }));
  }, [allHotels, applyMarkup]);

  const filteredHotels = useMemo(() => {
    if (!hotelsWithMarkup.length) return [];

    console.log(`[DEBUG] Filtering ${hotelsWithMarkup.length} hotels with active filters:`, activeFilters);

    const filtered = hotelsWithMarkup.filter((hotel) => {
      // 1. Text search (hotel name or city)
      if (activeFilters.searchText.trim()) {
        const q = activeFilters.searchText.toLowerCase();
        const name = (hotel.name || '').toLowerCase();
        const city = (hotel.city || '').toLowerCase();
        const address = (hotel.address || '').toLowerCase();
        if (!name.includes(q) && !city.includes(q) && !address.includes(q)) return false;
      }

      // 2. Star rating
      if (activeFilters.starRatings.length > 0) {
        if (!activeFilters.starRatings.includes(hotel.starRating || 0)) return false;
      }

      // 3. Price range (only filter if non-zero max set)
      if (activeFilters.priceRange[1] > 0) {
        const price = hotel.price || 0;
        if (price < activeFilters.priceRange[0] || price > activeFilters.priceRange[1]) return false;
      }

      // 4. Meal types
      if (activeFilters.mealTypes.length > 0) {
        const hotelMealTypes = getHotelMealTypes(hotel);
        if (hotelMealTypes.length === 0) return false;

        const hasMatch = hotelMealTypes.some(t => activeFilters.mealTypes.includes(t));
        if (!hasMatch) return false;
      }

      // 5. Property types
      if (activeFilters.propertyTypes.length > 0) {
        const hotelPropType = getPropertyTypeLabel(hotel);
        if (!hotelPropType || !activeFilters.propertyTypes.includes(hotelPropType)) return false;
      }

      // 6. Amenities — hotel must have ALL selected amenities
      if (activeFilters.amenities.length > 0) {
        const hotelAmenities = (hotel.amenities || []).map((a) => a.toLowerCase());
        const allPresent = activeFilters.amenities.every((a) =>
          hotelAmenities.some((ha) => ha.includes(a.toLowerCase())),
        );
        if (!allPresent) return false;
      }

      // 7. Alternative Deals (mapped from both providers)
      if (activeFilters.showOnlyAltDeals) {
        if (!hotel.altDeal) return false;
      }

      // 8. Providers/Sources
      if (activeFilters.providers && activeFilters.providers.length > 0) {
        if (!hotel.source || !activeFilters.providers.includes(hotel.source)) return false;
      }

      return true;
    });

    console.log(`[DEBUG] Final Filtered Hotels: ${filtered.length}`);

    // Only sort if a specific sort option is selected.
    // This preserves the search/page order (appending new hotels at the end).
    if (!sortBy) return filtered;

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price_asc') {
        return (a.price || 0) - (b.price || 0);
      }
      if (sortBy === 'price_desc') {
        return (b.price || 0) - (a.price || 0);
      }
      if (sortBy === 'rating_desc') {
        const ratingDiff = (b.starRating || 0) - (a.starRating || 0);
        return ratingDiff !== 0 ? ratingDiff : (a.price || 0) - (b.price || 0);
      }
      if (sortBy === 'rating_asc') {
        const ratingDiff = (a.starRating || 0) - (b.starRating || 0);
        return ratingDiff !== 0 ? ratingDiff : (a.price || 0) - (b.price || 0);
      }
      return 0;
    });
  }, [hotelsWithMarkup, activeFilters, sortBy]);


  return (
    <>
      {isLoading && currentPage === 1 && (
        <SearchLoader
          location={searchParams?.location || 'Selected Location'}
        />
      )}

      <div className="min-h-screen bg-gray-50 pb-20 lg:pb-10">
        {/* Mobile Compact Header */}
        <div className="lg:hidden bg-[#1e1e6e] text-white px-4 py-3 flex justify-between items-center sticky top-0 z-[70] shadow-md">
          <div className="flex flex-col truncate pr-4 justify-center">
            <span className="font-bold text-[15px] leading-tight truncate">{searchParams?.location || 'Selected Location'}</span>
            <span className="text-[11px] text-[#c4c7eb] truncate mt-0.5">
              {searchParams?.checkIn ? new Date(searchParams.checkIn).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'In'} - {searchParams?.checkOut ? new Date(searchParams.checkOut).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Out'} • {searchParams?.rooms?.reduce((acc, r) => acc + (r.Adults || 0) + (r.Children || 0), 0) || 2} Guests
            </span>
          </div>
          <button 
            onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)} 
            className="bg-white/10 hover:bg-white/20 w-8 h-8 rounded-full transition-colors flex-shrink-0 flex items-center justify-center"
          >
             <FaPen size={10} />
          </button>
        </div>

        {/* Search Header - Hidden on mobile unless opened */}
        <div className={`${isMobileSearchOpen ? 'block' : 'hidden'} lg:block bg-gray-50/50 py-6 sticky top-[66px] lg:top-0 z-[60] shadow-sm border-b border-gray-200/50 backdrop-blur-md px-4`}>
          <div 
            className="w-full max-w-[1216px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-4 lg:gap-4 bg-white border-[0.67px] border-slate-300 rounded-[10px] p-[12px]"
            style={{ minHeight: '98px' }}
          >
            {/* Inside Box holding single input fields */}
            <div className="flex flex-col lg:flex-row gap-4 lg:gap-[16px] items-center w-full lg:flex-1 lg:max-w-[1035px] lg:h-[46.52px]">

              {/* Destination */}
              <label className="relative flex-1 w-full lg:h-[46.52px] bg-[#F8F9FA] border-[0.79px] border-[#272E7C]/10 rounded-[4px] px-[8px] py-[4.73px] flex flex-col justify-between cursor-pointer">
                <span className="text-[#3B3F47] font-medium text-[11.83px] leading-[15.77px] font-sans" style={{ fontFamily: 'Inter, sans-serif' }}>LOCATION</span>
                <div className="flex items-center h-[22px] relative w-full">
                  {config.dashboardSearchEnabled ? (
                    <HotelAutocomplete
                      value={searchParams?.location || ''}
                      onChange={handleAutocompleteChange}
                      placeholder="Select Location"
                      className="w-full h-full bg-transparent !border-0 text-[14.98px] font-semibold text-black focus:outline-none focus:!ring-0 pl-7 pr-0 py-0 placeholder-gray-400 truncate"
                      style={{ fontFamily: 'Poppins, sans-serif' }}
                    />
                  ) : (
                    <DestinationAutocomplete
                      value={searchParams?.location || ''}
                      onChange={handleAutocompleteChange}
                      placeholder="Select Location"
                      className="w-full h-full bg-transparent !border-0 text-[14.98px] font-semibold text-black focus:outline-none focus:!ring-0 pl-7 pr-0 py-0 placeholder-gray-400 truncate"
                      style={{ fontFamily: 'Poppins, sans-serif' }}
                    />
                  )}
                </div>
              </label>

              {/* Check In */}
              <label className="relative flex-1 w-full lg:h-[46.52px] bg-[#F8F9FA] border-[0.79px] border-[#272E7C]/10 rounded-[4px] px-[8px] py-[4.73px] flex flex-col justify-between cursor-pointer">
                <span className="text-[#3B3F47] font-medium text-[11.83px] leading-[15.77px] font-sans" style={{ fontFamily: 'Inter, sans-serif' }}>CHECK IN</span>
                <div className="flex items-center gap-1 h-[22px] relative w-full overflow-hidden">
                  <span className="text-[12.6px] text-[#1e1e6e] shrink-0">📅</span>
                  <input
                    type="date"
                    value={searchParams?.checkIn || ''}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setSearchParams(prev => prev ? { ...prev, checkIn: e.target.value } : null)}
                    onFocus={(e) => e.target.showPicker?.()}
                    className="w-full h-full bg-transparent !border-0 text-[14.98px] font-semibold text-black focus:outline-none focus:!ring-0 p-0 cursor-pointer [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:opacity-0"
                    style={{ fontFamily: 'Poppins, sans-serif' }}
                  />
                </div>
              </label>

              {/* Check Out */}
              <label className="relative flex-1 w-full lg:h-[46.52px] bg-[#F8F9FA] border-[0.79px] border-[#272E7C]/10 rounded-[4px] px-[8px] py-[4.73px] flex flex-col justify-between cursor-pointer">
                <span className="text-[#3B3F47] font-medium text-[11.83px] leading-[15.77px] font-sans" style={{ fontFamily: 'Inter, sans-serif' }}>CHECK OUT</span>
                <div className="flex items-center gap-1 h-[22px] relative w-full overflow-hidden">
                  <span className="text-[12.6px] text-[#1e1e6e] shrink-0">📅</span>
                  <input
                    type="date"
                    value={searchParams?.checkOut || ''}
                    min={searchParams?.checkIn || new Date().toISOString().split('T')[0]}
                    onChange={(e) => setSearchParams(prev => prev ? { ...prev, checkOut: e.target.value } : null)}
                    onFocus={(e) => e.target.showPicker?.()}
                    className="w-full h-full bg-transparent !border-0 text-[14.98px] font-semibold text-black focus:outline-none focus:!ring-0 p-0 cursor-pointer [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:opacity-0"
                    style={{ fontFamily: 'Poppins, sans-serif' }}
                  />
                </div>
              </label>

              {/* Rooms & Guests */}
              <div className="relative flex-1 w-full lg:h-[46.52px] bg-[#F8F9FA] border-[0.79px] border-[#272E7C]/10 rounded-[4px] px-[8px] py-[4.73px] flex flex-col justify-between cursor-pointer">
                <span className="text-[#3B3F47] font-medium text-[11.83px] leading-[15.77px] font-sans" style={{ fontFamily: 'Inter, sans-serif' }}>NO OF GUESTS</span>
                <div className="flex items-center gap-1 h-[22px] relative w-full overflow-hidden">
                  <span className="text-[12.6px] text-[#1e1e6e] shrink-0">👥</span>
                  <RoomGuestSelector
                    rooms={searchParams?.rooms || []}
                    onChange={(rooms) => setSearchParams(prev => prev ? { ...prev, rooms } : null)}
                    className="!border-none !bg-transparent text-[14.98px] font-semibold !text-black focus:!ring-0 p-0 w-full h-[22px]"
                    style={{ fontFamily: 'Poppins, sans-serif' }}
                  />
                </div>
              </div>

            </div>

            {/* Search Button */}
            <div className="w-full lg:w-[109px] lg:h-[45px] flex-shrink-0 mt-2 lg:mt-0">
              <button
                onClick={() => {
                  handleSearch(1);
                  setIsMobileSearchOpen(false);
                }}
                disabled={isLoading}
                className="w-full h-full text-[#1A1F4D] rounded-[8px] font-bold text-sm transition-all duration-150 active:scale-95 flex items-center justify-center gap-[8.06px] p-[8.06px] shadow-sm uppercase"
                style={{ background: 'linear-gradient(90deg, rgba(248, 169, 13, 0.7) 0%, rgba(239, 194, 105, 0.7) 41.65%)' }}
              >
                {isLoading ? '...' : 'Search'}
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-4">
          {/* Breadcrumb */}
          <div className="flex items-center gap-0 mb-6 font-sans">
            <span
              onClick={() => navigate('/')}
              className="cursor-pointer hover:underline text-[#1A1F4D] font-normal text-base leading-none"
            >
              Home
            </span>
            <FaChevronRight className="mx-2 text-[#1A1F4D]/50" style={{ width: '6.75px', height: '10.34px' }} />
            <span className="text-[#000000] font-semibold text-base leading-none">
              Hotels In {searchParams?.location || 'Selected Location'}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row gap-6">
            {/* Sidebar - Hidden on mobile */}
            <div className="hidden lg:block w-full lg:w-[280px] flex-shrink-0 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] z-10 pb-4">


              <HotelFilters
                hotels={allHotels}
                isLoading={isLoading}
                filteredHotels={filteredHotels}
                onFilterChange={setActiveFilters}
                activeFilters={activeFilters}
              />

              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="w-full mt-4 bg-white border border-blue-200 text-blue-500 font-bold py-3 rounded shadow-sm uppercase text-sm flex justify-center items-center hover:bg-blue-50"
              >
                SCROLL TO TOP <span className="ml-2">↑</span>
              </button>
            </div>

            {/* Mobile Filter Toggle Button */}
            {!isLoading && allHotels.length > 0 && (
              <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[80]">
                <button
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="bg-[#0b58e6] text-white px-5 py-2.5 rounded-full shadow-[0_8px_16px_rgba(11,88,230,0.4)] font-bold flex items-center gap-1.5 text-[11px] uppercase tracking-wider border-[1.5px] border-white whitespace-nowrap active:scale-95 transition-transform"
                >
                  <FaFilter size={11} /> Sort & Filter
                </button>
              </div>
            )}

            {/* Mobile Filter Modal */}
            {isMobileFilterOpen && (
              <div className="fixed inset-0 z-[100] bg-gray-50 flex flex-col lg:hidden animate-in slide-in-from-bottom-full duration-300">
                <div className="bg-white p-4 flex justify-between items-center border-b shadow-sm sticky top-0 z-10">
                  <h2 className="font-bold text-lg text-gray-900">Sort & Filter</h2>
                  <button 
                    onClick={() => setIsMobileFilterOpen(false)}
                    className="p-2 bg-gray-100 rounded-full text-gray-600 hover:bg-gray-200"
                  >
                    <FaTimes size={18} />
                  </button>
                </div>
                <div className="flex-grow overflow-y-auto p-4 pb-24">
                  <div className="mb-6 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                     <h3 className="font-bold text-gray-900 mb-3 text-sm">Sort By</h3>
                     <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 px-3 py-2.5 rounded-lg text-sm text-gray-700 outline-none focus:border-blue-500"
                      >
                        <option value="">Recommended</option>
                        <option value="price_asc">Price ( Low to High )</option>
                        <option value="price_desc">Price ( High to Low )</option>
                        <option value="rating_desc">Rating ( High to Low )</option>
                        <option value="rating_asc">Rating ( Low to High )</option>
                      </select>
                  </div>
                  <HotelFilters
                    hotels={allHotels}
                    isLoading={isLoading}
                    filteredHotels={filteredHotels}
                    onFilterChange={setActiveFilters}
                    activeFilters={activeFilters}
                  />
                </div>
                <div className="bg-white p-4 border-t sticky bottom-0 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
                  <button
                    onClick={() => setIsMobileFilterOpen(false)}
                    className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl uppercase text-sm tracking-wide active:scale-95 transition-transform"
                  >
                    Apply & Show Results
                  </button>
                </div>
              </div>
            )}

            {/* Main Content */}
            <div className="flex-grow min-w-0">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-grow">
                  {isLoading ? (
                    <div className="h-7 w-64 bg-gray-200 animate-pulse rounded-lg mb-1" />
                  ) : (
                    <h2 className="text-xl font-bold text-gray-900 tracking-tight">
                      Showing {totalHotels} {totalHotels === 1 ? 'Property' : 'Properties'} in{' '}
                      <span className="text-[#1e1e6e]">{searchParams?.location || 'Selected Location'}</span>
                    </h2>
                  )}
                </div>
                {!isLoading && (
                  <div className="flex items-center gap-2">
                    {/* PDF Download Button - B2B Only */}
                    {currentBatchHotels.length > 0 && (
                      <button
                        onClick={handleDownloadPdf}
                        disabled={isPdfGenerating}
                        title={`Download PDF for Page ${currentPage} (${currentBatchHotels.length} hotels)`}
                        className="flex items-center gap-1.5 bg-[#1e1e6e] hover:bg-[#2d2d8e] disabled:opacity-60 disabled:cursor-not-allowed text-white px-3 py-1.5 rounded text-xs font-semibold shadow-sm transition-all duration-200 active:scale-95"
                      >
                        {isPdfGenerating ? (
                          <>
                            <svg className="animate-spin h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            <span>Generating…</span>
                          </>
                        ) : (
                          <>
                            <FaFilePdf size={11} />
                            <span>PDF (Page {currentPage})</span>
                          </>
                        )}
                      </button>
                    )}
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-white border border-gray-200 px-3 py-1.5 rounded text-xs text-gray-600 shadow-sm outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="price_asc">Sort By : Price ( Low to High )</option>
                      <option value="price_desc">Sort By : Price ( High to Low )</option>
                      <option value="rating_desc">Sort By : Rating ( High to Low )</option>
                      <option value="rating_asc">Sort By : Rating ( Low to High )</option>
                    </select>
                  </div>
                )}
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl mb-6 flex items-start gap-3 shadow-sm animate-in fade-in duration-500">
                  <div className="bg-red-500 p-1.5 rounded-full shrink-0 mt-0.5">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-[14px]">Search Error</h4>
                    <p className="text-[12px] mt-1 leading-relaxed">{error}</p>
                  </div>
                </div>
              )}

              {/* Tax & Fee Disclaimer - Only show once data is ready */}
              {!isLoading && (
                <div className="bg-blue-50 border border-blue-100 p-3 rounded-xl mb-6 flex items-center gap-3 shadow-sm animate-in fade-in duration-500">
                  <div className="bg-blue-600 p-1 rounded-full shrink-0">
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-[11px] text-blue-900 font-semibold leading-relaxed">
                    Important: The rates displayed are exclusive of taxes and service fees.
                    The final inclusive price will be calculated and shown on the Booking Review page.
                  </p>
                </div>
              )}

              <HotelList
                hotels={filteredHotels}
                isLoading={isLoading}
                isFetchingMore={isFetchingMore}
                currentPage={currentPage}
                totalRecords={totalHotels}
                unfilteredCount={allHotels.length}
                onPageChange={handleSearch}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Hidden PDF Template - rendered off-screen for capture */}
      {currentBatchHotels.length > 0 && searchParams && (
        <SearchResultsPdfTemplate
          ref={pdfTemplateRef}
          hotels={currentBatchHotels.map(h => ({
            name: h.name,
            city: h.city || '',
            address: h.address || '',
            starRating: h.starRating || h.rating || 0,
            price: applyMarkup(h.price || 0),
            basePrice: applyMarkup((h as any).basePrice || h.price || 0),
            taxAmount: (h as any).taxAmount || 0,
            currency: (h as any).currency || 'INR',
            mealBasis: (h as any).mealBasis || '',
            isRefundable: (h as any).isRefundable,
            allotment: (h as any).allotment ?? null,
            source: (h as any).source,
          }))}
          searchInfo={{
            location: searchParams.location,
            checkIn: searchParams.checkIn,
            checkOut: searchParams.checkOut,
            rooms: searchParams.rooms,
          }}
          pageNo={currentPage}
          generatedAt={new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
        />
      )}
    </>
  );
};

/** Scan all possible sources for meal types in a hotel */
const getHotelMealTypes = (hotel: Hotel): string[] => {
  const types = new Set<string>();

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

export default HotelSearchPage;
