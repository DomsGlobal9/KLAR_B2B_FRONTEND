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
import LocationAutocomplete from '../../features/search/components/LocationAutocomplete';
import RoomGuestSelector from '../../features/hotels/components/RoomGuestSelector';
import DestinationAutocomplete from '../../features/hotels/components/DestinationAutocomplete';
import { searchHotels } from '../../features/hotels/services/hotelSearchService';
import type { RoomOccupancy } from '../../features/hotels/types/hotelTypes';
import { useAuth } from '../../features/authentication/hooks/useAuth';

interface DashboardSearchCardProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onFlightSearch?: ((params: {
    tripType: string;
    from?: string;
    to?: string;
    departureDate?: string;
    returnDate?: string;
    travelers: string;
    class: string;
    fareType: string;
    travelerDetails?: any;
    segments?: any[];
  }) => void) | undefined;
}



export default function DashboardSearchCard({
  activeTab,
  onTabChange,
  onFlightSearch,
}: DashboardSearchCardProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tripType, setTripType] = useState('return');
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [travelers, setTravelers] = useState('1 Traveler');
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});

  const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);

  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [travelClass, setTravelClass] = useState('Economy');
  const MAX_TRAVELERS = 9;
  const MIN_ADULTS = 1;

  const handleAddAdult = () => {
    if (adults + children + infants < 9) setAdults(adults + 1);
  };

  const handleRemoveAdult = () => {
    if (adults > 1) {
      const newAdults = adults - 1;
      setAdults(newAdults);
      if (children > newAdults) setChildren(newAdults);
      if (infants > newAdults) setInfants(newAdults);
    }
  };

  const handleAddChild = () => {
    if (adults + children + infants < 9 && children < adults) setChildren(children + 1);
  };

  const handleRemoveChild = () => {
    setChildren(Math.max(0, children - 1));
  };

  const handleAddInfant = () => {
    if (adults + children + infants < 9 && infants < adults) setInfants(infants + 1);
  };

  const handleRemoveInfant = () => {
    setInfants(Math.max(0, infants - 1));
  };

  const travelerRef = useRef<HTMLDivElement>(null);

  const [multiCitySegments, setMultiCitySegments] = useState([
    { from: '', to: '', date: '' },
    { from: '', to: '', date: '' },
  ]);

  const [bookForGroup, setBookForGroup] = useState(false);
  const [hotelLocation, setHotelLocation] = useState('');
  const [hotelDestinationCode, setHotelDestinationCode] = useState('');
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [hotelRooms, setHotelRooms] = useState<RoomOccupancy[]>([{ Adults: 1, Children: 0 }]);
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
      if (travelerRef.current && !travelerRef.current.contains(event.target as Node)) {
        setShowTravelerDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setFromLocation('');
    setToLocation('');
    setDepartureDate('');
    setReturnDate('');
    setValidationErrors({});

    if (tripType === 'multi-city') {
      setMultiCitySegments([
        { from: '', to: '', date: '' },
        { from: '', to: '', date: '' },
      ]);
    }
  }, [tripType]);

  useEffect(() => {
    const total = adults + children + infants;
    setTravelers(`${total} Traveler${total > 1 ? 's' : ''}, ${travelClass}`);
  }, [adults, children, infants, travelClass]);

  const handleStartDateChange = (
    newStartDate: string,
    currentEndDate: string,
    setStartDate: (d: string) => void,
    setEndDate: (d: string) => void,
  ) => {
    setStartDate(newStartDate);
    if (currentEndDate && new Date(newStartDate) > new Date(currentEndDate)) {
      setEndDate(newStartDate);
    }
  };


  const validateFlightSearch = () => {
    const errors: { [key: string]: string } = {};

    // Validate traveler counts first
    if (adults + children + infants > MAX_TRAVELERS) {
      errors.travelers = `Total travelers cannot exceed ${MAX_TRAVELERS}`;
    }
    if (children > adults) {
      errors.children = 'Number of children cannot exceed number of adults';
    }
    if (infants > adults) {
      errors.infants = 'Number of infants cannot exceed number of adults';
    }

    if (tripType === 'multi-city') {
      multiCitySegments.forEach((segment, index) => {
        if (!segment.from?.trim()) {
          errors[`multi_from_${index}`] = 'Departure city is required';
        }
        if (!segment.to?.trim()) {
          errors[`multi_to_${index}`] = 'Arrival city is required';
        }
        if (!segment.date) {
          errors[`multi_date_${index}`] = 'Departure date is required';
        }

        // Validate date sequence
        if (index > 0 && segment.date) {
          const prevSegment = multiCitySegments[index - 1];
          if (prevSegment?.date && new Date(segment.date) < new Date(prevSegment.date)) {
            errors[`multi_date_${index}`] = 'Departure date cannot be before previous segment';
          }
        }
      });
    } else {
      if (!fromLocation?.trim()) {
        errors.from = 'Departure city is required';
      }
      if (!toLocation?.trim()) {
        errors.to = 'Arrival city is required';
      }
      if (!departureDate) {
        errors.departure = 'Departure date is required';
      }
      if (tripType === 'return' && !returnDate) {
        errors.return = 'Return date is required';
      }
      if (tripType === 'return' && departureDate && returnDate) {
        if (new Date(returnDate) < new Date(departureDate)) {
          errors.return = 'Return date cannot be before departure date';
        }
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateTravelerCounts = () => {
    const totalTravelers = adults + children + infants;

    if (totalTravelers > MAX_TRAVELERS) {
      return {
        isValid: false,
        error: `Total travelers cannot exceed ${MAX_TRAVELERS}`
      };
    }

    if (children > adults) {
      return {
        isValid: false,
        error: 'Number of children cannot exceed number of adults'
      };
    }

    if (infants > adults) {
      return {
        isValid: false,
        error: 'Number of infants cannot exceed number of adults'
      };
    }

    return { isValid: true, error: null };
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-8 mb-12">
        {/* Tab Section Button */}
        <div className="flex gap-4 mb-6 border-b border-gray-200">
          {/* Flight Segment button */}
          <button
            onClick={() => onTabChange('flights')}
            className={`flex items-center gap-2 px-6 py-3 font-medium transition-all ${activeTab === 'flights'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            <Plane className="w-5 h-5" />
            Flights
          </button>

          {/* Hotels Segment Button */}
          <button
            onClick={() => onTabChange('hotels')}
            className={`flex items-center gap-2 px-6 py-3 font-medium transition-all ${activeTab === 'hotels'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            <Hotel className="w-5 h-5" />
            Hotels
          </button>

          {/* Tour & Package Button */}
          <button
            onClick={() => onTabChange('tours')}
            className={`flex items-center gap-2 px-6 py-3 font-medium transition-all ${activeTab === 'tours'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            <Package className="w-5 h-5" />
            Tours & Packages
          </button>

          {/* Visa Process Button */}
          <button
            onClick={() => onTabChange('visa')}
            className={`flex items-center gap-2 px-6 py-3 font-medium transition-all ${activeTab === 'visa'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            <FileText className="w-5 h-5" />
            Visa Services
          </button>

          {/* Travel Insurance Button */}
          <button
            onClick={() => onTabChange('insurance')}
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
                    <div
                      key={index}
                      className={`${index === 0 ? 'border border-gray-200' : 'border border-gray-200'} bg-white rounded-2xl p-6`}
                    >
                      <div className="grid grid-cols-4 gap-6 items-end">
                        {/* From */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                            From
                          </label>
                          <div className="relative flex items-center">
                            <Plane className="text-gray-400 w-4 h-4 mr-2" />
                            <LocationAutocomplete
                              value={segment.from}
                              onChange={(value) => {
                                const newSegments = [...multiCitySegments];
                                if (newSegments[index]) {
                                  newSegments[index].from = value;
                                }
                                setMultiCitySegments(newSegments);
                                if (validationErrors[`multi_from_${index}`]) {
                                  setValidationErrors((prev) => ({
                                    ...prev,
                                    [`multi_from_${index}`]: '',
                                  }));
                                }
                              }}
                              placeholder="Mumbai"
                              className={`w-full text-base font-normal bg-transparent border-0 outline-none focus:outline-none ${validationErrors[`multi_from_${index}`]
                                ? 'text-red-600'
                                : 'text-gray-900'
                                }`}
                            />
                          </div>
                          {validationErrors[`multi_from_${index}`] && (
                            <p className="mt-1 text-xs text-red-600">
                              {validationErrors[`multi_from_${index}`]}
                            </p>
                          )}
                        </div>

                        {/* To */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                            To
                          </label>
                          <div className="relative flex items-center">
                            <MapPin className="text-gray-400 w-4 h-4 mr-2" />
                            <LocationAutocomplete
                              value={segment.to}
                              onChange={(value) => {
                                const newSegments = [...multiCitySegments];
                                if (newSegments[index]) {
                                  newSegments[index].to = value;
                                }
                                setMultiCitySegments(newSegments);
                              }}
                              placeholder="Delhi"
                              className="w-full text-base font-normal text-gray-900 bg-transparent border-0 outline-none focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Departure Date with validation */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                            Departure
                          </label>
                          <div className="relative flex items-center">
                            <Calendar className="text-gray-400 w-4 h-4 mr-2" />
                            <input
                              type="date"
                              min={
                                index === 0
                                  ? new Date().toISOString().split('T')[0]
                                  : multiCitySegments[index - 1]?.date || new Date().toISOString().split('T')[0]
                              }
                              value={segment.date}
                              onChange={(e) => {
                                const newSegments = [...multiCitySegments];
                                const newDate = e.target.value;

                                if (newSegments[index]) {
                                  newSegments[index].date = newDate;

                                  // Cascade date updates to subsequent flights
                                  for (let i = index + 1; i < newSegments.length; i++) {
                                    const nextSegment = newSegments[i];
                                    if (nextSegment && nextSegment.date && nextSegment.date < newDate) {
                                      nextSegment.date = newDate;
                                    }
                                  }
                                }
                                setMultiCitySegments(newSegments);
                              }}
                              className="w-full text-base font-normal text-gray-900 bg-transparent border-0 outline-none focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Travelers and Class - Only on first segment */}
                        {index === 0 ? (
                          <div className="flex items-end gap-3">
                            <div className="flex-1" ref={travelerRef}>
                              <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                                Travellers, Class
                              </label>
                              <button
                                onClick={() => setShowTravelerDropdown(!showTravelerDropdown)}
                                className="w-full flex items-center text-base font-normal text-gray-900 bg-transparent border-0 outline-none text-left"
                              >
                                <Users className="text-gray-400 w-4 h-4 mr-2" />
                                <span>{travelers}</span>
                              </button>

                              {/* Traveler Dropdown with enhanced validation */}
                              {showTravelerDropdown && (
                                <div className="absolute z-50 mt-2 w-96 bg-white border border-gray-200 rounded-lg shadow-xl p-6">
                                  <div className="space-y-4">
                                    {/* Adults */}
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <div className="font-medium text-gray-900">Adults</div>
                                        <div className="text-sm text-gray-500">12+ years</div>
                                      </div>
                                      <div className="flex items-center gap-3">
                                        <button
                                          onClick={handleRemoveAdult}
                                          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${adults > MIN_ADULTS
                                            ? 'border-gray-300 hover:bg-gray-100 text-gray-700'
                                            : 'border-gray-200 text-gray-300 cursor-not-allowed'
                                            }`}
                                          disabled={adults <= MIN_ADULTS}
                                        >
                                          <Minus className="w-4 h-4" />
                                        </button>
                                        <span className="w-8 text-center font-medium">{adults}</span>
                                        <button
                                          onClick={handleAddAdult}
                                          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${adults + children + infants < MAX_TRAVELERS
                                            ? 'border-gray-300 hover:bg-gray-100 text-gray-700'
                                            : 'border-gray-200 text-gray-300 cursor-not-allowed'
                                            }`}
                                          disabled={adults + children + infants >= MAX_TRAVELERS}
                                        >
                                          <Plus className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </div>

                                    {/* Children */}
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <div className="font-medium text-gray-900">Children</div>
                                        <div className="text-sm text-gray-500">2-12 years</div>
                                      </div>
                                      <div className="flex items-center gap-3">
                                        <button
                                          onClick={handleRemoveChild}
                                          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${children > 0
                                            ? 'border-gray-300 hover:bg-gray-100 text-gray-700'
                                            : 'border-gray-200 text-gray-300 cursor-not-allowed'
                                            }`}
                                          disabled={children <= 0}
                                        >
                                          <Minus className="w-4 h-4" />
                                        </button>
                                        <span className="w-8 text-center font-medium">{children}</span>
                                        <button
                                          onClick={handleAddChild}
                                          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${adults + children + infants < MAX_TRAVELERS && children < adults
                                            ? 'border-gray-300 hover:bg-gray-100 text-gray-700'
                                            : 'border-gray-200 text-gray-300 cursor-not-allowed'
                                            }`}
                                          disabled={adults + children + infants >= MAX_TRAVELERS || children >= adults}
                                        >
                                          <Plus className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </div>

                                    {/* Infants */}
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <div className="font-medium text-gray-900">Infants</div>
                                        <div className="text-sm text-gray-500">Under 2 years</div>
                                      </div>
                                      <div className="flex items-center gap-3">
                                        <button
                                          onClick={handleRemoveInfant}
                                          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${infants > 0
                                            ? 'border-gray-300 hover:bg-gray-100 text-gray-700'
                                            : 'border-gray-200 text-gray-300 cursor-not-allowed'
                                            }`}
                                          disabled={infants <= 0}
                                        >
                                          <Minus className="w-4 h-4" />
                                        </button>
                                        <span className="w-8 text-center font-medium">{infants}</span>
                                        <button
                                          onClick={handleAddInfant}
                                          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${adults + children + infants < MAX_TRAVELERS && infants < adults
                                            ? 'border-gray-300 hover:bg-gray-100 text-gray-700'
                                            : 'border-gray-200 text-gray-300 cursor-not-allowed'
                                            }`}
                                          disabled={adults + children + infants >= MAX_TRAVELERS || infants >= adults}
                                        >
                                          <Plus className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </div>

                                    {/* Error message if any */}
                                    {adults + children + infants > MAX_TRAVELERS && (
                                      <p className="text-sm text-red-600">
                                        Maximum {MAX_TRAVELERS} travelers allowed
                                      </p>
                                    )}
                                    {(children > adults || infants > adults) && (
                                      <p className="text-sm text-red-600">
                                        Children and infants cannot exceed number of adults
                                      </p>
                                    )}

                                    {/* Travel Class */}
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
                                      onClick={() => {
                                        const validation = validateTravelerCounts();
                                        if (validation.isValid) {
                                          setShowTravelerDropdown(false);
                                        }
                                      }}
                                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium"
                                    >
                                      Done
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Search Button */}
                            <button
                              onClick={() => {
                                const validation = validateTravelerCounts();
                                if (!validation.isValid) {
                                  alert(validation.error);
                                  return;
                                }
                                // Proceed with search
                              }}
                              className="bg-black hover:bg-gray-800 text-white p-3 rounded-full transition-colors"
                            >
                              <Search className="w-5 h-5" />
                            </button>
                          </div>
                        ) : (
                          // Add Another City button for subsequent segments
                          <div className="flex justify-end">
                            <button
                              onClick={() => {
                                if (multiCitySegments.length < 6) { // Limit to 6 segments
                                  setMultiCitySegments([
                                    ...multiCitySegments,
                                    { from: '', to: '', date: '' },
                                  ]);
                                }
                              }}
                              disabled={multiCitySegments.length >= 6}
                              className={`flex items-center gap-2 px-5 py-2.5 border-2 rounded-full font-medium transition-colors ${multiCitySegments.length >= 6
                                ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                : 'border-gray-300 text-gray-700 hover:border-gray-400'
                                }`}
                            >
                              <Plus className="w-4 h-4" />
                              Add Another City
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className={`grid gap-4 ${tripType === 'return' ? 'grid-cols-5' : 'grid-cols-4'}`}
                >
                  {/* From Input Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">From</label>
                    <LocationAutocomplete
                      value={fromLocation}
                      onChange={(value) => {
                        setFromLocation(value);
                        if (validationErrors.from) {
                          setValidationErrors((prev) => ({ ...prev, from: '' }));
                        }
                      }}
                      placeholder="Enter city or airport"
                      className={`w-full pl-4 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${validationErrors.from ? 'border-red-500' : 'border-gray-300'
                        }`}
                    />
                    {validationErrors.from && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.from}</p>
                    )}
                  </div>

                  {/* To Input field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">To</label>
                    <LocationAutocomplete
                      value={toLocation}
                      onChange={(value) => {
                        setToLocation(value);
                        if (validationErrors.to) {
                          setValidationErrors((prev) => ({ ...prev, to: '' }));
                        }
                      }}
                      placeholder="Enter city or airport"
                      className={`w-full pl-4 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${validationErrors.to ? 'border-red-500' : 'border-gray-300'
                        }`}
                    />
                    {validationErrors.to && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.to}</p>
                    )}
                  </div>

                  {/* Departure Date input field */}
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
                        onChange={(e) => {
                          handleStartDateChange(
                            e.target.value,
                            returnDate,
                            setDepartureDate,
                            setReturnDate,
                          );
                          if (validationErrors.departure) {
                            setValidationErrors((prev) => ({ ...prev, departure: '' }));
                          }
                        }}
                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${validationErrors.departure ? 'border-red-500' : 'border-gray-300'
                          }`}
                      />
                    </div>
                    {validationErrors.departure && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.departure}</p>
                    )}
                  </div>

                  {tripType === 'return' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Return</label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                        <input
                          type="date"
                          min={departureDate || new Date().toISOString().split('T')[0]}
                          value={returnDate}
                          onChange={(e) => {
                            setReturnDate(e.target.value);
                            if (validationErrors.return) {
                              setValidationErrors((prev) => ({ ...prev, return: '' }));
                            }
                          }}
                          className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${validationErrors.return ? 'border-red-500' : 'border-gray-300'
                            }`}
                        />
                      </div>
                      {validationErrors.return && (
                        <p className="mt-1 text-sm text-red-600">{validationErrors.return}</p>
                      )}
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
                                onClick={handleRemoveAdult}
                                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${adults > 1 ? 'border-gray-300 hover:bg-gray-100 text-gray-600' : 'border-gray-200 text-gray-300 cursor-not-allowed'}`}
                                disabled={adults <= 1}
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="w-8 text-center font-medium">{adults}</span>
                              <button
                                onClick={handleAddAdult}
                                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${adults + children + infants < 9 ? 'border-gray-300 hover:bg-gray-100 text-gray-600' : 'border-gray-200 text-gray-300 cursor-not-allowed'}`}
                                disabled={adults + children + infants >= 9}
                              >
                                <Plus className="w-4 h-4" />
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
                                onClick={handleRemoveChild}
                                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${children > 0 ? 'border-gray-300 hover:bg-gray-100 text-gray-600' : 'border-gray-200 text-gray-300 cursor-not-allowed'}`}
                                disabled={children <= 0}
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="w-8 text-center font-medium">{children}</span>
                              <button
                                onClick={handleAddChild}
                                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${adults + children + infants < 9 && children < adults ? 'border-gray-300 hover:bg-gray-100 text-gray-600' : 'border-gray-200 text-gray-300 cursor-not-allowed'}`}
                                disabled={adults + children + infants >= 9 || children >= adults}
                              >
                                <Plus className="w-4 h-4" />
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
                                onClick={handleRemoveInfant}
                                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${infants > 0 ? 'border-gray-300 hover:bg-gray-100 text-gray-600' : 'border-gray-200 text-gray-300 cursor-not-allowed'}`}
                                disabled={infants <= 0}
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="w-8 text-center font-medium">{infants}</span>
                              <button
                                onClick={handleAddInfant}
                                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${adults + children + infants < 9 && infants < adults ? 'border-gray-300 hover:bg-gray-100 text-gray-600' : 'border-gray-200 text-gray-300 cursor-not-allowed'}`}
                                disabled={adults + children + infants >= 9 || infants >= adults}
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="pt-4 border-t border-gray-200">
                            <p className="font-medium text-gray-900 mb-2">Travel Class</p>
                            <div className="overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                              <div className="flex gap-2 min-w-min">
                                <button
                                  onClick={() => setTravelClass('Economy')}
                                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${travelClass === 'Economy'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                  Economy
                                </button>
                                <button
                                  onClick={() => setTravelClass('Business')}
                                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${travelClass === 'Business'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                  Business
                                </button>
                                <button
                                  onClick={() => setTravelClass('First Class')}
                                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${travelClass === 'First Class'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                  First Class
                                </button>
                                <button
                                  onClick={() => setTravelClass('Premium Economy')}
                                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${travelClass === 'Premium Economy'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                  Premium Economy
                                </button>
                              </div>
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

              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">Live prices • Best deals guaranteed</p>

                <button
                  onClick={() => {
                    if (!validateFlightSearch()) {
                      return;
                    }

                    const travelerDetails = {
                      adults,
                      children,
                      infants,
                      total: adults + children + infants
                    };

                    // Create search params object based on trip type
                    let searchParams: {
                      tripType: string;
                      travelers: string;
                      class: string;
                      fareType: string;
                      travelerDetails: any;
                      from?: string;
                      to?: string;
                      departureDate?: string;
                      returnDate?: string;
                      segments?: any[];
                    } = {
                      tripType: tripType,
                      travelers: travelers,
                      class: travelClass,
                      fareType: 'Regular',
                      travelerDetails: travelerDetails
                    };

                    if (tripType === 'multi-city') {
                      // For multi-city
                      searchParams.segments = multiCitySegments;
                      
                      sessionStorage.setItem(
                        'multiCitySearchParams',
                        JSON.stringify({
                          segments: multiCitySegments,
                          travelers: travelers,
                          class: travelClass,
                          travelerDetails: travelerDetails
                        }),
                      );
                    } else {
                      // For one-way and round trip
                      searchParams.from = fromLocation;
                      searchParams.to = toLocation;
                      searchParams.departureDate = departureDate;
                      searchParams.returnDate = returnDate;

                      // Store one-way/round trip params
                      sessionStorage.setItem(
                        'flightSearchParams',
                        JSON.stringify({
                          tripType: tripType,
                          from: fromLocation,
                          to: toLocation,
                          departureDate: departureDate,
                          returnDate: returnDate,
                          travelers: travelers,
                          class: travelClass,
                          fareType: 'Regular',
                          travelerDetails: travelerDetails
                        }),
                      );
                    }

                    if (!user) {
                      sessionStorage.setItem(
                        'pendingFlightSearch',
                        JSON.stringify({
                          type: 'flights',
                          params: searchParams
                        })
                      );
                      navigate('/login');
                      return;
                    }

                    onFlightSearch?.(searchParams);
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Search className="w-5 h-5" />
                  Search Flights
                </button>
              </div>
            </>
          ) : activeTab === 'hotels' ? (
            <>
              <div className="flex items-center gap-4 mb-4">
                <input
                  type="checkbox"
                  id="bookForGroup"
                  checked={bookForGroup}
                  onChange={(e) => setBookForGroup(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <label htmlFor="bookForGroup" className="text-sm font-medium text-gray-700">
                  Book for Group
                </label>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <DestinationAutocomplete
                    value={hotelLocation}
                    onChange={(location, code) => {
                      setHotelLocation(location);
                      setHotelDestinationCode(code);
                    }}
                    placeholder="Where are you going?"
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Check-in</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={checkInDate}
                      onChange={(e) =>
                        handleStartDateChange(
                          e.target.value,
                          checkOutDate,
                          setCheckInDate,
                          setCheckOutDate,
                        )
                      }
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Check-out</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                    <input
                      type="date"
                      min={checkInDate || new Date().toISOString().split('T')[0]}
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rooms & Guests
                  </label>
                  <RoomGuestSelector rooms={hotelRooms} onChange={setHotelRooms} />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={async () => {
                    // Validate inputs
                    if (!hotelDestinationCode) {
                      setHotelSearchError('Please select a destination');
                      return;
                    }
                    if (!checkInDate || !checkOutDate) {
                      setHotelSearchError('Please select check-in and check-out dates');
                      return;
                    }

                    // Clear previous errors
                    setHotelSearchError(null);
                    setIsSearchingHotels(true);

                    try {
                      // Call the API
                      const response = await searchHotels({
                        destinationCode: hotelDestinationCode,
                        checkin: checkInDate,
                        checkout: checkOutDate,
                        Rooms: hotelRooms.map((room) => ({
                          ...room,
                          paxes: room.Children > 0
                            ? Array.from({ length: room.Children }, (_, i) => ({
                              age: room.childrenAges?.[i] || 5,
                            }))
                            : [],
                        })),
                      });

                      // Store search params and results in session storage
                      sessionStorage.setItem(
                        'hotelSearchParams',
                        JSON.stringify({
                          location: hotelLocation,
                          destinationCode: hotelDestinationCode,
                          checkIn: checkInDate,
                          checkOut: checkOutDate,
                          rooms: hotelRooms,
                          bookForGroup: bookForGroup,
                        }),
                      );

                      sessionStorage.setItem('hotelSearchResults', JSON.stringify(response));

                      // Navigate to results page
                      navigate('/hotels/search');
                    } catch (error) {
                      console.error('Hotel search error:', error);
                      setHotelSearchError('Failed to search hotels. Please try again.');
                    } finally {
                      setIsSearchingHotels(false);
                    }
                  }}
                  disabled={isSearchingHotels}
                  className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSearchingHotels ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
                      Search Hotels
                    </>
                  )}
                </button>
              </div>

              {/* Error message */}
              {hotelSearchError && (
                <div className="mt-2 text-red-600 text-sm text-right">{hotelSearchError}</div>
              )}
            </>
          ) : activeTab === 'tours' ? (
            <>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Destination
                  </label>
                  <LocationAutocomplete
                    value={tourDestination}
                    onChange={setTourDestination}
                    placeholder="Where do you want to go?"
                    className="w-full pl-4 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Departure</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={tourDeparture}
                      onChange={(e) =>
                        handleStartDateChange(
                          e.target.value,
                          tourReturn,
                          setTourDeparture,
                          setTourReturn,
                        )
                      }
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Return</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                    <input
                      type="date"
                      min={tourDeparture || new Date().toISOString().split('T')[0]}
                      value={tourReturn}
                      onChange={(e) => setTourReturn(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center gap-2">
                  <Search className="w-5 h-5" />
                  Search Tours
                </button>
              </div>
            </>
          ) : activeTab === 'visa' ? (
            <>
              <div className="flex gap-4 mb-4">
                <button
                  onClick={() => setVisaTripType('return')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${visaTripType === 'return'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  Return
                </button>
                <button
                  onClick={() => setVisaTripType('one-way')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${visaTripType === 'one-way'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  One Way
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Destination
                  </label>
                  <LocationAutocomplete
                    value={visaDestination}
                    onChange={setVisaDestination}
                    placeholder="Select country"
                    className="w-full pl-4 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Check-in</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={visaCheckIn}
                      onChange={(e) =>
                        handleStartDateChange(
                          e.target.value,
                          visaCheckOut,
                          setVisaCheckIn,
                          setVisaCheckOut,
                        )
                      }
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Check-out</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                    <input
                      type="date"
                      min={visaCheckIn || new Date().toISOString().split('T')[0]}
                      value={visaCheckOut}
                      onChange={(e) => setVisaCheckOut(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rooms & Guests
                </label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={visaRoomsGuests}
                    onChange={(e) => setVisaRoomsGuests(e.target.value)}
                    placeholder="1 Room, 2 Guests"
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => navigate('/visa')}
                  className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <Search className="w-5 h-5" />
                  Search Visa
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-center py-12">
                <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Travel Insurance Coming Soon
                </h3>
                <p className="text-gray-600">
                  Protect your journey with comprehensive travel insurance coverage
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
