import { useState, useRef } from 'react';
import {
  searchOneWayFilterFlights,
  searchReturnFilterFlights,
  searchMultiCityFilterFlights,
  searchReturnFlightsPrint,
  searchMultiCityFlightsPrint,
  searchOneWayFlightsPrint,
} from '@/api/flightService.api';

import { PriceRangeSection } from '../FilterSidebar/PriceRangeSection';
import { StopsSection } from '../FilterSidebar/StopsSection';
import { AirlinesSection } from '../FilterSidebar/AirlinesSection';
import { FilterActions } from '../FilterSidebar/FilterActions';
import { SortBySection } from '../FilterSidebar/SortBySection';
import { FlightFilterSidebarProps } from '@/types/filterSidebar.types';
import { useFilters } from '@/hooks/useFilterSidebar.hook';
import { DepartureTimeFilterSection } from '../FilterSidebar/DepartureTimeFilterSection';
import { ArrivalTimeFilterSection } from '../FilterSidebar/ArrivalTimeFilterSection';

export default function FlightFilterSidebar({
  searchQuery,
  onFilterChange,
  onLoadingChange,
  onError,
  flightType = 'oneway',
  availableAirlines = [],
  currentSortBy,
  currentSortOrder,
}: FlightFilterSidebarProps) {
  const filterBarRef = useRef<HTMLDivElement>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [openSections, setOpenSections] = useState({
    priceRange: true,
    sortBy: true,
    stops: true,
    arrivalTime: true,
    airlines: true,
    departureTime: true,
  });

  const {
    primarySort,
    secondarySort,
    selectedStops,
    minPrice,
    maxPrice,
    selectedDepartureTimes,
    selectedArrivalTimes,
    selectedAirlines,
    hasChanges,
    setMinPrice,
    setMaxPrice,
    handleSortSelect,
    handleSecondarySortSelect,
    handleStopChange,
    handleAirlineChange,
    handleDepartureTimeChange,
    handleArrivalTimeChange,
    resetFilters,
  } = useFilters();

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const applyFilters = async () => {
    await applyFilterLogic(false);
  };

  const applyFilterLogic = async (isReset: boolean = false) => {
    if (!searchQuery) {
      onError?.('No search query available');
      return;
    }

    setIsApplying(true);
    onLoadingChange?.(true);

    try {
      let sortBy: string | undefined;
      let sortOrder: string | undefined;

      if (!isReset) {
        if (primarySort === 'PRICE') {
          sortBy = 'price';
          sortOrder = secondarySort === 'LOW_TO_HIGH' ? 'asc' : 'desc';
        } else if (primarySort === 'STOPS_MINIMUM') {
          sortBy = 'stops';
          sortOrder = 'asc';
        } else if (primarySort === 'DURATION_MINIMUM') {
          sortBy = 'duration';
          sortOrder = 'asc';
        } else if (primarySort === 'ARRIVAL_EARLIEST') {
          sortBy = 'arrivalTime';
          sortOrder = 'asc';
        } else if (primarySort === 'DEPARTURE_EARLIEST') {
          sortBy = 'departureTime';
          sortOrder = 'asc';
        } else if (primarySort === 'AIRLINE') {
          sortBy = 'airline';
          sortOrder = secondarySort === 'A_TO_Z' ? 'asc' : 'desc';
        } else if (currentSortBy) {
          switch (currentSortBy) {
            case 'cheapest':
              sortBy = 'price';
              break;
            case 'quickest':
              sortBy = 'duration';
              break;
            case 'earliest':
              sortBy = 'departureTime';
              break;
            case 'arrival':
              sortBy = 'arrivalTime';
              break;
            case 'stops':
              sortBy = 'stops';
              break;
            case 'airline':
              sortBy = 'airline';
              break;
            default:
              sortBy = currentSortBy;
              break;
          }
          sortOrder = currentSortOrder || 'asc';
        }
      }

      const filters: any = {};

      if (!isReset) {
        if (selectedStops.length > 0) {
          const stopValues = selectedStops.map((stop) => {
            switch (stop) {
              case 'NON_STOP':
                return 0;
              case 'ONE_STOP':
                return 1;
              case 'TWO_PLUS_STOPS':
                return 2;
              default:
                return 0;
            }
          });
          filters.stops = stopValues;
        }

        if (minPrice > 0 || maxPrice < 100000) {
          filters.priceRange = { min: minPrice, max: maxPrice };
        }

        if (selectedAirlines.length > 0) {
          filters.airlines = selectedAirlines;
        }

        // Departure time filter
        if (selectedDepartureTimes.length > 0) {
          const timeRange = selectedDepartureTimes[0];
          let departureRange = null;

          switch (timeRange) {
            case 'MORNING':
              departureRange = { start: '06:00', end: '12:00' };
              break;
            case 'AFTERNOON':
              departureRange = { start: '12:00', end: '18:00' };
              break;
            case 'EVENING':
              departureRange = { start: '18:00', end: '21:00' };
              break;
            case 'NIGHT':
              departureRange = { start: '21:00', end: '06:00' };
              break;
          }

          if (departureRange) {
            filters.departureTimeRange = departureRange;
          }
        }

        // Arrival time filter
        if (selectedArrivalTimes.length > 0) {
          const timeRange = selectedArrivalTimes[0];
          let arrivalRange = null;

          switch (timeRange) {
            case 'MORNING':
              arrivalRange = { start: '06:00', end: '12:00' };
              break;
            case 'AFTERNOON':
              arrivalRange = { start: '12:00', end: '18:00' };
              break;
            case 'EVENING':
              arrivalRange = { start: '18:00', end: '21:00' };
              break;
            case 'NIGHT':
              arrivalRange = { start: '21:00', end: '06:00' };
              break;
          }

          if (arrivalRange) {
            filters.arrivalTimeRange = arrivalRange;
          }
        }
      }

      const filterPayload = {
        ...searchQuery,
        filters: Object.keys(filters).length > 0 ? filters : undefined,
      };

      let response;
      if (flightType === 'return') {
        response = await searchReturnFilterFlights(filterPayload, sortBy, sortOrder);
        sessionStorage.setItem('returnFlightSessionId', response.data?.sessionId || '');
      } else if (flightType === 'multicity') {
        response = await searchMultiCityFilterFlights(filterPayload, sortBy, sortOrder);
        sessionStorage.setItem('multiCitySessionId', response.data?.sessionId || '');
      } else {
        response = await searchOneWayFilterFlights(filterPayload, sortBy, sortOrder);
        sessionStorage.setItem('onewayFlightSessionId', response.data?.sessionId || '');
      }

      if (response && response.success === true) {
        if (flightType === 'return') {
          if (
            response.data?.flights &&
            Array.isArray(response.data.flights) &&
            response.data.flights[0]?.itineraryKey
          ) {
            onFilterChange({
              type: 'international',
              data: {
                itineraries: response.data.flights,
                sessionId: response.data.sessionId,
                appliedFilters: Object.keys(filters).length > 0 ? filters : null,
              },
            });
          } else if (response.data?.flights?.roundTrips) {
            onFilterChange({
              type: 'international',
              data: {
                roundTrips: response.data.flights.roundTrips,
                sessionId: response.data.sessionId,
                appliedFilters: Object.keys(filters).length > 0 ? filters : null,
              },
            });
          } else {
            onFilterChange({
              type: 'domestic',
              data: {
                onwardFlights: response.data?.flights?.onward || [],
                returnFlights: response.data?.flights?.return || [],
                appliedFilters: Object.keys(filters).length > 0 ? filters : null,
              },
            });
          }
        } else if (flightType === 'multicity') {
          if (
            response.data?.flights &&
            Array.isArray(response.data.flights) &&
            response.data.flights[0]?.itineraryKey
          ) {
            onFilterChange({
              type: 'international',
              data: {
                itineraries: response.data.flights,
                sessionId: response.data.sessionId,
                appliedFilters: Object.keys(filters).length > 0 ? filters : null,
              },
            });
          } else {
            onFilterChange({
              flights: response.data?.flights || [],
              appliedFilters: Object.keys(filters).length > 0 ? filters : null,
            });
          }
        } else {
          onFilterChange({
            flights: response.data?.flights || [],
            appliedFilters: Object.keys(filters).length > 0 ? filters : null,
          });
        }
      } else {
        onError?.(response?.message || 'Failed to apply filters');
      }
    } catch (error: any) {
      onError?.(error.message || 'An error occurred while applying filters');
    } finally {
      setIsApplying(false);
      onLoadingChange?.(false);
    }
  };

  const resetAllFilters = async () => {
    resetFilters();
    setIsApplying(true);
    onLoadingChange?.(true);

    try {
      let response;
      let sortBy: string | undefined = currentSortBy;
      let sortOrder: string | undefined = currentSortOrder;
      if (sortBy) {
        switch (sortBy) {
          case 'cheapest':
            sortBy = 'price';
            break;
          case 'quickest':
            sortBy = 'duration';
            break;
          case 'earliest':
            sortBy = 'departureTime';
            break;
          case 'arrival':
            sortBy = 'arrivalTime';
            break;
          case 'stops':
            sortBy = 'stops';
            break;
          case 'airline':
            sortBy = 'airline';
            break;
        }
      }

      const resetPayload = {
        ...searchQuery,
        filters: undefined,
      };

      if (flightType === 'return') {
        response = await searchReturnFilterFlights(resetPayload, sortBy, sortOrder);
        sessionStorage.setItem('returnFlightSessionId', response.data?.sessionId || '');
      } else if (flightType === 'multicity') {
        response = await searchMultiCityFilterFlights(resetPayload, sortBy, sortOrder);
        sessionStorage.setItem('multiCitySessionId', response.data?.sessionId || '');
      } else {
        response = await searchOneWayFilterFlights(resetPayload, sortBy, sortOrder);
        sessionStorage.setItem('onewayFlightSessionId', response.data?.sessionId || '');
      }

      if (response && response.success === true) {
        if (flightType === 'return') {
          if (
            response.data?.flights &&
            Array.isArray(response.data.flights) &&
            response.data.flights[0]?.itineraryKey
          ) {
            onFilterChange({
              type: 'international',
              data: {
                itineraries: response.data.flights,
                sessionId: response.data.sessionId,
                appliedFilters: null,
              },
            });
          } else if (response.data?.flights?.roundTrips) {
            onFilterChange({
              type: 'international',
              data: {
                roundTrips: response.data.flights.roundTrips,
                sessionId: response.data.sessionId,
                appliedFilters: null,
              },
            });
          } else {
            onFilterChange({
              type: 'domestic',
              data: {
                onwardFlights: response.data?.flights?.onward || [],
                returnFlights: response.data?.flights?.return || [],
                appliedFilters: null,
              },
            });
          }
        } else if (flightType === 'multicity') {
          onFilterChange({
            flights: response.data?.flights || [],
            appliedFilters: null,
          });
        } else {
          onFilterChange({
            flights: response.data?.flights || [],
            appliedFilters: null,
          });
        }
      }
    } catch (error: any) {
      onError?.(error.message || 'Failed to reset filters');
    } finally {
      setIsApplying(false);
      onLoadingChange?.(false);
    }
  };

  const handlePrintData = async () => {
    if (!searchQuery) {
      onError?.('No search query available');
      return;
    }

    setIsPrinting(true);

    try {
      let response;

      if (flightType === 'return') {
        response = await searchReturnFlightsPrint(searchQuery);
      } else if (flightType === 'multicity') {
        response = await searchMultiCityFlightsPrint(searchQuery);
      } else {
        response = await searchOneWayFlightsPrint(searchQuery);
      }

      const blob = response?.data;

      if (blob && blob.size > 0) {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `flight-search-results-${Date.now()}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        onError?.('Failed to generate PDF: Empty response');
      }
    } catch (error: any) {
      onError?.(error.message || 'Failed to generate PDF');
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <div
      ref={filterBarRef}
      className="w-full lg:w-72 xl:w-80 bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4 h-fit sticky top-24 overflow-hidden min-w-0 max-w-full"
    >
      <div className="w-full overflow-x-hidden">
        <FilterActions
          isApplying={isApplying}
          isPrinting={isPrinting}
          hasChanges={hasChanges}
          onReset={resetAllFilters}
          onApply={applyFilters}
          onPrint={handlePrintData}
        />

        <SortBySection
          isOpen={openSections.sortBy}
          onToggle={() => toggleSection('sortBy')}
          primarySort={primarySort}
          secondarySort={secondarySort}
          onSortSelect={handleSortSelect}
          onSecondarySortSelect={handleSecondarySortSelect}
        />

        <PriceRangeSection
          isOpen={openSections.priceRange}
          onToggle={() => toggleSection('priceRange')}
          minPrice={minPrice}
          maxPrice={maxPrice}
          onMinPriceChange={setMinPrice}
          onMaxPriceChange={setMaxPrice}
        />

        <DepartureTimeFilterSection
          isOpen={openSections.departureTime}
          onToggle={() => toggleSection('departureTime')}
          selectedTimes={selectedDepartureTimes}
          onTimeChange={handleDepartureTimeChange}
        />

        <ArrivalTimeFilterSection
          isOpen={openSections.arrivalTime}
          onToggle={() => toggleSection('arrivalTime')}
          selectedTimes={selectedArrivalTimes}
          onTimeChange={handleArrivalTimeChange}
        />

        <StopsSection
          isOpen={openSections.stops}
          onToggle={() => toggleSection('stops')}
          selectedStops={selectedStops}
          onStopChange={handleStopChange}
        />

        <AirlinesSection
          isOpen={openSections.airlines}
          onToggle={() => toggleSection('airlines')}
          selectedAirlines={selectedAirlines}
          availableAirlines={availableAirlines}
          onAirlineChange={handleAirlineChange}
        />
      </div>
    </div>
  );
}