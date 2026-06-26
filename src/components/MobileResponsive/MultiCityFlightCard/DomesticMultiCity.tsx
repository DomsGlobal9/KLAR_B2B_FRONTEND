// DomesticMultiCity.tsx
import React, { useState } from 'react';
import MultiCityHeader from './MultiCityHeader';
import MultiCityRouteTabs from './MultiCityRouteTabs';
import DomesticFlightCard, { DomesticFlightSegment } from './DomesticFlightCard';

interface RouteData {
  legIndex: number;
  flights: DomesticFlightSegment[];
}

interface SearchParams {
  tripType: string;
  from?: string;
  to?: string;
  departureDate?: string;
  returnDate?: string;
  travelers: string;
  class: string;
  fareType: string;
  travelerDetails?: {
    adults: number;
    children: number;
    infants: number;
    total: number;
  };
  segments?: Array<{
    from: string;
    fromCode: string;
    to: string;
    toCode: string;
    departureDate: string;
  }>;
}

interface DomesticMultiCityProps {
  flightsData: RouteData[];
  searchParams: SearchParams | null;
  cities: Array<{ from: string; to: string; date: string }>;
  onBack: () => void;
  onSelectFlight: (flight: DomesticFlightSegment) => void;
  isSelecting?: string | null;
}

const DomesticMultiCity: React.FC<DomesticMultiCityProps> = ({
  flightsData,
  searchParams,
  cities,
  onBack,
  onSelectFlight,
  isSelecting,
}) => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [expandedFlight, setExpandedFlight] = useState<string | null>(null);

  const getFilteredFlights = () => {
    const route = flightsData.find(r => r.legIndex === activeTab);
    if (route && route.flights && Array.isArray(route.flights)) {
      return route.flights;
    }
    if (flightsData[activeTab] && flightsData[activeTab].flights) {
      return flightsData[activeTab].flights;
    }
    return [];
  };

  const toggleFlightDetails = (flightKey: string) => {
    setExpandedFlight(expandedFlight === flightKey ? null : flightKey);
  };

  const currentFlights = getFilteredFlights();

  // Calculate flight counts for tabs
  const flightCounts = cities.map((_, index) => {
    const route = flightsData.find(r => r.legIndex === index);
    return route?.flights?.length || flightsData[index]?.flights?.length || 0;
  });

  return (
    <>
      <MultiCityHeader
        cities={cities}
        searchParams={searchParams}
        onBack={onBack}
      />

      <MultiCityRouteTabs
        cities={cities}
        activeTab={activeTab}
        flightCounts={flightCounts}
        onTabChange={setActiveTab}
      />

      <div className="space-y-3 sm:space-y-4">
        {currentFlights.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center shadow-lg">
            <div className="text-4xl mb-3">🛫</div>
            <p className="text-gray-600">No flights available for this route</p>
            <p className="text-xs text-gray-400 mt-1">Try selecting a different route or date</p>
          </div>
        ) : (
          currentFlights.map((flight) => {
            const isExpanded = expandedFlight === flight.flightKey;
            const uniqueKey = `${flight.flightKey}-${flight.airlineCode}-${flight.from.airportCode}-${flight.to.airportCode}-${flight.from.time}`;

            return (
              <DomesticFlightCard
                key={uniqueKey}
                flight={flight}
                isExpanded={isExpanded}
                isSelecting={isSelecting === flight.flightKey}
                onToggleExpand={toggleFlightDetails}
                onSelect={onSelectFlight}
              />
            );
          })
        )}
      </div>

      {/* Flight Count Summary */}
      <div className="mt-4 text-center text-xs text-gray-500">
        Showing {currentFlights.length} flight{currentFlights.length > 1 ? 's' : ''} for {cities[activeTab]?.from} → {cities[activeTab]?.to}
      </div>
    </>
  );
};

export default DomesticMultiCity;