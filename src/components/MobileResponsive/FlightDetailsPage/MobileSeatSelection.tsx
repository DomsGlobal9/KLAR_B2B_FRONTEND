// components/MobileSeatSelection.tsx
import React, { useState } from 'react';

interface SeatSelectionProps {
  price?: string;
  onSelect?: (seat: string) => void;
}

interface Seat {
  id: string;
  row: number;
  column: string;
  status: 'available' | 'selected' | 'occupied';
}

const MobileSeatSelection: React.FC<SeatSelectionProps> = ({ 
  price = '₹200', 
  onSelect 
}) => {
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'Economy' | 'Business' | 'First Class'>('Economy');

  const columns = ['A', 'B', 'C', 'D', 'E', 'F'];
  const rows = [10, 11, 12, 13];

  // Generate seats with some occupied for demo
  const generateSeats = (): Seat[] => {
    const seats: Seat[] = [];
    rows.forEach(row => {
      columns.forEach(col => {
        let status: 'available' | 'selected' | 'occupied' = 'available';
        // Mark some seats as occupied for demo
        if ((row === 10 && (col === 'A' || col === 'F')) || 
            (row === 12 && (col === 'C' || col === 'D')) ||
            (row === 13 && col === 'B')) {
          status = 'occupied';
        }
        seats.push({
          id: `${row}${col}`,
          row,
          column: col,
          status
        });
      });
    });
    return seats;
  };

  const [seats, setSeats] = useState<Seat[]>(generateSeats());

  const handleSeatClick = (seat: Seat) => {
    if (seat.status === 'occupied') return;
    
    // If seat is already selected, deselect it
    if (seat.status === 'selected') {
      setSeats(prev => prev.map(s => 
        s.id === seat.id ? { ...s, status: 'available' } : s
      ));
      setSelectedSeat(null);
      return;
    }

    // Deselect previously selected seat
    setSeats(prev => prev.map(s => 
      s.status === 'selected' ? { ...s, status: 'available' } : s
    ));
    
    // Select new seat
    setSeats(prev => prev.map(s => 
      s.id === seat.id ? { ...s, status: 'selected' } : s
    ));
    setSelectedSeat(seat.id);
  };

  const getSeatColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-white border-[#DAC1BF] hover:border-[#001B85]';
      case 'selected':
        return 'bg-blue-500 border-blue-500 text-white';
      case 'occupied':
        return 'bg-gray-200 border-gray-300 cursor-not-allowed opacity-50';
      default:
        return 'bg-white border-[#DAC1BF]';
    }
  };

  const getSeatLabel = (status: string) => {
    switch (status) {
      case 'available':
        return 'Available';
      case 'selected':
        return 'Selected';
      case 'occupied':
        return 'Occupied';
      default:
        return '';
    }
  };

  const getStatusDotColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-500';
      case 'selected':
        return 'bg-blue-500';
      case 'occupied':
        return 'bg-gray-400';
      default:
        return 'bg-gray-300';
    }
  };

  return (
    <div>
      <h3 className="text-lg font-bold text-gray-800 mb-2">Seat Selection</h3>
      <p className="text-sm text-gray-600 mb-4">
        Pick your favorite window or aisle seat for maximum comfort.
      </p>

      {/* Cabin Class Tabs */}
      <div className="flex gap-2 mb-4 border-b border-gray-200">
        {(['Economy', 'Business', 'First Class'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 ${
              activeTab === tab
                ? 'border-[#001B85] text-[#001B85]'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Seat Grid */}
      <div className="mb-4 overflow-x-auto">
        <div className="min-w-[300px]">
          {/* Column Headers */}
          <div className="grid grid-cols-6 gap-2 mb-2">
            {columns.map(col => (
              <div key={col} className="text-center text-sm font-semibold text-gray-500">
                {col}
              </div>
            ))}
          </div>

          {/* Seat Rows */}
          {rows.map(row => (
            <div key={row} className="grid grid-cols-6 gap-2 mb-2">
              {columns.map(col => {
                const seat = seats.find(s => s.row === row && s.column === col);
                if (!seat) return null;
                return (
                  <button
                    key={seat.id}
                    onClick={() => handleSeatClick(seat)}
                    disabled={seat.status === 'occupied'}
                    className={`
                      w-full aspect-square rounded-lg border-2 text-sm font-medium transition-all duration-200
                      ${getSeatColor(seat.status)}
                      ${seat.status === 'available' && 'hover:scale-105 hover:shadow-md'}
                      ${seat.status === 'selected' && 'scale-105 shadow-md'}
                    `}
                  >
                    {seat.status === 'selected' ? '✓' : row}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 mb-4 flex-wrap">
        {(['available', 'selected', 'occupied'] as const).map((status) => (
          <div key={status} className="flex items-center gap-2">
            <div className={`w-4 h-4 rounded ${getStatusDotColor(status)}`}></div>
            <span className="text-sm text-gray-600 capitalize">{status}</span>
          </div>
        ))}
      </div>

      {/* Selected Seat Display */}
      {selectedSeat && (
        <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg mb-4">
          <div>
            <span className="text-sm text-gray-600">Selected Seat:</span>
            <span className="text-lg font-bold text-[#001B85] ml-2">{selectedSeat}</span>
          </div>
          <button
            onClick={() => {
              setSeats(prev => prev.map(s => 
                s.status === 'selected' ? { ...s, status: 'available' } : s
              ));
              setSelectedSeat(null);
            }}
            className="text-sm text-red-500 hover:text-red-700 font-medium"
          >
            Remove
          </button>
        </div>
      )}

      {/* Price and Select Button */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div>
          <span className="text-sm text-gray-500">Seat Price</span>
          <div className="text-2xl font-bold text-[#EF4444]">{price}</div>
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
          {selectedSeat ? `Select Seat ${selectedSeat}` : 'Select Seat'}
        </button>
      </div>
    </div>
  );
};

export default MobileSeatSelection;