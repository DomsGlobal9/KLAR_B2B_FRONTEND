import React, { useRef, useState } from 'react';
import { Users } from 'lucide-react';
import LocationAutocomplete from '../../../../features/search/components/LocationAutocomplete';
import TravelerDropdown from '../../../../features/flights/components/Common/TravelerDropdown';
import { DateInput } from '../DateInput';

interface OneWayReturnFormProps {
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
  validationErrors: Record<string, string>;
  updateField: (field: string, value: any) => void;
  handleSearch: () => void;
}

export default function OneWayReturnForm(props: OneWayReturnFormProps) {
  const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);
  const travelerRef = useRef<HTMLDivElement>(null);

  const columns = props.tripType === 'return' ? 'grid-cols-5' : 'grid-cols-4';

  return (
    <div className={`grid gap-4 ${columns}`}>
      {/* From Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">From</label>
        <LocationAutocomplete
          value={props.fromLocation}
          onChange={(value) => props.updateField('fromLocation', value)}
          placeholder="Enter city or airport"
          className={`w-full pl-4 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
            props.validationErrors.from ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {props.validationErrors.from && (
          <p className="mt-1 text-sm text-red-600">{props.validationErrors.from}</p>
        )}
      </div>

      {/* To Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">To</label>
        <LocationAutocomplete
          value={props.toLocation}
          onChange={(value) => props.updateField('toLocation', value)}
          placeholder="Enter city or airport"
          className={`w-full pl-4 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
            props.validationErrors.to ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {props.validationErrors.to && (
          <p className="mt-1 text-sm text-red-600">{props.validationErrors.to}</p>
        )}
      </div>

      {/* Departure Date */}
      <DateInput
        label="Departure"
        value={props.departureDate}
        onChange={(value) => {
          props.updateField('departureDate', value);
          if (props.returnDate && new Date(value) > new Date(props.returnDate)) {
            props.updateField('returnDate', value);
          }
        }}
        minDate={new Date().toISOString().split('T')[0]}
        error={props.validationErrors.departure}
      />

      {/* Return Date (if return trip) */}
      {props.tripType === 'return' && (
        <DateInput
          label="Return"
          value={props.returnDate}
          onChange={(value) => props.updateField('returnDate', value)}
          minDate={props.departureDate || new Date().toISOString().split('T')[0]}
          error={props.validationErrors.return}
        />
      )}

      {/* Travelers */}
      <div ref={travelerRef}>
        <label className="block text-sm font-medium text-gray-700 mb-2">Travelers</label>
        <div className="relative">
          <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
          <input
            type="text"
            value={props.travelers}
            readOnly
            onClick={() => setShowTravelerDropdown(!showTravelerDropdown)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg cursor-pointer"
          />
        </div>
        {showTravelerDropdown && (
          <TravelerDropdown
            adults={props.adults}
            children={props.children}
            infants={props.infants}
            travelClass={props.travelClass}
            onAddAdult={() => props.updateField('adults', props.adults + 1)}
            onRemoveAdult={() => props.updateField('adults', Math.max(1, props.adults - 1))}
            onAddChild={() => props.updateField('children', props.children + 1)}
            onRemoveChild={() => props.updateField('children', Math.max(0, props.children - 1))}
            onAddInfant={() => props.updateField('infants', props.infants + 1)}
            onRemoveInfant={() => props.updateField('infants', Math.max(0, props.infants - 1))}
            onClassChange={(value) => props.updateField('travelClass', value)}
            fareType={props.fareType}
            onFareTypeChange={(value) => props.updateField('fareType', value)}
            onClose={() => setShowTravelerDropdown(false)}
            validateTravelerCounts={() => ({ isValid: true, error: null })}
            maxTravelers={9}
            minAdults={1}
          />
        )}
      </div>
    </div>
  );
}