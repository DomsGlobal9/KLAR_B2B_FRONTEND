import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Plane,
    Hotel,
    Package,
    FileText,
    Shield,
    MapPin,
    Calendar,
    Users,
    Search,
    Plus,
    Minus,

} from 'lucide-react';
import FlightsContent from '../../features/flights/components/FlightsContent';
import HotelsContent from '../../features/hotels/components/HotelsContent';
import VisaContent from '../../features/visa/components/VisaContent';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import ToursPackagesContent from '../../features/packages/components/ToursPackagesContent';
import LocationAutocomplete from '../../features/search/components/LocationAutocomplete';
import RoomGuestSelector from '../../features/hotels/components/RoomGuestSelector';
import DestinationAutocomplete from '../../features/hotels/components/DestinationAutocomplete';
import LandingNavbar from '../../components/layout/Navbar/LandingNavbar';
import { searchHotels } from '../../features/hotels/services/hotelSearchService';
import type { RoomOccupancy } from '../../features/hotels/types/hotelTypes';

interface DashboardProps {
    onLogout: () => void;
    onFlightSearch?: (params: {
        tripType: string;
        from: string;
        to: string;
        departure: string;
        travelers: string;
        class: string;
        fareType: string;
    }) => void;
}

interface Location {
    city: string;
    country: string;
    code: string;
}

const locations: Location[] = [
    { city: 'Mumbai', country: 'India', code: 'BOM' },
    { city: 'Delhi', country: 'India', code: 'DEL' },
    { city: 'Bangalore', country: 'India', code: 'BLR' },
    { city: 'Chennai', country: 'India', code: 'MAA' },
    { city: 'Kolkata', country: 'India', code: 'CCU' },
    { city: 'Hyderabad', country: 'India', code: 'HYD' },
    { city: 'Pune', country: 'India', code: 'PNQ' },
    { city: 'Ahmedabad', country: 'India', code: 'AMD' },
    { city: 'Jaipur', country: 'India', code: 'JAI' },
    { city: 'Chandigarh', country: 'India', code: 'IXC' },
    { city: 'Goa', country: 'India', code: 'GOI' },
    { city: 'Kochi', country: 'India', code: 'COK' },
    { city: 'Dubai', country: 'UAE', code: 'DXB' },
    { city: 'Abu Dhabi', country: 'UAE', code: 'AUH' },
    { city: 'Singapore', country: 'Singapore', code: 'SIN' },
    { city: 'Bangkok', country: 'Thailand', code: 'BKK' },
    { city: 'Kuala Lumpur', country: 'Malaysia', code: 'KUL' },
    { city: 'London', country: 'UK', code: 'LHR' },
    { city: 'New York', country: 'USA', code: 'JFK' },
    { city: 'Paris', country: 'France', code: 'CDG' },
    { city: 'Sydney', country: 'Australia', code: 'SYD' },
    { city: 'Tokyo', country: 'Japan', code: 'NRT' },
];

