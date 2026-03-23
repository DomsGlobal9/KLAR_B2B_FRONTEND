import React from 'react';
import { Plane, MapPin, X } from 'lucide-react';
import LocationAutocomplete from '../../../../features/search/components/LocationAutocomplete';
import { DateInput } from '../DateInput';

interface MultiCitySegmentProps {
  index: number;
  segment: { from: string; to: string; date: string };
  isFirst: boolean;
  isLast: boolean;
  updateSegment: (index: number, field: string, value: string) => void;
  removeSegment: (index: number) => void;
  validationErrors: Record<string, string>;
  minDate?: string;
  children?: React.ReactNode;
}

export default function MultiCitySegment({
  index,
  segment,
  isFirst,
  isLast,
  updateSegment,
  removeSegment,
  validationErrors,
  minDate,
  children
}: MultiCitySegmentProps) {
  return (
    <div className={`bg-white rounded-2xl p-6 border border-gray-200 relative`}>
      {!isFirst && !isLast && (
        <button
          onClick={() => removeSegment(index)}
          className="absolute right-4 top-4 text-gray-400 hover:text-red-500 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      <div className="grid grid-cols-4 gap-6 items-end">
        {/* From */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
            From
          </label>
          <div className="relative flex items-center">
            <Plane className="text-gray-400 w-4 h-4 mr-2" />
            <LocationAutocomplete
              value={segment.from}
              onChange={(value) => updateSegment(index, 'from', value)}
              placeholder="Origin"
              className={`w-full text-base font-normal bg-transparent border-0 outline-none focus:outline-none ${
                validationErrors[`multi_from_${index}`] ? 'text-red-600' : 'text-gray-900'
              }`}
            />
          </div>
          {validationErrors[`multi_from_${index}`] && (
            <p className="mt-1 text-xs text-red-600">{validationErrors[`multi_from_${index}`]}</p>
          )}
        </div>

        {/* To */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
            To
          </label>
          <div className="relative flex items-center">
            <MapPin className="text-gray-400 w-4 h-4 mr-2" />
            <LocationAutocomplete
              value={segment.to}
              onChange={(value) => updateSegment(index, 'to', value)}
              placeholder="Destination"
              className={`w-full text-base font-normal bg-transparent border-0 outline-none focus:outline-none ${
                validationErrors[`multi_to_${index}`] ? 'text-red-600' : 'text-gray-900'
              }`}
            />
          </div>
          {validationErrors[`multi_to_${index}`] && (
            <p className="mt-1 text-xs text-red-600">{validationErrors[`multi_to_${index}`]}</p>
          )}
        </div>

        {/* Date */}
        <DateInput
          label="Departure"
          value={segment.date}
          onChange={(value) => updateSegment(index, 'date', value)}
          minDate={minDate || new Date().toISOString().split('T')[0]}
          error={validationErrors[`multi_date_${index}`]}
        />

        {/* Optional children (e.g., TravelerSection or Add City Button) */}
        <div className="flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}
