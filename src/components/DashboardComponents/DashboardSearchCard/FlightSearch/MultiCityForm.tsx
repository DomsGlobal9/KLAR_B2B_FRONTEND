import React from 'react';
import MultiCitySegment from './MultiCitySegment';
import { Plus } from 'lucide-react';
import TravelerSection from './TravelerSection';

interface MultiCityFormProps {
  segments: Array<{ from: string; to: string; date: string }>;
  addSegment: () => void;
  updateSegment: (index: number, field: string, value: string) => void;
  removeSegment: (index: number) => void;
  canAddMoreSegments: boolean;
  travelers: string;
  adults: number;
  children: number;
  infants: number;
  travelClass: string;
  fareType: string;
  validationErrors: Record<string, string>;
  updateField: (field: string, value: any) => void;
}

export default function MultiCityForm(props: MultiCityFormProps) {
  return (
    <div className="space-y-4">
      {props.segments.map((segment, index) => (
        <MultiCitySegment
          key={index}
          index={index}
          segment={segment}
          isFirst={index === 0}
          isLast={index === props.segments.length - 1}
          updateSegment={props.updateSegment}
          removeSegment={props.removeSegment}
          validationErrors={props.validationErrors}
          minDate={index > 0 ? props.segments[index - 1]?.date : undefined}
        >
          {index === 0 && (
            <TravelerSection
              travelers={props.travelers}
              adults={props.adults}
              children={props.children}
              infants={props.infants}
              travelClass={props.travelClass}
              fareType={props.fareType}
              updateField={props.updateField}
            />
          )}
          {index === props.segments.length - 1 && index > 0 && props.canAddMoreSegments && (
            <div className="flex justify-end">
              <button
                onClick={props.addSegment}
                className="flex items-center gap-2 px-5 py-2.5 border-2 border-gray-300 rounded-full font-medium hover:border-gray-400"
              >
                <Plus className="w-4 h-4" />
                Add Another City
              </button>
            </div>
          )}
        </MultiCitySegment>
      ))}
    </div>
  );
}