const CityAutocomplete = ({
    value,
    onChange,
    placeholder,
    className
}: {
    value: string;
    onChange: (val: string) => void;
    placeholder: string;
    className: string;
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [filteredLocations, setFilteredLocations] = useState<Location[]>([]);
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

    const handleChange = (input: string) => {
        onChange(input);
        setIsOpen(true);
        if (input.trim() === '') {
            setFilteredLocations(locations);
        } else {
            setFilteredLocations(locations.filter(loc =>
                loc.city.toLowerCase().includes(input.toLowerCase()) ||
                loc.country.toLowerCase().includes(input.toLowerCase()) ||
                loc.code.toLowerCase().includes(input.toLowerCase())
            ));
        }
    };

    const handleSelect = (loc: Location) => {
        onChange(`${loc.city} (${loc.code}), ${loc.country}`);
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={wrapperRef}>
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            <input
                type="text"
                value={value}
                onChange={(e) => handleChange(e.target.value)}
                onFocus={() => {
                    setIsOpen(true);
                    setFilteredLocations(locations);
                }}
                placeholder={placeholder}
                className={className}
            />
            {isOpen && (
                <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-xl max-h-64 overflow-y-auto">
                    {filteredLocations.map((loc, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleSelect(loc)}
                            className="w-full px-4 py-3 text-left hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <MapPin className="w-4 h-4 text-gray-400" />
                                <div>
                                    <p className="font-medium text-gray-900">{loc.city} ({loc.code})</p>
                                    <p className="text-sm text-gray-500">{loc.country}</p>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default function Dashboard({ onLogout, onFlightSearch }: DashboardProps) {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('flights');
    const [tripType, setTripType] = useState('return');
    const [fromLocation, setFromLocation] = useState('');
    const [toLocation, setToLocation] = useState('');
    const [departureDate, setDepartureDate] = useState('');
    const [returnDate, setReturnDate] = useState('');
    const [travelers, setTravelers] = useState('1 Traveler');

    // Helper to update end date if start date is after it
    const handleStartDateChange = (
        newStartDate: string,
        currentEndDate: string,
        setStartDate: (d: string) => void,
        setEndDate: (d: string) => void
    ) => {
        setStartDate(newStartDate);
        if (currentEndDate && new Date(newStartDate) > new Date(currentEndDate)) {
            setEndDate(newStartDate);
        }
    };

    const [showFromDropdown, setShowFromDropdown] = useState(false);
    const [showToDropdown, setShowToDropdown] = useState(false);
    const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);
    const [filteredFromLocations, setFilteredFromLocations] = useState<Location[]>([]);
    const [filteredToLocations, setFilteredToLocations] = useState<Location[]>([]);

    const [adults, setAdults] = useState(1);
    const [children, setChildren] = useState(0);
    const [infants, setInfants] = useState(0);
    const [travelClass, setTravelClass] = useState('Economy');

    const fromInputRef = useRef<HTMLInputElement>(null);
    const toInputRef = useRef<HTMLInputElement>(null);
    const travelerRef = useRef<HTMLDivElement>(null);

    const [multiCitySegments, setMultiCitySegments] = useState([
        { from: '', to: '', date: '' },
        { from: '', to: '', date: '' },
        { from: '', to: '', date: '' },
    ]);

    const [bookForGroup, setBookForGroup] = useState(false);
    const [hotelLocation, setHotelLocation] = useState('');
    const [hotelDestinationCode, setHotelDestinationCode] = useState('');
    const [checkInDate, setCheckInDate] = useState('');
    const [checkOutDate, setCheckOutDate] = useState('');
    const [hotelRooms, setHotelRooms] = useState<RoomOccupancy[]>([
        { Adults: 2, Children: 0 }
    ]);
    const [isSearchingHotels, setIsSearchingHotels] = useState(false);
    const [hotelSearchError, setHotelSearchError] = useState<string | null>(null);

    const [tourDestination, setTourDestination] = useState('');
    const [tourDeparture, setTourDeparture] = useState('');
    const [tourReturn, setTourReturn] = useState('');

    const [visaTripType, setVisaTripType] = useState('return');
    const [visaDestination, setVisaDestination] = useState('');
    const [visaCheckIn, setVisaCheckIn] = useState('');
    const [visaCheckOut, setVisaCheckOut] = useState('');
    const [visaRoomsGuests, setVisaRoomsGuests] = useState('');

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (fromInputRef.current && !fromInputRef.current.contains(event.target as Node)) {
                setShowFromDropdown(false);
            }
            if (toInputRef.current && !toInputRef.current.contains(event.target as Node)) {
                setShowToDropdown(false);
            }
            if (travelerRef.current && !travelerRef.current.contains(event.target as Node)) {
                setShowTravelerDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const total = adults + children + infants;
        setTravelers(`${total} Traveler${total > 1 ? 's' : ''}, ${travelClass}`);
    }, [adults, children, infants, travelClass]);

    const handleFromLocationChange = (value: string) => {
        setFromLocation(value);
        setShowFromDropdown(true);
        if (value.trim() === '') {
            setFilteredFromLocations(locations);
        } else {
            const filtered = locations.filter(
                (loc) =>
                    loc.city.toLowerCase().includes(value.toLowerCase()) ||
                    loc.country.toLowerCase().includes(value.toLowerCase()) ||
                    loc.code.toLowerCase().includes(value.toLowerCase())
            );
            setFilteredFromLocations(filtered);
        }
    };

    const handleToLocationChange = (value: string) => {
        setToLocation(value);
        setShowToDropdown(true);
        if (value.trim() === '') {
            setFilteredToLocations(locations);
        } else {
            const filtered = locations.filter(
                (loc) =>
                    loc.city.toLowerCase().includes(value.toLowerCase()) ||
                    loc.country.toLowerCase().includes(value.toLowerCase()) ||
                    loc.code.toLowerCase().includes(value.toLowerCase())
            );
            setFilteredToLocations(filtered);
        }
    };

    const selectFromLocation = (location: Location) => {
        setFromLocation(`${location.city} (${location.code}), ${location.country}`);
        setShowFromDropdown(false);
    };

    const selectToLocation = (location: Location) => {
        setToLocation(`${location.city} (${location.code}), ${location.country}`);
        setShowToDropdown(false);
    };

    return (
        <div className="min-h-screen bg-gray-50">

            {/* Header Section with Airplane Wing Background */}
            <div className="relative overflow-hidden">
                {/* Background Image - Airplane Wing Sunset */}
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{
                        backgroundImage: 'url(/images/airplane-wing-sky.jpg)',
                    }}
                />
                {/* Gradient overlay for better text readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-blue-900/40 via-purple-900/30 to-pink-900/40" />
                <div className="relative z-10">
                    <LandingNavbar onLogout={onLogout} />
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20">
                        <div className="text-center mb-12">
                            <h1 className="text-5xl font-bold text-white mb-4">Your Journey Begins Here</h1>
                            <p className="text-xl text-white/90">
                                Discover amazing destinations and create unforgettable memories
                            </p>
                        </div>

                        {/* Search Card */}
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                            <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-8 mb-12">
                                <div className="flex gap-4 mb-6 border-b border-gray-200">
                                    <button
                                        onClick={() => setActiveTab('flights')}
                                        className={`flex items-center gap-2 px-6 py-3 font-medium transition-all ${activeTab === 'flights'
                                            ? 'text-blue-600 border-b-2 border-blue-600'
                                            : 'text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        <Plane className="w-5 h-5" />
                                        Flights
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('hotels')}
                                        className={`flex items-center gap-2 px-6 py-3 font-medium transition-all ${activeTab === 'hotels'
                                            ? 'text-blue-600 border-b-2 border-blue-600'
                                            : 'text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        <Hotel className="w-5 h-5" />
                                        Hotels
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('tours')}
                                        className={`flex items-center gap-2 px-6 py-3 font-medium transition-all ${activeTab === 'tours'
                                            ? 'text-blue-600 border-b-2 border-blue-600'
                                            : 'text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        <Package className="w-5 h-5" />
                                        Tours & Packages
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('visa')}
                                        className={`flex items-center gap-2 px-6 py-3 font-medium transition-all ${activeTab === 'visa'
                                            ? 'text-blue-600 border-b-2 border-blue-600'
                                            : 'text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        <FileText className="w-5 h-5" />
                                        Visa Services
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('insurance')}
                                        className={`flex items-center gap-2 px-6 py-3 font-medium transition-all ${activeTab === 'insurance'
                                            ? 'text-blue-600 border-b-2 border-blue-600'
                                            : 'text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        <Shield className="w-5 h-5" />
                                        Travel Insurance
                                    </button>
                                </div>

                                <div className="space-y-6">
                                    {activeTab === 'flights' ? (
                                        <>
                                            <div className="flex gap-4">
                                                <button
                                                    onClick={() => setTripType('return')}
                                                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${tripType === 'return'
                                                        ? 'bg-blue-600 text-white'
                                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                        }`}
                                                >
                                                    Return
                                                </button>
                                                <button
                                                    onClick={() => setTripType('one-way')}
                                                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${tripType === 'one-way'
                                                        ? 'bg-blue-600 text-white'
                                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                        }`}
                                                >
                                                    One Way
                                                </button>
                                                <button
                                                    onClick={() => setTripType('multi-city')}
                                                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${tripType === 'multi-city'
                                                        ? 'bg-blue-600 text-white'
                                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                        }`}
                                                >
                                                    Multi City
                                                </button>
                                            </div>

                                            {tripType === 'multi-city' ? (
                                                <div className="space-y-4">
                                                    {multiCitySegments.map((segment, index) => (
                                                        <div key={index} className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                                                            <div>
                                                                <label className="block text-sm font-medium text-gray-700 mb-2">From</label>
                                                                <LocationAutocomplete
                                                                    value={segment.from}
                                                                    onChange={(value) => {
                                                                        const newSegments = [...multiCitySegments];
                                                                        newSegments[index].from = value;
                                                                        setMultiCitySegments(newSegments);
                                                                    }}
                                                                    placeholder="Mumbai (Bombay), India"
                                                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                                                />
                                                            </div>

                                                            <div>
                                                                <label className="block text-sm font-medium text-gray-700 mb-2">To</label>
                                                                <LocationAutocomplete
                                                                    value={segment.to}
                                                                    onChange={(value) => {
                                                                        const newSegments = [...multiCitySegments];
                                                                        newSegments[index].to = value;
                                                                        setMultiCitySegments(newSegments);
                                                                    }}
                                                                    placeholder="Visakhapatnam, India"
                                                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                                                />
                                                            </div>

                                                            <div>
                                                                <label className="block text-sm font-medium text-gray-700 mb-2">Departure</label>
                                                                <div className="relative">
                                                                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                                                                    <input
                                                                        type="date"
                                                                        value={segment.date}
                                                                        onChange={(e) => {
                                                                            const newSegments = [...multiCitySegments];
                                                                            newSegments[index].date = e.target.value;
                                                                            setMultiCitySegments(newSegments);
                                                                        }}
                                                                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}

                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">Via</label>
                                                            <div className="relative">
                                                                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                                                <input
                                                                    type="text"
                                                                    placeholder="Bengaluru/Bangalore"
                                                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                                                />
                                                            </div>
                                                        </div>

                                                        <div ref={travelerRef}>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                Travellers / Class / Fare
                                                            </label>
                                                            <button
                                                                onClick={() => setShowTravelerDropdown(!showTravelerDropdown)}
                                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-left flex items-center justify-between bg-white"
                                                            >
                                                                <div className="flex items-center gap-2">
                                                                    <Users className="text-gray-400 w-5 h-5" />
                                                                    <span className="text-gray-900">{travelers}</span>
                                                                </div>
                                                            </button>
                                                            {showTravelerDropdown && (
                                                                <div className="absolute z-50 mt-2 w-96 bg-white border border-gray-200 rounded-lg shadow-xl p-6">
                                                                    <div className="space-y-4">
                                                                        <div className="flex items-center justify-between">
                                                                            <div>
                                                                                <div className="font-medium text-gray-900">Adults</div>
                                                                                <div className="text-sm text-gray-500">12+ years</div>
                                                                            </div>
                                                                            <div className="flex items-center gap-3">
                                                                                <button
                                                                                    onClick={() => setAdults(Math.max(1, adults - 1))}
                                                                                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                                                                                >
                                                                                    <Minus className="w-4 h-4" />
                                                                                </button>
                                                                                <span className="w-8 text-center font-medium">{adults}</span>
                                                                                <button
                                                                                    onClick={() => setAdults(adults + 1)}
                                                                                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                                                                                >
                                                                                    <Plus className="w-4 h-4" />
                                                                                </button>
                                                                            </div>
                                                                        </div>

                                                                        <div className="flex items-center justify-between">
                                                                            <div>
                                                                                <div className="font-medium text-gray-900">Children</div>
                                                                                <div className="text-sm text-gray-500">2-12 years</div>
                                                                            </div>
                                                                            <div className="flex items-center gap-3">
                                                                                <button
                                                                                    onClick={() => setChildren(Math.max(0, children - 1))}
                                                                                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                                                                                >
                                                                                    <Minus className="w-4 h-4" />
                                                                                </button>
                                                                                <span className="w-8 text-center font-medium">{children}</span>
                                                                                <button
                                                                                    onClick={() => setChildren(children + 1)}
                                                                                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                                                                                >
                                                                                    <Plus className="w-4 h-4" />
                                                                                </button>
                                                                            </div>
                                                                        </div>

                                                                        <div className="flex items-center justify-between">
                                                                            <div>
                                                                                <div className="font-medium text-gray-900">Infants</div>
                                                                                <div className="text-sm text-gray-500">Under 2 years</div>
                                                                            </div>
                                                                            <div className="flex items-center gap-3">
                                                                                <button
                                                                                    onClick={() => setInfants(Math.max(0, infants - 1))}
                                                                                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                                                                                >
                                                                                    <Minus className="w-4 h-4" />
                                                                                </button>
                                                                                <span className="w-8 text-center font-medium">{infants}</span>
                                                                                <button
                                                                                    onClick={() => setInfants(infants + 1)}
                                                                                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                                                                                >
                                                                                    <Plus className="w-4 h-4" />
                                                                                </button>
                                                                            </div>
                                                                        </div>

                                                                        <div className="pt-4 border-t border-gray-200">
                                                                            <div className="font-medium text-gray-900 mb-3">Class</div>
                                                                            <div className="space-y-2">
                                                                                {['Economy', 'Premium Economy', 'Business', 'First Class'].map((cls) => (
                                                                                    <label key={cls} className="flex items-center gap-2 cursor-pointer">
                                                                                        <input
                                                                                            type="radio"
                                                                                            name="class"
                                                                                            checked={travelClass === cls}
                                                                                            onChange={() => setTravelClass(cls)}
                                                                                            className="w-4 h-4 text-blue-600"
                                                                                        />
                                                                                        <span className="text-gray-700">{cls}</span>
                                                                                    </label>
                                                                                ))}
                                                                            </div>
                                                                        </div>

                                                                        <button
                                                                            onClick={() => setShowTravelerDropdown(false)}
                                                                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium"
                                                                        >
                                                                            Done
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className={`grid gap-4 ${tripType === 'return' ? 'grid-cols-5' : 'grid-cols-4'}`}>
                                                    <div className="relative" ref={fromInputRef}>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">From</label>
                                                        <div className="relative">
                                                            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                                            <input
                                                                type="text"
                                                                value={fromLocation}
                                                                onChange={(e) => handleFromLocationChange(e.target.value)}
                                                                onFocus={() => {
                                                                    setShowFromDropdown(true);
                                                                    setFilteredFromLocations(locations);
                                                                }}
                                                                placeholder="Enter city or airport"
                                                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                                            />
                                                        </div>
                                                        {showFromDropdown && (
                                                            <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-xl max-h-64 overflow-y-auto">
                                                                {filteredFromLocations.map((location, index) => (
                                                                    <button
                                                                        key={index}
                                                                        onClick={() => selectFromLocation(location)}
                                                                        className="w-full px-4 py-3 text-left hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors"
                                                                    >
                                                                        <div className="flex items-center gap-3">
                                                                            <MapPin className="w-4 h-4 text-gray-400" />
                                                                            <div>
                                                                                <p className="font-medium text-gray-900">
                                                                                    {location.city} ({location.code})
                                                                                </p>
                                                                                <p className="text-sm text-gray-500">{location.country}</p>
                                                                            </div>
                                                                        </div>
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="relative" ref={toInputRef}>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">To</label>
                                                        <div className="relative">
                                                            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                                            <input
                                                                type="text"
                                                                value={toLocation}
                                                                onChange={(e) => handleToLocationChange(e.target.value)}
                                                                onFocus={() => {
                                                                    setShowToDropdown(true);
                                                                    setFilteredToLocations(locations);
                                                                }}
                                                                placeholder="Enter city or airport"
                                                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                                            />
                                                        </div>
                                                        {showToDropdown && (
                                                            <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-xl max-h-64 overflow-y-auto">
                                                                {filteredToLocations.map((location, index) => (
                                                                    <button
                                                                        key={index}
                                                                        onClick={() => selectToLocation(location)}
                                                                        className="w-full px-4 py-3 text-left hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors"
                                                                    >
                                                                        <div className="flex items-center gap-3">
                                                                            <MapPin className="w-4 h-4 text-gray-400" />
                                                                            <div>
                                                                                <p className="font-medium text-gray-900">
                                                                                    {location.city} ({location.code})
                                                                                </p>
                                                                                <p className="text-sm text-gray-500">{location.country}</p>
                                                                            </div>
                                                                        </div>
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            Departure
                                                        </label>
                                                        <div className="relative">
                                                            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                                                            <input
                                                                type="date"
                                                                min={new Date().toISOString().split('T')[0]}
                                                                value={departureDate}
                                                                onChange={(e) => handleStartDateChange(e.target.value, returnDate, setDepartureDate, setReturnDate)}
                                                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                                            />
                                                        </div>
                                                    </div>

                                                    {tripType === 'return' && (
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                Return
                                                            </label>
                                                            <div className="relative">
                                                                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                                                                <input
                                                                    type="date"
                                                                    min={departureDate || new Date().toISOString().split('T')[0]}
                                                                    value={returnDate}
                                                                    onChange={(e) => setReturnDate(e.target.value)}
                                                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                                                />
                                                            </div>
                                                        </div>
                                                    )}

                                                    <div className="relative" ref={travelerRef}>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            Travelers
                                                        </label>
                                                        <div className="relative">
                                                            <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                                                            <input
                                                                type="text"
                                                                value={travelers}
                                                                readOnly
                                                                onClick={() => setShowTravelerDropdown(!showTravelerDropdown)}
                                                                placeholder="Select travelers"
                                                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none cursor-pointer"
                                                            />
                                                        </div>
                                                        {showTravelerDropdown && (
                                                            <div className="absolute z-50 w-80 mt-2 bg-white border border-gray-200 rounded-lg shadow-xl p-4">
                                                                <div className="space-y-4">
                                                                    <div className="flex items-center justify-between">
                                                                        <div>
                                                                            <p className="font-medium text-gray-900">Adults</p>
                                                                            <p className="text-xs text-gray-500">12+ years</p>
                                                                        </div>
                                                                        <div className="flex items-center gap-3">
                                                                            <button
                                                                                onClick={() => setAdults(Math.max(1, adults - 1))}
                                                                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                                                                            >
                                                                                <Minus className="w-4 h-4 text-gray-600" />
                                                                            </button>
                                                                            <span className="w-8 text-center font-medium">{adults}</span>
                                                                            <button
                                                                                onClick={() => setAdults(adults + 1)}
                                                                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                                                                            >
                                                                                <Plus className="w-4 h-4 text-gray-600" />
                                                                            </button>
                                                                        </div>
                                                                    </div>

                                                                    <div className="flex items-center justify-between">
                                                                        <div>
                                                                            <p className="font-medium text-gray-900">Children</p>
                                                                            <p className="text-xs text-gray-500">2-12 years</p>
                                                                        </div>
                                                                        <div className="flex items-center gap-3">
                                                                            <button
                                                                                onClick={() => setChildren(Math.max(0, children - 1))}
                                                                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                                                                            >
                                                                                <Minus className="w-4 h-4 text-gray-600" />
                                                                            </button>
                                                                            <span className="w-8 text-center font-medium">{children}</span>
                                                                            <button
                                                                                onClick={() => setChildren(children + 1)}
                                                                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                                                                            >
                                                                                <Plus className="w-4 h-4 text-gray-600" />
                                                                            </button>
                                                                        </div>
                                                                    </div>

                                                                    <div className="flex items-center justify-between">
                                                                        <div>
                                                                            <p className="font-medium text-gray-900">Infants</p>
                                                                            <p className="text-xs text-gray-500">Below 2 years</p>
                                                                        </div>
                                                                        <div className="flex items-center gap-3">
                                                                            <button
                                                                                onClick={() => setInfants(Math.max(0, infants - 1))}
                                                                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                                                                            >
                                                                                <Minus className="w-4 h-4 text-gray-600" />
                                                                            </button>
                                                                            <span className="w-8 text-center font-medium">{infants}</span>
                                                                            <button
                                                                                onClick={() => setInfants(infants + 1)}
                                                                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                                                                            >
                                                                                <Plus className="w-4 h-4 text-gray-600" />
                                                                            </button>
                                                                        </div>
                                                                    </div>

                                                                    <div className="pt-4 border-t border-gray-200">
                                                                        <p className="font-medium text-gray-900 mb-2">Travel Class</p>
                                                                        <div className="grid grid-cols-2 gap-2">
                                                                            <button
                                                                                onClick={() => setTravelClass('Economy')}
                                                                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${travelClass === 'Economy'
                                                                                    ? 'bg-blue-600 text-white'
                                                                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                                                    }`}
                                                                            >
                                                                                Economy
                                                                            </button>
                                                                            <button
                                                                                onClick={() => setTravelClass('Business')}
                                                                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${travelClass === 'Business'
                                                                                    ? 'bg-blue-600 text-white'
                                                                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                                                    }`}
                                                                            >
                                                                                Business
                                                                            </button>
                                                                            <button
                                                                                onClick={() => setTravelClass('First Class')}
                                                                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${travelClass === 'First Class'
                                                                                    ? 'bg-blue-600 text-white'
                                                                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                                                    }`}
                                                                            >
                                                                                First Class
                                                                            </button>
                                                                            <button
                                                                                onClick={() => setTravelClass('Premium Economy')}
                                                                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${travelClass === 'Premium Economy'
                                                                                    ? 'bg-blue-600 text-white'
                                                                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                                                    }`}
                                                                            >
                                                                                Premium Economy
                                                                            </button>
                                                                        </div>
                                                                    </div>

                                                                    <button
                                                                        onClick={() => setShowTravelerDropdown(false)}
                                                                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium"
                                                                    >
                                                                        Done
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    ) : activeTab === 'hotels' ? (
                                        <HotelsContent
                                            location={hotelLocation}
                                            destinationCode={hotelDestinationCode}
                                            checkIn={checkInDate}
                                            checkOut={checkOutDate}
                                            onLocationChange={(loc, code) => {
                                                setHotelLocation(loc);
                                                setHotelDestinationCode(code || '');
                                            }}
                                            onCheckInChange={setCheckInDate}
                                            onCheckOutChange={setCheckOutDate}
                                            rooms={hotelRooms}
                                            onRoomsChange={setHotelRooms}
                                            onSearch={() => {
                                                setIsSearchingHotels(true);
                                                setHotelSearchError(null);
                                            }}
                                            isSearching={isSearchingHotels}
                                        />
                                    ) : activeTab === 'tours' ? (
                                        <ToursPackagesContent
                                            destination={tourDestination}
                                            departureDate={tourDeparture}
                                            returnDate={tourReturn}
                                            onDestinationChange={setTourDestination}
                                            onDepartureChange={setTourDeparture}
                                            onReturnChange={setTourReturn}
                                            onSearch={() => {
                                                console.log('Searching tours...');
                                            }}
                                        />
                                    ) : activeTab === 'visa' ? (
                                        <VisaContent
                                            tripType={visaTripType}
                                            destination={visaDestination}
                                            checkIn={visaCheckIn}
                                            checkOut={visaCheckOut}
                                            roomsGuests={visaRoomsGuests}
                                            onTripTypeChange={setVisaTripType}
                                            onDestinationChange={setVisaDestination}
                                            onCheckInChange={setVisaCheckIn}
                                            onCheckOutChange={setVisaCheckOut}
                                            onRoomsGuestsChange={setVisaRoomsGuests}
                                            onSearch={() => {
                                                console.log('Searching visa...');
                                            }}
                                        />
                                    ) : (
                                        <div className="text-center py-12 text-gray-500">
                                            Coming Soon
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Features Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 rounded-2xl p-8 backdrop-blur-sm bg-white/10">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-white mb-2">1M+</div>
                                <div className="text-white/80">Happy Travelers</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-white mb-2">200+</div>
                                <div className="text-white/80">Countries</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-white mb-2">24/7</div>
                                <div className="text-white/80">Support</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-white mb-2">100%</div>
                                <div className="text-white/80">Secure Booking</div>
                            </div>
                        </div>
                    </div>

                    <PackagesFooter />
                </div>
            </div>
        </div>
    );
}
