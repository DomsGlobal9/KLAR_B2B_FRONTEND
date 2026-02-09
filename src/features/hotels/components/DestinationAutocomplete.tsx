import { useState, useRef, useEffect } from 'react';
import { MapPin } from 'lucide-react';
import { searchDestinations } from '../services/hotelSearchService';
import type { Destination } from '../types/hotelTypes';

interface DestinationAutocompleteProps {
    value: string;
    onChange: (value: string, code: string) => void;
    placeholder?: string;
    className?: string;
}

const DestinationAutocomplete = ({
    value,
    onChange,
    placeholder = 'Where are you going?',
    className = '',
}: DestinationAutocompleteProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [destinations, setDestinations] = useState<Destination[]>([]);
    const [filteredDestinations, setFilteredDestinations] = useState<Destination[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Fetch destinations when component mounts
    useEffect(() => {
        const fetchDestinations = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const data = await searchDestinations();
                // Ensure data is an array
                const destinationsArray = Array.isArray(data) ? data : [];
                setDestinations(destinationsArray);
                setFilteredDestinations(destinationsArray);
            } catch (err) {
                console.error('Error fetching destinations:', err);
                setError('Failed to load destinations');
                setDestinations([]);
                setFilteredDestinations([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDestinations();
    }, []);

    const handleInputChange = (input: string) => {
        onChange(input, '');
        setIsOpen(true);

        if (input.trim() === '') {
            setFilteredDestinations(destinations);
        } else {
            const filtered = destinations.filter((dest) =>
                dest.name?.toLowerCase().includes(input.toLowerCase()) ||
                dest.city?.toLowerCase().includes(input.toLowerCase()) ||
                dest.country?.toLowerCase().includes(input.toLowerCase()) ||
                dest.code?.toLowerCase().includes(input.toLowerCase())
            );
            setFilteredDestinations(filtered);
        }
    };

    const handleSelect = (destination: Destination) => {
        const displayValue = destination.city
            ? `${destination.city}, ${destination.country || destination.name}`
            : destination.name;
        onChange(displayValue, destination.code);
        setIsOpen(false);
    };

    const handleFocus = () => {
        setIsOpen(true);
        setFilteredDestinations(destinations);
    };

    return (
        <div className="relative" ref={wrapperRef}>
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            <input
                type="text"
                value={value}
                onChange={(e) => handleInputChange(e.target.value)}
                onFocus={handleFocus}
                placeholder={placeholder}
                className={className}
            />

            {isOpen && (
                <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-xl max-h-64 overflow-y-auto">
                    {isLoading ? (
                        <div className="px-4 py-3 text-center text-gray-500">
                            Loading destinations...
                        </div>
                    ) : error ? (
                        <div className="px-4 py-3 text-center text-red-500">
                            {error}
                        </div>
                    ) : filteredDestinations.length === 0 ? (
                        <div className="px-4 py-3 text-center text-gray-500">
                            No destinations found
                        </div>
                    ) : (
                        filteredDestinations.map((destination, index) => (
                            <button
                                key={index}
                                onClick={() => handleSelect(destination)}
                                className="w-full px-4 py-3 text-left hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                    <div>
                                        <p className="font-medium text-gray-900">
                                            {destination.city ? `${destination.city} (${destination.code})` : destination.name}
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            {destination.country || destination.name}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default DestinationAutocomplete;
