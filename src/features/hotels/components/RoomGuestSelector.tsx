import React from "react";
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
        newRooms[index] = { ...newRooms[index], [field]: Math.max(0, value) };

        // Ensure at least 1 adult per room
        if (field === 'Adults' && newRooms[index].Adults < 1) {
            newRooms[index].Adults = 1;
        }

        // When children count changes, update childrenAges array
        if (field === 'Children') {
            const childCount = Math.max(0, value);
            const currentAges = newRooms[index].childrenAges || [];

            if (childCount > currentAges.length) {
                // Add default ages (5) for new children
                newRooms[index].childrenAges = [
                    ...currentAges,
                    ...Array(childCount - currentAges.length).fill(5)
                ];
            } else if (childCount < currentAges.length) {
                // Remove excess ages
                newRooms[index].childrenAges = currentAges.slice(0, childCount);
            }
        }

        onChange(newRooms);
    };

    const updateChildAge = (roomIndex: number, childIndex: number, age: number) => {
        const newRooms = [...rooms];
        const childrenAges = newRooms[roomIndex].childrenAges || [];
        childrenAges[childIndex] = Math.max(0, Math.min(17, age));
        newRooms[roomIndex].childrenAges = childrenAges;
        onChange(newRooms);
    };

    const addRoom = () => {
        if (rooms.length < maxRooms) {
            onChange([...rooms, { Adults: 1, Children: 0 }]);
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
                    className={`w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none cursor-pointer ${className}`}
                />
            </div>

            {isOpen && (
                <div className="absolute z-50 w-96 mt-2 bg-white border border-gray-200 rounded-lg shadow-xl p-6">
                    <div className="space-y-6">
                        {rooms.map((room, index) => (
                            <div key={index} className="pb-4 border-b border-gray-200 last:border-b-0">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="font-semibold text-gray-900">Room {index + 1}</h4>
                                    {rooms.length > 1 && (
                                        <button
                                            onClick={() => removeRoom(index)}
                                            className="text-red-600 hover:text-red-700 text-sm font-medium"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>

                                <div className="space-y-3">
                                    {/* Adults */}
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="font-medium text-gray-900">Adults</div>
                                            <div className="text-sm text-gray-500">12+ years</div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => updateRoom(index, 'Adults', room.Adults - 1)}
                                                disabled={room.Adults <= 1}
                                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <Minus className="w-4 h-4 text-gray-600" />
                                            </button>
                                            <span className="w-8 text-center font-medium">{room.Adults}</span>
                                            <button
                                                onClick={() => updateRoom(index, 'Adults', room.Adults + 1)}
                                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                                            >
                                                <Plus className="w-4 h-4 text-gray-600" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Children */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className="font-medium text-gray-900">Children</div>
                                                <div className="text-sm text-gray-500">0-12 years</div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => updateRoom(index, 'Children', room.Children - 1)}
                                                    disabled={room.Children <= 0}
                                                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    <Minus className="w-4 h-4 text-gray-600" />
                                                </button>
                                                <span className="w-8 text-center font-medium">{room.Children}</span>
                                                <button
                                                    onClick={() => updateRoom(index, 'Children', room.Children + 1)}
                                                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                                                >
                                                    <Plus className="w-4 h-4 text-gray-600" />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Age inputs for each child */}
                                        {room.Children > 0 && (
                                            <div className="mt-3 pt-3 border-t border-gray-100">
                                                <div className="text-xs font-medium text-gray-700 mb-2">
                                                    Ages of children at check-in
                                                </div>
                                                <div className="grid grid-cols-3 gap-2">
                                                    {Array.from({ length: room.Children }).map((_, childIndex) => (
                                                        <div key={childIndex} className="flex flex-col">
                                                            <label className="text-xs text-gray-500 mb-1">
                                                                Child {childIndex + 1}
                                                            </label>
                                                            <select
                                                                value={room.childrenAges?.[childIndex] || 5}
                                                                onChange={(e) => updateChildAge(index, childIndex, parseInt(e.target.value))}
                                                                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                                            >
                                                                {Array.from({ length: 18 }, (_, i) => i).map(age => (
                                                                    <option key={age} value={age}>
                                                                        {age} {age === 1 ? 'year' : 'years'}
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

                        {/* Add Room Button */}
                        {rooms.length < maxRooms && (
                            <button
                                onClick={addRoom}
                                className="w-full py-2 text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center justify-center gap-2"
                            >
                                <Plus className="w-4 h-4" />
                                Add Another Room
                            </button>
                        )}

                        {/* Done Button */}
                        <button
                            onClick={() => setIsOpen(false)}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium"
                        >
                            Done
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RoomGuestSelector;
