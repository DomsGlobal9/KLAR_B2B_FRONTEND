import React from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { FromLocation, ToLocation } from './IndividualComp';

interface RoundTripFormProps {
  from: string;
  fromCode: string;
  to: string;
  toCode: string;
  onFromChange: (value: string) => void;
  onFromCodeChange: (value: string) => void;
  onToChange: (value: string) => void;
  onToCodeChange: (value: string) => void;
  onSwap?: () => void;
}

const RoundTripForm: React.FC<RoundTripFormProps> = ({
  from,
  fromCode,
  to,
  toCode,
  onFromChange,
  onFromCodeChange,
  onToChange,
  onToCodeChange,
  onSwap,
}) => {
  return (
    <div className="w-full">
      <div className="flex items-center w-full gap-4">
        <div className="flex-1 min-w-0">
          <FromLocation
            label="From"
            placeholder="New Delhi"
            location={from}
            code={fromCode}
            airportName="Indira Gandhi Int..."
            onLocationChange={onFromChange}
            onCodeChange={onFromCodeChange}
          />
        </div>

        <div className="flex-shrink-0">
          <div 
            className="border border-[#7F0909]/10 rounded-full p-2 hover:bg-[#7F0909]/20 transition-colors cursor-pointer"
            onClick={onSwap}
          >
            <ArrowRightLeft size={15} className="text-[#7F0909]" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <ToLocation
            label="To"
            placeholder="Dubai"
            location={to}
            code={toCode}
            airportName="Dubai International..."
            onLocationChange={onToChange}
            onCodeChange={onToCodeChange}
          />
        </div>
      </div>
    </div>
  );
};

export default RoundTripForm;