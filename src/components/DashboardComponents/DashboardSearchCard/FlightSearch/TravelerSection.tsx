import React from 'react';
import { useRef, useState } from 'react';
import { Users } from 'lucide-react';
import TravelerDropdown from '../../../../features/flights/components/Common/TravelerDropdown';

interface TravelerSectionProps {
  travelers: string;
  adults: number;
  children: number;
  infants: number;
  travelClass: string;
  fareType: string;
  updateField: (field: string, value: any) => void;
}

export default function TravelerSection(props: TravelerSectionProps) {
  const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);
  const travelerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative h-full flex flex-col justify-end" ref={travelerRef}>
      <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
        Travellers, Class
      </label>
      <button
        onClick={() => setShowTravelerDropdown(!showTravelerDropdown)}
        className="w-full flex items-center text-base font-normal text-gray-900 bg-transparent border-0 outline-none text-left py-2"
      >
        <Users className="text-gray-400 w-4 h-4 mr-2" />
        <span className="truncate">{props.travelers}</span>
      </button>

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
  );
}
