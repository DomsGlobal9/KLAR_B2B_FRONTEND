import React from "react";

import { useState, useRef, useEffect } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { searchDestinations } from '../services/hotelSearchService';
import type { Destination } from '../types/hotelTypes';

interface DestinationAutocompleteProps {
    value: string;
    onChange: (value: string, code: string) => void;
    placeholder?: string;
    className?: string;
}

export default function DestinationAutocomplete({
    value,
    onChange,
    placeholder,
    className
}: DestinationAutocompleteProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [destinations, setDestinations] = useState<Destination[]>([]);
    const [filteredDestinations, setFilteredDestinations] = useState<Destination[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchDestinations = async () => {
            try {
                setIsLoading(true);
                const data = await searchDestinations();
                setDestinations(data);
            } catch (error) {
                console.error('Failed to fetch destinations:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDestinations();
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleInputChange = (inputValue: string) => {
        // Only update the display value, not the code yet
        // We can pass empty code or keep previous code? 
        // The parent expects (location, code). 
        // If user types, code is likely invalid until they select.
        onChange(inputValue, '');

        setIsOpen(true);
        if (inputValue.trim() === '') {
            setFilteredDestinations(destinations);
        } else {
            const filtered = destinations.filter(dest =>
                dest.name.toLowerCase().includes(inputValue.toLowerCase()) ||
                (dest.city && dest.city.toLowerCase().includes(inputValue.toLowerCase())) ||
                (dest.country && dest.country.toLowerCase().includes(inputValue.toLowerCase()))
            );
            setFilteredDestinations(filtered);
        }
    };

    const handleSelect = (dest: Destination) => {
        onChange(dest.name, dest.code);
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={wrapperRef}>
            <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                <input
                    type="text"
                    value={value}
                    onChange={(e) => handleInputChange(e.target.value)}
                    onFocus={() => {
                        setIsOpen(true);
                        setFilteredDestinations(
                            value.trim() === ''
                                ? destinations
                                : destinations.filter(dest =>
                                    dest.name.toLowerCase().includes(value.toLowerCase()) ||
                                    (dest.city && dest.city.toLowerCase().includes(value.toLowerCase()))
                                )
                        );
                    }}
                    placeholder={placeholder}
                    className={className}
                    disabled={isLoading && destinations.length === 0}
                />
                {isLoading && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
                    </div>
                )}
            </div>
            {isOpen && !isLoading && (
                <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-xl max-h-64 overflow-y-auto">
                    {filteredDestinations.length > 0 ? (
                        filteredDestinations.map((dest, index) => (
                            <button
                                key={`${dest.code}-${index}`}
                                onClick={() => handleSelect(dest)}
                                className="w-full px-4 py-3 text-left hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    <MapPin className="w-4 h-4 text-gray-400" />
                                    <div>
                                        <p className="font-medium text-gray-900">{dest.name}</p>
                                        <p className="text-sm text-gray-500">{dest.country}</p>
                                    </div>
                                </div>
                            </button>
                        ))
                    ) : (
                        <div className="px-4 py-3 text-sm text-gray-500">No destinations found</div>
                    )}
                </div>
            )}
        </div>
    );
}
