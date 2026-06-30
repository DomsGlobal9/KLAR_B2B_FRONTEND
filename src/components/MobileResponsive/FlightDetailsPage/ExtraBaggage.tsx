import React from 'react';
import BaggageLogo from '../../../../public/logo/Baggage.png';
import { CheckCircle } from 'lucide-react';

interface SSRItem {
  AirlineCode: string;
  amount: number;
  Description: string;
  iswca: boolean;
  isEmdResynced: boolean;
}

interface SelectedItem {
  segmentId: string;
  code: string;
  price: number;
  description?: string;
}

interface ExtraBaggageProps {
  baggageOptions?: SSRItem[];
  selectedBaggage?: {
    [passengerKey: string]: {
      [segmentId: string]: SelectedItem | null
    }
  };  // ← THIS IS THE CHANGE
  segmentBaggageOptions?: { [segmentId: string]: SSRItem[] };
  onSegmentChange?: (index: number) => void;
  currentSegmentId?: string;
  onSelect?: (
    passengerKey: string,
    baggageCode: string,
    segmentId: string,
    price: number,
    description: string,
  ) => void;
  passengerKeys?: string[];
  activePassenger?: number;
  setActivePassenger?: (index: number) => void;
  isPassengerComplete?: (index: number) => boolean;
  segmentIds?: string[];
}

