import { useState, useRef, useEffect } from 'react';
import { Users, Plus, Minus } from 'lucide-react';
import type { RoomOccupancy } from '../types/hotelTypes';

interface RoomGuestSelectorProps {
  rooms: RoomOccupancy[];
  onChange: (rooms: RoomOccupancy[]) => void;
  className?: string;
  maxRooms?: number;
}

const RoomGuestSelector = ({
  rooms,
  onChange,
  className = '',
  maxRooms = 5,
}: RoomGuestSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getSummaryText = () => {
    const totalRooms = rooms.length;
    const totalAdults = rooms.reduce((sum, room) => sum + room.Adults, 0);
    const totalChildren = rooms.reduce((sum, room) => sum + room.Children, 0);

    const parts = [`${totalRooms} Room${totalRooms > 1 ? 's' : ''}`];

    if (totalAdults > 0) {
      parts.push(`${totalAdults} Adult${totalAdults > 1 ? 's' : ''}`);
    }

    if (totalChildren > 0) {
      parts.push(`${totalChildren} Child${totalChildren > 1 ? 'ren' : ''}`);
    }

    return parts.join(', ');
  };

  const updateRoom = (index: number, field: 'Adults' | 'Children', value: number) => {
    const newRooms = [...rooms];
    const room = newRooms[index];
    if (!room) return;

    const updatedRoom: RoomOccupancy = {
      ...room,
      [field]: Math.max(0, value),
      Adults: room.Adults,
      Children: room.Children,
      childrenAges: room.childrenAges || [],
      paxes: room.paxes || []
    };

    if (field === 'Adults') updatedRoom.Adults = Math.max(1, value);
    if (field === 'Children') {
      const childCount = Math.max(0, value);
      updatedRoom.Children = childCount;
      const currentAges = room.childrenAges || [];
      if (childCount > currentAges.length) {
        updatedRoom.childrenAges = [...currentAges, ...Array(childCount - currentAges.length).fill(5)];
      } else {
        updatedRoom.childrenAges = currentAges.slice(0, childCount);
      }
    }

    newRooms[index] = updatedRoom;
    onChange(newRooms);
  };

  const updateChildAge = (roomIndex: number, childIndex: number, age: number) => {
    const newRooms = [...rooms];
    const room = newRooms[roomIndex];
    if (room && room.childrenAges) {
      const childrenAges = [...room.childrenAges];
      childrenAges[childIndex] = Math.max(0, Math.min(17, age));
      newRooms[roomIndex] = {
        ...room,
        childrenAges,
        Adults: room.Adults,
        Children: room.Children,
        paxes: room.paxes || []
      };
      onChange(newRooms);
    }
  };

  const addRoom = () => {
    if (rooms.length < maxRooms) {
      onChange([...rooms, { Adults: 1, Children: 0, childrenAges: [], paxes: [] }]);
    }
  };

  const removeRoom = (index: number) => {
    if (rooms.length > 1) {
      const newRooms = rooms.filter((_, i) => i !== index);
      onChange(newRooms);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
        <input
          type="text"
          value={getSummaryText()}
          readOnly
          onClick={() => setIsOpen(!isOpen)}
          placeholder="Select rooms & guests"
          className={`w-full pl-10 pr-4 py-3 border border-gray-300  focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none cursor-pointer ${className}`}
        />
      </div>

      {isOpen && (
        <div
          className={`absolute right-0 z-50 mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl p-5 transition-all duration-300 ${rooms.length > 1 ? 'w-[750px]' : 'w-[400px]'
            }`}
        >
          <div className="flex flex-col max-h-[70vh]">
            <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-200 hover:scrollbar-thumb-gray-300">
              <div className="space-y-5">
                <div
                  className={`grid gap-x-8 gap-y-6 ${rooms.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
                    }`}
                >
                  {rooms.map((room, index) => (
                    <div key={index} className="relative">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-gray-900 border-b-2 border-blue-500 pb-1">
                          Room {index + 1}
                        </h4>
                        {index > 0 && (
                          <button
                            onClick={() => removeRoom(index)}
                            className="text-red-500 hover:text-red-600 text-xs font-semibold uppercase tracking-wider bg-red-50 px-2 py-1 rounded"
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="space-y-4">
                        {/* Adults */}
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium text-gray-900">Adults</div>
                            <div className="text-xs text-gray-500">12+ years</div>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => updateRoom(index, 'Adults', room.Adults - 1)}
                              disabled={room.Adults <= 1}
                              className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5 text-gray-600" />
                            </button>
                            <span className="w-6 text-center font-bold text-gray-800">
                              {room.Adults}
                            </span>
                            <button
                              onClick={() => updateRoom(index, 'Adults', room.Adults + 1)}
                              className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5 text-gray-600" />
                            </button>
                          </div>
                        </div>

                        {/* Children */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium text-gray-900">Children</div>
                              <div className="text-xs text-gray-500">0-12 years</div>
                            </div>
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => updateRoom(index, 'Children', room.Children - 1)}
                                disabled={room.Children <= 0}
                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                              >
                                <Minus className="w-3.5 h-3.5 text-gray-600" />
                              </button>
                              <span className="w-6 text-center font-bold text-gray-800">
                                {room.Children}
                              </span>
                              <button
                                onClick={() => updateRoom(index, 'Children', room.Children + 1)}
                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5 text-gray-600" />
                              </button>
                            </div>
                          </div>

                          {/* Age inputs for each child */}
                          {room.Children > 0 && (
                            <div className="mt-2 pt-3 border-t border-gray-50">
                              <div className="text-[10px] uppercase font-bold text-gray-400 mb-2 tracking-widest">
                                Child Ages
                              </div>
                              <div className="grid grid-cols-3 gap-2">
                                {Array.from({ length: room.Children }).map((_, childIndex) => (
                                  <div key={childIndex} className="flex flex-col">
                                    <label className="text-[10px] text-gray-500 mb-1">
                                      Child {childIndex + 1}
                                    </label>
                                    <select
                                      value={room.childrenAges?.[childIndex] || 5}
                                      onChange={(e) =>
                                        updateChildAge(index, childIndex, parseInt(e.target.value))
                                      }
                                      className="w-full px-2 py-1 text-xs border border-gray-200 rounded bg-gray-50 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                    >
                                      {Array.from({ length: 18 }, (_, i) => i).map((age) => (
                                        <option key={age} value={age}>
                                          {age} {age === 1 ? 'yr' : 'yrs'}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-gray-100 flex flex-col gap-3 shrink-0">
              {rooms.length < maxRooms && (
                <button
                  onClick={addRoom}
                  className="w-full py-2.5 text-blue-600 hover:bg-blue-50 border border-dashed border-blue-200 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Add Another Room
                </button>
              )}

              <button
                onClick={() => setIsOpen(false)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold shadow-md hover:shadow-lg transition-all text-sm uppercase tracking-wide"
              >
                Apply Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomGuestSelector;
