// InternationalMultiCity.tsx
import React from 'react';
import MultiCityHeader from './MultiCityHeader';
import InternationalItineraryCard, { InternationalItinerary } from './InternationalItineraryCard';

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

interface InternationalMultiCityProps {
  itineraries: InternationalItinerary[];
  searchParams: SearchParams | null;
  cities: Array<{ from: string; to: string; date: string }>;
  onBack: () => void;
  onSelectItinerary: (itinerary: InternationalItinerary) => void;
  isSelecting?: string | null;
}

const InternationalMultiCity: React.FC<InternationalMultiCityProps> = ({
  itineraries,
  searchParams,
  cities,
  onBack,
  onSelectItinerary,
  isSelecting,
}) => {
  return (
    <>
      <MultiCityHeader
        cities={cities}
        searchParams={searchParams}
        onBack={onBack}
      />

      <div className="space-y-3 sm:space-y-4">
        {itineraries.map((itinerary) => (
          <InternationalItineraryCard
            key={itinerary.itineraryKey}
            itinerary={itinerary}
            isSelecting={isSelecting === itinerary.itineraryKey}
            onSelect={onSelectItinerary}
          />
        ))}
      </div>
    </>
  );
};

export default InternationalMultiCity;