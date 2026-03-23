import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Search, Users, DollarSign } from 'lucide-react';
import LocationAutocomplete from '../../../../features/search/components/LocationAutocomplete';
import { DateInput } from '../DateInput';
import { useAuth } from '../../../../features/authentication/hooks/useAuth';

interface TourSearchParams {
  destination: string;
  departureDate: string;
  returnDate: string;
  travelers: number;
  budget?: string;
  tourType?: string;
}

export default function TourSearchForm() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [searchParams, setSearchParams] = useState<TourSearchParams>({
    destination: '',
    departureDate: '',
    returnDate: '',
    travelers: 2,
    budget: '',
    tourType: '',
  });
  
  const [travelersCount, setTravelersCount] = useState(2);
  const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const tourTypes = [
    'Adventure', 'Cultural', 'Beach', 'Wildlife', 
    'Heritage', 'Spiritual', 'Luxury', 'Budget'
  ];

  const budgets = ['Budget', 'Moderate', 'Premium', 'Luxury'];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!searchParams.destination) {
      newErrors.destination = 'Please select a destination';
    }
    if (!searchParams.departureDate) {
      newErrors.departureDate = 'Please select departure date';
    }
    if (!searchParams.returnDate) {
      newErrors.returnDate = 'Please select return date';
    }
    if (searchParams.departureDate && searchParams.returnDate) {
      if (new Date(searchParams.returnDate) < new Date(searchParams.departureDate)) {
        newErrors.returnDate = 'Return date cannot be before departure date';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSearch = () => {
    if (!validateForm()) return;

    const searchData = {
      ...searchParams,
      travelers: travelersCount,
      timestamp: new Date().toISOString(),
    };

    if (!user) {
      sessionStorage.setItem('pendingTourSearch', JSON.stringify({
        type: 'tours',
        params: searchData
      }));
      navigate('/login');
      return;
    }

    // Store search params for results page
    sessionStorage.setItem('tourSearchParams', JSON.stringify(searchData));
    
    // Navigate to tours search results
    navigate('/tours/search', { 
      state: { searchParams: searchData }
    });
  };

  const handleDateChange = (field: 'departureDate' | 'returnDate', value: string) => {
    setSearchParams(prev => ({ ...prev, [field]: value }));
    
    // Clear errors for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    
    // Auto-adjust return date if it becomes before departure
    if (field === 'departureDate' && searchParams.returnDate) {
      if (new Date(value) > new Date(searchParams.returnDate)) {
        setSearchParams(prev => ({ ...prev, returnDate: value }));
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Tour Type Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tour Type
        </label>
        <div className="flex flex-wrap gap-2">
          {tourTypes.map(type => (
            <button
              key={type}
              onClick={() => setSearchParams(prev => ({ ...prev, tourType: type }))}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                searchParams.tourType === type
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Destination */}
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Destination
          </label>
          <LocationAutocomplete
            value={searchParams.destination}
            onChange={(value) => {
              setSearchParams(prev => ({ ...prev, destination: value }));
              if (errors.destination) {
                setErrors(prev => ({ ...prev, destination: '' }));
              }
            }}
            placeholder="Where do you want to go? (e.g., Bali, Paris, Maldives)"
            className={`w-full pl-4 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
              errors.destination ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.destination && (
            <p className="mt-1 text-sm text-red-600">{errors.destination}</p>
          )}
        </div>

        {/* Departure Date */}
        <DateInput
          label="Departure Date"
          value={searchParams.departureDate}
          onChange={(value) => handleDateChange('departureDate', value)}
          minDate={new Date().toISOString().split('T')[0]}
          error={errors.departureDate}
        />

        {/* Return Date */}
        <DateInput
          label="Return Date"
          value={searchParams.returnDate}
          onChange={(value) => handleDateChange('returnDate', value)}
          minDate={searchParams.departureDate || new Date().toISOString().split('T')[0]}
          error={errors.returnDate}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Travelers */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Number of Travelers
          </label>
          <button
            onClick={() => setShowTravelerDropdown(!showTravelerDropdown)}
            className="w-full flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-lg bg-white text-left"
          >
            <Users className="text-gray-400 w-5 h-5" />
            <span>{travelersCount} Traveler{travelersCount > 1 ? 's' : ''}</span>
          </button>
          
          {showTravelerDropdown && (
            <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-700">Adults</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setTravelersCount(Math.max(1, travelersCount - 1))}
                      className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200"
                    >
                      -
                    </button>
                    <span className="w-8 text-center">{travelersCount}</span>
                    <button
                      onClick={() => setTravelersCount(Math.min(20, travelersCount + 1))}
                      className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200"
                    >
                      +
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => setShowTravelerDropdown(false)}
                  className="w-full mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Budget Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Budget Range
          </label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={searchParams.budget}
              onChange={(e) => setSearchParams(prev => ({ ...prev, budget: e.target.value }))}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white"
            >
              <option value="">Select budget</option>
              {budgets.map(budget => (
                <option key={budget} value={budget.toLowerCase()}>{budget}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Featured Tours Preview (Optional) */}
      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
        <h4 className="text-sm font-semibold text-blue-900 mb-2">✨ Popular Tours</h4>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {['Bali Adventure', 'Paris Romance', 'Thailand Beach'].map(tour => (
            <button
              key={tour}
              onClick={() => setSearchParams(prev => ({ ...prev, destination: tour }))}
              className="px-3 py-1 bg-white rounded-full text-sm text-blue-700 hover:bg-blue-100 whitespace-nowrap"
            >
              {tour}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSearch}
          className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Search className="w-5 h-5" />
          Search Tours
        </button>
      </div>
    </div>
  );
}