const MobileExtraBaggage: React.FC<ExtraBaggageProps> = ({
  baggageOptions = [],
  selectedBaggage = {},
  segmentBaggageOptions = {},
  onSegmentChange,
  onSelect,
  passengerKeys = [],
  activePassenger = 0,
  setActivePassenger,
  isPassengerComplete,
  segmentIds = [],
  currentSegmentId = segmentIds[0] || '',
}) => {
  const currentBaggageOptions = segmentBaggageOptions[currentSegmentId] || baggageOptions;
  const currentPassenger = passengerKeys[activePassenger] || 'P1';

  // Get the current passenger's baggage for ALL segments
  const passengerBaggage = selectedBaggage[currentPassenger] || {};  // ← NEW LINE

  // Get the selection for the CURRENT segment only
  const currentSelection = passengerBaggage[currentSegmentId] || null;  // ← CHANGED THIS

  const handleAddClick = (
    e: React.MouseEvent,
    baggageCode: string,
    price: number,
    description: string,
  ) => {
    e.stopPropagation();
    onSelect?.(currentPassenger, baggageCode, currentSegmentId, price, description);

    const nextIndex = activePassenger + 1;
    if (nextIndex < passengerKeys.length) {
      setActivePassenger?.(nextIndex);
    }
  };

  // Calculate total selections across all passengers and segments  // ← NEW
  const totalSelections = Object.values(selectedBaggage).reduce((count, passengerBaggage) => {
    return count + Object.values(passengerBaggage).filter(v => v !== null).length;
  }, 0);

  const totalRequired = passengerKeys.length * segmentIds.length;  // ← NEW

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-800">Extra Baggage</h3>
        <span className="text-sm text-gray-500">
          {totalSelections}/{totalRequired} selected
        </span>
      </div>

      {/* Segment tabs - Always visible */}
      {segmentIds.length > 1 && (
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-2">Selecting for segment:</p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {segmentIds.map((segId, index) => {
              const isActive = currentSegmentId === segId;
              return (
                <button
                  key={segId}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSegmentChange?.(index);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-200 ${isActive
                    ? 'bg-[#001B85] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                >
                  Segment {index + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Passenger buttons - Always visible */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {passengerKeys.map((key, index) => {
          const isActive = activePassenger === index;

          // Check if this passenger has selected for the CURRENT segment
          const passengerBaggageForCheck = selectedBaggage[key] || {};
          const isCompleteForCurrentSegment = passengerBaggageForCheck[currentSegmentId] !== null;

          // Check if this passenger has selected for ALL segments
          let isFullyComplete = true;
          for (const segId of segmentIds) {
            if (!passengerBaggageForCheck[segId]) {
              isFullyComplete = false;
              break;
            }
          }

          return (
            <button
              key={key}
              onClick={() => setActivePassenger?.(index)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 flex items-center gap-2 ${isActive
                ? 'bg-[#001B85] text-white shadow-md'
                : isFullyComplete
                  ? 'bg-green-100 text-green-700 border border-green-300'
                  : isCompleteForCurrentSegment
                    ? 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              {key}
              {isFullyComplete && <CheckCircle className="w-3 h-3" />}
              {isCompleteForCurrentSegment && !isFullyComplete && (
                <span className="text-xs">✓</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Passenger selection info - Always visible */}
      <div className="mb-3">
        <p className="text-sm font-medium text-gray-700">
          Selecting for: <span className="text-[#001B85] font-bold">{currentPassenger}</span>
        </p>
        {currentSelection && (
          <p className="text-xs text-green-600 mt-1">
            ✓ Selected: {currentSelection.description || currentSelection.code}
          </p>
        )}
      </div>

      {/* Check if baggage options exist */}
      {currentBaggageOptions.length === 0 ||
        currentBaggageOptions.every((opt) => opt.amount === 0) ? (
        <p className="text-sm text-gray-500 text-center py-4">
          No baggage options available for this segment
        </p>
      ) : (
        <div className="space-y-3">
          {currentBaggageOptions.map((option) => {
            if (option.amount === 0) return null;

            const isSelected = currentSelection && currentSelection.code === option.AirlineCode;
            const hasSelectionForCurrentSegment =
              currentSelection !== null && currentSelection.segmentId === currentSegmentId;
            const isDisabled = hasSelectionForCurrentSegment && !isSelected;

            return (
              <div
                key={option.AirlineCode}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-200 ${isSelected
                  ? 'border-[#001B85] bg-blue-50'
                  : isDisabled
                    ? 'border-gray-200 bg-gray-50 opacity-60'
                    : 'border-[#E7E2D9] bg-white hover:border-[#001B85]'
                  }`}
              >
                <div
                  className="flex items-center justify-center w-14 h-14 rounded-lg flex-shrink-0"
                  style={{ background: '#ECBDBD' }}
                >
                  <img src={BaggageLogo} alt="Baggage" className="w-7 h-7 object-contain" />
                </div>

                <div className="flex-1 px-4">
                  <span className="text-base font-semibold text-gray-800">
                    {option.Description}
                  </span>
                </div>

                <div className="flex items-center space-x-4">
                  <span className="text-sm font-bold text-gray-800">INR {option.amount}</span>
                  <button
                    onClick={(e) => {
                      if (isSelected) {
                        e.stopPropagation();
                        onSelect?.(
                          currentPassenger,
                          option.AirlineCode,
                          currentSegmentId,
                          option.amount,
                          option.Description,
                        );
                      } else {
                        handleAddClick(e, option.AirlineCode, option.amount, option.Description);
                      }
                    }}
                    disabled={isDisabled}
                    className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors border ${isSelected
                      ? 'border-[#ECBDBD] text-[#7F0909] bg-white'
                      : isDisabled
                        ? 'border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed'
                        : 'border-[#ECBDBD] text-[#7F0909] bg-white hover:bg-[#ECBDBD] hover:text-white'
                      }`}
                  >
                    {isSelected ? 'REMOVE' : '+ ADD'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedBaggage && Object.keys(selectedBaggage).length > 0 && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm font-medium text-green-700 mb-2">Selected Baggage Summary:</p>
          {Object.entries(selectedBaggage).map(([passengerKey, passengerBaggage]) => {
            const selections = Object.entries(passengerBaggage).filter(([_, value]) => value !== null);
            if (selections.length === 0) return null;

            return (
              <div key={passengerKey} className="mb-2">
                <div className="text-xs font-medium text-gray-700">{passengerKey}:</div>
                {selections.map(([segId, selection]) => {
                  const segIndex = segmentIds.indexOf(segId);
                  return (
                    <div key={segId} className="flex justify-between text-xs ml-2">
                      <span className="text-gray-600">Segment {segIndex + 1}:</span>
                      <span className="text-gray-800 font-medium">
                        {selection.description || selection.code} (INR {selection.price})
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MobileExtraBaggage;
