import { Search } from 'lucide-react';
import TripTypeSelector from './TripTypeSelector';
import OneWayReturnForm from './OneWayReturnForm';
import MultiCityForm from './MultiCityForm';

interface FlightSearchFormProps {
  tripType: string;
  fromLocation: string;
  toLocation: string;
  departureDate: string;
  returnDate: string;
  travelers: string;
  adults: number;
  children: number;
  infants: number;
  travelClass: string;
  fareType: string;
  segments?: Array<{ from: string; to: string; date: string }>;
  validationErrors: Record<string, string>;
  updateField: (field: any, value: any) => void;
  addSegment: () => void;
  removeSegment: (index: number) => void;
  updateSegment: (index: number, field: string, value: string) => void;
  canAddMoreSegments: boolean;
  handleSearch: () => void;
}

export default function FlightSearchForm(props: FlightSearchFormProps) {

  return (
    <>
      <TripTypeSelector
        tripType={props.tripType}
        onTripTypeChange={(value) => props.updateField('tripType', value)}
      />

      {props.tripType === 'multi-city' ? (
        <MultiCityForm
          segments={props.segments || []}
          addSegment={props.addSegment}
          removeSegment={props.removeSegment}
          updateSegment={props.updateSegment}
          canAddMoreSegments={props.canAddMoreSegments}
          travelers={props.travelers}
          adults={props.adults}
          children={props.children}
          infants={props.infants}
          travelClass={props.travelClass}
          fareType={props.fareType}
          validationErrors={props.validationErrors}
          updateField={props.updateField}
        />
      ) : (
        <OneWayReturnForm
          tripType={props.tripType}
          fromLocation={props.fromLocation}
          toLocation={props.toLocation}
          departureDate={props.departureDate}
          returnDate={props.returnDate}
          travelers={props.travelers}
          adults={props.adults}
          children={props.children}
          infants={props.infants}
          travelClass={props.travelClass}
          fareType={props.fareType}
          validationErrors={props.validationErrors}
          updateField={props.updateField}
          handleSearch={props.handleSearch}
        />
      )}

      <div className="flex items-center justify-between mt-8">
        <p className="text-sm text-gray-600">Live prices • Best deals guaranteed</p>
        <button
          // onClick={props.handleSearch}
          onClick={() => {
            console.log('Search button clicked');
            console.log('Current props:', {
              tripType: props.tripType,
              fromLocation: props.fromLocation,
              toLocation: props.toLocation,
              departureDate: props.departureDate,
              returnDate: props.returnDate,
              adults: props.adults,
              children: props.children,
              infants: props.infants,
              travelClass: props.travelClass
            });
            props.handleSearch();
          }}
          className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Search className="w-5 h-5" />
          Search Flights
        </button>
      </div>
    </>
  );
}