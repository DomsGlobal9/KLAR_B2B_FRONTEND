import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';

interface Seat {
  seatNo: string;
  seatPosition: { row: number; column: number };
  isBooked: boolean;
  isLegroom: boolean;
  isAisle: boolean;
  isExitRow?: boolean;
  AirlineCode: string;
  amount: number;
  isEmdResynced: boolean;
  iswca: boolean;
}

interface SelectedSeatItem {
  segmentId: string;
  code: string;
  price: number;
  seatNo: string;
  isLegroom?: boolean;
  isAisle?: boolean;
  isExitRow?: boolean;
}

interface SeatSelectionProps {
  seats?: { [segmentId: string]: Seat[] };
  onSelect?: (passengerKey: string, seat: Seat, segmentId: string) => void;
  passengerKeys?: string[];
  activePassenger?: number;
  setActivePassenger?: (index: number) => void;
  isPassengerComplete?: (index: number) => boolean;
  selectedSeats?: { [key: string]: SelectedSeatItem | null };
  segmentIds?: string[];
  currentSegmentId?: string;
  onSegmentChange?: (index: number) => void;
}

const MobileSeatSelection: React.FC<SeatSelectionProps> = ({
  seats = {},
  onSelect,
  passengerKeys = [],
  activePassenger = 0,
  setActivePassenger,
  isPassengerComplete,
  selectedSeats = {},
  segmentIds = [],
  currentSegmentId = segmentIds[0] || '',
  onSegmentChange
}) => {
  // Store temporary seat selections per passenger
  const [tempSelections, setTempSelections] = useState<{ 
    [passengerKey: string]: { [segmentId: string]: Seat | null } 
  }>({});

  const currentPassenger = passengerKeys[activePassenger] || 'P1';
  const currentSelection = selectedSeats[currentPassenger] || null;
  const selectedSegmentId = currentSegmentId;

  // Get the temporary selection for the current passenger and segment
  const currentTempSelection = tempSelections[currentPassenger]?.[selectedSegmentId] || null;

  const getSeatColor = (seat: Seat, segmentId: string) => {
    const isAlreadySelected = currentSelection && currentSelection.segmentId === segmentId && currentSelection.code === seat.seatNo;
    const isTempSelected = tempSelections[currentPassenger]?.[segmentId]?.seatNo === seat.seatNo;
    
    if (seat.isBooked) return 'bg-gray-200 border-gray-300 cursor-not-allowed opacity-50';
    if (isAlreadySelected) return 'bg-blue-500 border-blue-500 text-white';
    if (isTempSelected) return 'bg-blue-500 border-blue-500 text-white';
    if (seat.isLegroom || seat.isExitRow) return 'bg-green-100 border-green-400 hover:border-green-600';
    if (seat.isAisle) return 'bg-yellow-50 border-yellow-300 hover:border-yellow-500';
    return 'bg-white border-[#DAC1BF] hover:border-[#001B85]';
  };

  const handleSeatClick = (seat: Seat, segmentId: string) => {
    if (seat.isBooked) return;

    const isAlreadySelected = currentSelection && currentSelection.segmentId === segmentId && currentSelection.code === seat.seatNo;
    if (isAlreadySelected) return;
    
    // Check if this seat is already temp selected for this passenger and segment
    const currentTempForPassenger = tempSelections[currentPassenger]?.[segmentId];
    if (currentTempForPassenger?.seatNo === seat.seatNo) {
      // Deselect
      setTempSelections(prev => ({
        ...prev,
        [currentPassenger]: {
          ...prev[currentPassenger],
          [segmentId]: null
        }
      }));
      return;
    }

    // Select this seat for this passenger and segment
    setTempSelections(prev => ({
      ...prev,
      [currentPassenger]: {
        ...prev[currentPassenger],
        [segmentId]: seat
      }
    }));
  };

  const getSeatPrice = (seat: Seat) => {
    if (seat.amount === 0) return 'Free';
    return `₹${seat.amount}`;
  };

  const handleAddSeat = (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentSegmentSeat = tempSelections[currentPassenger]?.[selectedSegmentId];
    if (currentSegmentSeat) {
      onSelect?.(currentPassenger, currentSegmentSeat, selectedSegmentId);
      
      // Clear the temp selection for this passenger and segment after adding
      setTempSelections(prev => ({
        ...prev,
        [currentPassenger]: {
          ...prev[currentPassenger],
          [selectedSegmentId]: null
        }
      }));

      // Move to next passenger if available
      const nextIndex = activePassenger + 1;
      if (nextIndex < passengerKeys.length) {
        setActivePassenger?.(nextIndex);
      }
    }
  };

  const handleRemoveSeat = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentSelection) {
      const seatToRemove: Seat = {
        seatNo: currentSelection.seatNo,
        seatPosition: { row: 0, column: 0 },
        isBooked: false,
        isLegroom: currentSelection.isLegroom || false,
        isAisle: currentSelection.isAisle || false,
        isExitRow: currentSelection.isExitRow || false,
        AirlineCode: currentSelection.code,
        amount: currentSelection.price,
        isEmdResynced: false,
        iswca: false
      };
      onSelect?.(currentPassenger, seatToRemove, currentSelection.segmentId);
    }
  };

  const handlePassengerClick = (index: number) => {
    setActivePassenger?.(index);
  };

  const handleRemoveSelectedSeat = (e: React.MouseEvent) => {
    e.stopPropagation();
    setTempSelections(prev => ({
      ...prev,
      [currentPassenger]: {
        ...prev[currentPassenger],
        [selectedSegmentId]: null
      }
    }));
  };

  const hasAnySeats = Object.values(seats).some(seatArray => seatArray && seatArray.length > 0);

  if (!hasAnySeats) {
    return (
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-2">Seat Selection</h3>
        <p className="text-sm text-gray-600 mb-4">
          Pick your favorite window or aisle seat for maximum comfort.
        </p>
        <p className="text-sm text-gray-500 text-center py-4">No seats available</p>
      </div>
    );
  }

  const selectedCount = Object.values(selectedSeats).filter(v => v !== null).length;

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-800">Seat Selection</h3>
        <span className="text-sm text-gray-500">
          {selectedCount}/{passengerKeys.length} selected
        </span>
      </div>

      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {passengerKeys.map((key, index) => {
          const isActive = activePassenger === index;
          const isComplete = isPassengerComplete?.(index) || false;

          return (
            <button
              key={key}
              onClick={(e) => {
                e.stopPropagation();
                handlePassengerClick(index);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 flex items-center gap-2 ${isActive
                ? 'bg-[#001B85] text-white shadow-md'
                : isComplete
                  ? 'bg-green-100 text-green-700 border border-green-300'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              {key}
              {isComplete && <CheckCircle className="w-3 h-3" />}
            </button>
          );
        })}
      </div>

      <div className="mb-3">
        <p className="text-sm font-medium text-gray-700">
          Selecting for: <span className="text-[#001B85] font-bold">{currentPassenger}</span>
        </p>
        {currentSelection && (
          <p className="text-xs text-green-600 mt-1">
            ✓ Selected: Seat {currentSelection.seatNo} (Segment {currentSelection.segmentId})
          </p>
        )}
        {currentTempSelection && !currentSelection && (
          <p className="text-xs text-blue-600 mt-1">
            ⚡ Temporarily selected: Seat {currentTempSelection.seatNo} (Click "Select Seat" to confirm)
          </p>
        )}
      </div>

      {segmentIds.length > 1 && (
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {segmentIds.map((segId, index) => (
            <button
              key={segId}
              onClick={() => onSegmentChange?.(index)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all duration-200 ${selectedSegmentId === segId
                ? 'bg-[#001B85] text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              Segment {index + 1}
            </button>
          ))}
        </div>
      )}

      <div className="mb-4 overflow-x-auto max-h-[320px] overflow-y-auto">
        <div className="min-w-[300px]">
          {Object.entries(seats).map(([segmentId, seatArray]) => {
            if (segmentId !== selectedSegmentId) return null;
            if (!seatArray || seatArray.length === 0) return null;

            const maxRow = Math.max(...seatArray.map(s => s.seatPosition.row));
            const minRow = Math.min(...seatArray.map(s => s.seatPosition.row));
            const maxCol = Math.max(...seatArray.map(s => s.seatPosition.column));
            const minCol = Math.min(...seatArray.map(s => s.seatPosition.column));
            const columnLabels = ['A', 'B', 'C', 'D', 'E', 'F'];

            return (
              <div key={segmentId}>
                <div className="text-xs text-gray-500 mb-2">Segment {segmentId}</div>
                <div className="grid grid-cols-6 gap-2 mb-2 sticky top-0 bg-white z-10 py-2">
                  {columnLabels.slice(minCol - 1, maxCol).map(col => (
                    <div key={col} className="text-center text-sm font-semibold text-gray-500">
                      {col}
                    </div>
                  ))}
                </div>

                {Array.from({ length: maxRow - minRow + 1 }, (_, i) => minRow + i).map(row => {
                  const rowSeats = seatArray.filter(s => s.seatPosition.row === row);
                  const sortedSeats = rowSeats.sort((a, b) => a.seatPosition.column - b.seatPosition.column);

                  return (
                    <div key={row} className="grid grid-cols-6 gap-2 mb-2">
                      {sortedSeats.map(seat => {
                        const isAlreadySelected = currentSelection && currentSelection.segmentId === segmentId && currentSelection.code === seat.seatNo;
                        const isTempSelected = tempSelections[currentPassenger]?.[segmentId]?.seatNo === seat.seatNo;
                        const isDisabled = currentSelection !== null && !isAlreadySelected;

                        return (
                          <button
                            key={seat.seatNo}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSeatClick(seat, segmentId);
                            }}
                            disabled={seat.isBooked || isDisabled}
                            className={`
                              w-full aspect-square rounded-lg border-2 text-xs font-medium transition-all duration-200 flex flex-col items-center justify-center
                              ${isAlreadySelected ? 'bg-blue-500 border-blue-500 text-white' : getSeatColor(seat, segmentId)}
                              ${!seat.isBooked && !isDisabled && 'hover:scale-105 hover:shadow-md'}
                              ${isTempSelected && !isAlreadySelected && 'scale-105 shadow-md border-blue-500'}
                              ${isDisabled && 'opacity-60 cursor-not-allowed'}
                            `}
                          >
                            <span>{seat.seatNo}</span>
                            {seat.amount > 0 && !seat.isBooked && (
                              <span className="text-[8px] font-normal">{isAlreadySelected ? '✓' : isTempSelected ? '⏳' : `₹${seat.amount}`}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-6 mb-4 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-green-500"></div>
          <span className="text-sm text-gray-600">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-blue-500"></div>
          <span className="text-sm text-gray-600">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-gray-400"></div>
          <span className="text-sm text-gray-600">Booked</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-green-100 border border-green-400"></div>
          <span className="text-sm text-gray-600">Extra Legroom</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-yellow-50 border border-yellow-300"></div>
          <span className="text-sm text-gray-600">Aisle</span>
        </div>
      </div>

      {currentTempSelection && !currentSelection && (
        <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg mb-4">
          <div>
            <span className="text-sm text-gray-600">Temporary Selection:</span>
            <span className="text-lg font-bold text-[#001B85] ml-2">{currentTempSelection.seatNo}</span>
            <span className="text-sm text-gray-500 ml-2">
              {getSeatPrice(currentTempSelection)}
            </span>
            <span className="text-xs text-gray-400 ml-2">
              {currentTempSelection.isLegroom && '• Extra Legroom'}
              {currentTempSelection.isExitRow && '• Exit Row'}
              {currentTempSelection.isAisle && '• Aisle'}
            </span>
          </div>
          <button
            onClick={handleRemoveSelectedSeat}
            className="text-sm text-red-500 hover:text-red-700 font-medium"
          >
            Remove
          </button>
        </div>
      )}

      {currentSelection && (
        <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg mb-4">
          <div>
            <span className="text-sm text-gray-600">Selected Seat:</span>
            <span className="text-lg font-bold text-green-700 ml-2">{currentSelection.seatNo}</span>
            <span className="text-sm text-gray-500 ml-2">
              ₹{currentSelection.price}
            </span>
            <span className="text-xs text-gray-400 ml-2">
              {currentSelection.isLegroom && '• Extra Legroom'}
              {currentSelection.isExitRow && '• Exit Row'}
              {currentSelection.isAisle && '• Aisle'}
            </span>
          </div>
          <button
            onClick={handleRemoveSeat}
            className="text-sm text-red-500 hover:text-red-700 font-medium"
          >
            Remove
          </button>
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-gray-100 sticky bottom-0 bg-white py-2">
        <div>
          <span className="text-sm text-gray-500">Seat Price</span>
          <div className="text-2xl font-bold text-[#EF4444]">
            {currentTempSelection ? getSeatPrice(currentTempSelection) : currentSelection ? 'Selected' : 'Select a seat'}
          </div>
        </div>
        <button
          onClick={handleAddSeat}
          disabled={!currentTempSelection || !!currentSelection}
          className={`
            px-6 py-2.5 rounded-lg text-sm font-medium transition-colors
            ${currentTempSelection && !currentSelection
              ? 'bg-[#001B85] hover:bg-blue-900 text-white cursor-pointer'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }
          `}
        >
          {currentSelection ? 'Seat Selected' : currentTempSelection ? `Select Seat ${currentTempSelection.seatNo}` : 'Select Seat'}
        </button>
      </div>
    </div>
  );
};

export default MobileSeatSelection;