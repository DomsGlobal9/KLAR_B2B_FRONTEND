import React, { useState } from 'react';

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

interface SeatSelectionProps {
  seats?: Seat[];
  onSelect?: (seat: Seat) => void;
}

const MobileSeatSelection: React.FC<SeatSelectionProps> = ({
  seats = [],
  onSelect
}) => {
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);

  const getSeatColor = (seat: Seat) => {
    if (seat.isBooked) return 'bg-gray-200 border-gray-300 cursor-not-allowed opacity-50';
    if (selectedSeat?.seatNo === seat.seatNo) return 'bg-blue-500 border-blue-500 text-white';
    if (seat.isLegroom || seat.isExitRow) return 'bg-green-100 border-green-400 hover:border-green-600';
    if (seat.isAisle) return 'bg-yellow-50 border-yellow-300 hover:border-yellow-500';
    return 'bg-white border-[#DAC1BF] hover:border-[#001B85]';
  };

  const getSeatLabel = (seat: Seat) => {
    if (seat.isBooked) return 'Booked';
    if (selectedSeat?.seatNo === seat.seatNo) return 'Selected';
    if (seat.isLegroom || seat.isExitRow) return 'Extra Legroom';
    if (seat.isAisle) return 'Aisle';
    return 'Available';
  };

  const getStatusDotColor = (seat: Seat) => {
    if (seat.isBooked) return 'bg-gray-400';
    if (selectedSeat?.seatNo === seat.seatNo) return 'bg-blue-500';
    if (seat.isLegroom || seat.isExitRow) return 'bg-green-500';
    if (seat.isAisle) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const handleSeatClick = (seat: Seat) => {
    if (seat.isBooked) return;

    if (selectedSeat?.seatNo === seat.seatNo) {
      setSelectedSeat(null);
      return;
    }

    setSelectedSeat(seat);
    onSelect?.(seat);
  };

  const getSeatPrice = (seat: Seat) => {
    if (seat.amount === 0) return 'Free';
    return `₹${seat.amount}`;
  };

  if (seats.length === 0) {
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

  const maxRow = Math.max(...seats.map(s => s.seatPosition.row));
  const minRow = Math.min(...seats.map(s => s.seatPosition.row));
  const maxCol = Math.max(...seats.map(s => s.seatPosition.column));
  const minCol = Math.min(...seats.map(s => s.seatPosition.column));

  const columnLabels = ['A', 'B', 'C', 'D', 'E', 'F'];

  return (
    <div>
      <h3 className="text-lg font-bold text-gray-800 mb-2">Seat Selection</h3>
      <p className="text-sm text-gray-600 mb-4">
        Pick your favorite window or aisle seat for maximum comfort.
      </p>

      <div className="mb-4 overflow-x-auto">
        <div className="min-w-[300px]">
          <div className="grid grid-cols-6 gap-2 mb-2">
            {columnLabels.slice(minCol - 1, maxCol).map(col => (
              <div key={col} className="text-center text-sm font-semibold text-gray-500">
                {col}
              </div>
            ))}
          </div>

          {Array.from({ length: maxRow - minRow + 1 }, (_, i) => minRow + i).map(row => {
            const rowSeats = seats.filter(s => s.seatPosition.row === row);
            const sortedSeats = rowSeats.sort((a, b) => a.seatPosition.column - b.seatPosition.column);

            return (
              <div key={row} className="grid grid-cols-6 gap-2 mb-2">
                {sortedSeats.map(seat => (
                  <button
                    key={seat.seatNo}
                    onClick={() => handleSeatClick(seat)}
                    disabled={seat.isBooked}
                    className={`
                      w-full aspect-square rounded-lg border-2 text-xs font-medium transition-all duration-200 flex flex-col items-center justify-center
                      ${getSeatColor(seat)}
                      ${!seat.isBooked && 'hover:scale-105 hover:shadow-md'}
                      ${selectedSeat?.seatNo === seat.seatNo && 'scale-105 shadow-md'}
                    `}
                  >
                    <span>{seat.seatNo}</span>
                    {seat.amount > 0 && !seat.isBooked && (
                      <span className="text-[8px] font-normal">₹{seat.amount}</span>
                    )}
                  </button>
                ))}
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

      {selectedSeat && (
        <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg mb-4">
          <div>
            <span className="text-sm text-gray-600">Selected Seat:</span>
            <span className="text-lg font-bold text-[#001B85] ml-2">{selectedSeat.seatNo}</span>
            <span className="text-sm text-gray-500 ml-2">
              {getSeatPrice(selectedSeat)}
            </span>
            <span className="text-xs text-gray-400 ml-2">
              {selectedSeat.isLegroom && '• Extra Legroom'}
              {selectedSeat.isExitRow && '• Exit Row'}
              {selectedSeat.isAisle && '• Aisle'}
            </span>
          </div>
          <button
            onClick={() => {
              setSelectedSeat(null);
            }}
            className="text-sm text-red-500 hover:text-red-700 font-medium"
          >
            Remove
          </button>
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div>
          <span className="text-sm text-gray-500">Seat Price</span>
          <div className="text-2xl font-bold text-[#EF4444]">
            {selectedSeat ? getSeatPrice(selectedSeat) : 'Select a seat'}
          </div>
        </div>
        <button
          onClick={() => {
            if (selectedSeat) {
              onSelect?.(selectedSeat);
            }
          }}
          disabled={!selectedSeat}
          className={`
            px-6 py-2.5 rounded-lg text-sm font-medium transition-colors
            ${selectedSeat
              ? 'bg-[#001B85] hover:bg-blue-900 text-white cursor-pointer'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }
          `}
        >
          {selectedSeat ? `Select Seat ${selectedSeat.seatNo}` : 'Select Seat'}
        </button>
      </div>
    </div>
  );
};

export default MobileSeatSelection;