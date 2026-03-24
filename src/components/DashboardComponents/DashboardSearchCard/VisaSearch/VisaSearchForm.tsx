import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Search, Users, Globe, Clock, FileText, AlertCircle } from 'lucide-react';
import LocationAutocomplete from '../../../../features/search/components/LocationAutocomplete';
import { DateInput } from '../DateInput';
import { useAuth } from '../../../../features/authentication/hooks/useAuth';

interface VisaSearchParams {
  destination: string;
  tripType: 'return' | 'one-way';
  checkInDate: string;
  checkOutDate: string;
  travelers: number;
  visaType: string;
  nationality: string;
}

export default function VisaSearchForm() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [searchParams, setSearchParams] = useState<VisaSearchParams>({
    destination: '',
    tripType: 'return',
    checkInDate: '',
    checkOutDate: '',
    travelers: 1,
    visaType: 'tourist',
    nationality: '',
  });
  
  const [travelersCount, setTravelersCount] = useState(1);
  const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);
  const [showNationalityDropdown, setShowNationalityDropdown] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const visaTypes = [
    { id: 'tourist', label: 'Tourist Visa', description: 'For leisure travel and tourism' },
    { id: 'business', label: 'Business Visa', description: 'For business meetings and conferences' },
    { id: 'transit', label: 'Transit Visa', description: 'For layovers and stopovers' },
    { id: 'student', label: 'Student Visa', description: 'For educational purposes' },
    { id: 'work', label: 'Work Visa', description: 'For employment opportunities' },
  ];

  const popularDestinations = [
    'United States', 'United Kingdom', 'Canada', 'Australia', 
    'Schengen Area', 'UAE', 'Saudi Arabia', 'Thailand'
  ];

  const nationalities = [
    'India', 'United States', 'United Kingdom', 'Canada', 
    'Australia', 'Germany', 'France', 'Singapore'
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!searchParams.destination) {
      newErrors.destination = 'Please select a destination country';
    }
    if (!searchParams.nationality) {
      newErrors.nationality = 'Please select your nationality';
    }
    if (!searchParams.checkInDate) {
      newErrors.checkInDate = 'Please select check-in date';
    }
    if (!searchParams.checkOutDate) {
      newErrors.checkOutDate = 'Please select check-out date';
    }
    if (searchParams.checkInDate && searchParams.checkOutDate) {
      if (new Date(searchParams.checkOutDate) < new Date(searchParams.checkInDate)) {
        newErrors.checkOutDate = 'Check-out date cannot be before check-in date';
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
      sessionStorage.setItem('pendingVisaSearch', JSON.stringify({
        type: 'visa',
        params: searchData
      }));
      navigate('/login');
      return;
    }

    // Store search params
    sessionStorage.setItem('visaSearchParams', JSON.stringify(searchData));
    
    // Navigate to visa services page
    navigate('/visa', { 
      state: { searchParams: searchData }
    });
  };

  const getVisaRequirements = () => {
    if (!searchParams.destination) return null;
    
    // This would typically come from an API
    const requirements: Record<string, any> = {
      'United States': {
        processingTime: '7-10 business days',
        validity: '10 years',
        fees: '$160',
      },
      'United Kingdom': {
        processingTime: '15 business days',
        validity: '6 months',
        fees: '£115',
      },
    };
    
    return requirements[searchParams.destination];
  };

  const requirements = getVisaRequirements();

  return (
    <div className="space-y-6">
      {/* Trip Type Selection */}
      <div className="flex gap-4">
        <button
          onClick={() => setSearchParams(prev => ({ ...prev, tripType: 'return' }))}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            searchParams.tripType === 'return'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Return
        </button>
        <button
          onClick={() => setSearchParams(prev => ({ ...prev, tripType: 'one-way' }))}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            searchParams.tripType === 'one-way'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          One Way
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Destination */}
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Destination Country
          </label>
          <LocationAutocomplete
            value={searchParams.destination}
            onChange={(value) => {
              setSearchParams(prev => ({ ...prev, destination: value }));
              if (errors.destination) {
                setErrors(prev => ({ ...prev, destination: '' }));
              }
            }}
            placeholder="Select country (e.g., United States, United Kingdom)"
            className={`w-full pl-4 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
              errors.destination ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.destination && (
            <p className="mt-1 text-sm text-red-600">{errors.destination}</p>
          )}
        </div>

        {/* Popular Destinations */}
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Popular Destinations
          </label>
          <div className="flex flex-wrap gap-2">
            {popularDestinations.map(dest => (
              <button
                key={dest}
                onClick={() => setSearchParams(prev => ({ ...prev, destination: dest }))}
                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-full text-sm transition-colors"
              >
                {dest}
              </button>
            ))}
          </div>
        </div>

        {/* Nationality */}
        <div className="relative col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nationality
          </label>
          <button
            onClick={() => setShowNationalityDropdown(!showNationalityDropdown)}
            className="w-full flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-lg bg-white text-left"
          >
            <Globe className="text-gray-400 w-5 h-5" />
            <span>{searchParams.nationality || 'Select your nationality'}</span>
          </button>
          
          {showNationalityDropdown && (
            <div className="absolute top-full left-0 mt-2 w-full bg-white rounded-lg shadow-lg border border-gray-200 z-10 max-h-60 overflow-y-auto">
              {nationalities.map(nationality => (
                <button
                  key={nationality}
                  onClick={() => {
                    setSearchParams(prev => ({ ...prev, nationality }));
                    setShowNationalityDropdown(false);
                    if (errors.nationality) {
                      setErrors(prev => ({ ...prev, nationality: '' }));
                    }
                  }}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50"
                >
                  {nationality}
                </button>
              ))}
            </div>
          )}
          {errors.nationality && (
            <p className="mt-1 text-sm text-red-600">{errors.nationality}</p>
          )}
        </div>

        {/* Visa Type Selection */}
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Visa Type
          </label>
          <div className="grid grid-cols-2 gap-3">
            {visaTypes.map(visa => (
              <button
                key={visa.id}
                onClick={() => setSearchParams(prev => ({ ...prev, visaType: visa.id }))}
                className={`p-3 rounded-lg border-2 text-left transition-all ${
                  searchParams.visaType === visa.id
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="font-medium text-gray-900">{visa.label}</div>
                <div className="text-xs text-gray-500 mt-1">{visa.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Check-in Date */}
        <DateInput
          label="Check-in Date"
          value={searchParams.checkInDate}
          onChange={(value) => {
            setSearchParams(prev => ({ ...prev, checkInDate: value }));
            if (errors.checkInDate) {
              setErrors(prev => ({ ...prev, checkInDate: '' }));
            }
          }}
          minDate={new Date().toISOString().split('T')[0]}
          error={errors.checkInDate}
        />

        {/* Check-out Date */}
        <DateInput
          label="Check-out Date"
          value={searchParams.checkOutDate}
          onChange={(value) => {
            setSearchParams(prev => ({ ...prev, checkOutDate: value }));
            if (errors.checkOutDate) {
              setErrors(prev => ({ ...prev, checkOutDate: '' }));
            }
          }}
          minDate={searchParams.checkInDate || new Date().toISOString().split('T')[0]}
          error={errors.checkOutDate}
        />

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
                <div className="flex items-center justify-between">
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

        {/* Visa Requirements Info (if destination selected) */}
        {requirements && (
          <div className="col-span-2 mt-2 p-4 bg-amber-50 rounded-lg border border-amber-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-amber-800 mb-2">Visa Requirements</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Processing Time:</span>
                    <span className="ml-2 font-medium">{requirements.processingTime}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Validity:</span>
                    <span className="ml-2 font-medium">{requirements.validity}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Fees:</span>
                    <span className="ml-2 font-medium">{requirements.fees}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSearch}
          className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Search className="w-5 h-5" />
          Search Visa Services
        </button>
      </div>
    </div>
  );
}