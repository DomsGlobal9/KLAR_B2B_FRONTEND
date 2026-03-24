import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Calendar, Users, Heart, Luggage, AlertTriangle, ChevronRight, CheckCircle } from 'lucide-react';
import { DateInput } from '../DateInput';
import { useAuth } from '../../../../features/authentication/hooks/useAuth';

interface InsurancePlan {
  id: string;
  name: string;
  price: string;
  coverage: string[];
  popular?: boolean;
}

export default function InsurancePlaceholder() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [tripStartDate, setTripStartDate] = useState('');
  const [tripEndDate, setTripEndDate] = useState('');
  const [travelers, setTravelers] = useState(1);
  const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);
  const [destination, setDestination] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const insurancePlans: InsurancePlan[] = [
    {
      id: 'basic',
      name: 'Basic Protection',
      price: '$29',
      coverage: [
        'Trip Cancellation',
        'Emergency Medical',
        '24/7 Assistance',
      ],
    },
    {
      id: 'standard',
      name: 'Standard Coverage',
      price: '$59',
      coverage: [
        'Trip Cancellation',
        'Emergency Medical',
        'Baggage Loss',
        'Trip Delay',
        '24/7 Assistance',
      ],
      popular: true,
    },
    {
      id: 'premium',
      name: 'Premium Protection',
      price: '$99',
      coverage: [
        'Trip Cancellation',
        'Emergency Medical',
        'Baggage Loss',
        'Trip Delay',
        'Adventure Sports',
        'Cancel for Any Reason',
        '24/7 Concierge',
      ],
    },
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!destination) {
      newErrors.destination = 'Please enter your destination';
    }
    if (!tripStartDate) {
      newErrors.tripStartDate = 'Please select trip start date';
    }
    if (!tripEndDate) {
      newErrors.tripEndDate = 'Please select trip end date';
    }
    if (tripStartDate && tripEndDate) {
      if (new Date(tripEndDate) < new Date(tripStartDate)) {
        newErrors.tripEndDate = 'End date cannot be before start date';
      }
    }
    if (!selectedPlan) {
      newErrors.plan = 'Please select an insurance plan';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleGetQuote = () => {
    if (!validateForm()) return;

    const quoteData = {
      plan: selectedPlan,
      destination,
      tripStartDate,
      tripEndDate,
      travelers,
    };

    if (!user) {
      sessionStorage.setItem('pendingInsuranceQuote', JSON.stringify({
        type: 'insurance',
        params: quoteData
      }));
      navigate('/login');
      return;
    }

    // Store quote data and navigate to insurance details
    sessionStorage.setItem('insuranceQuote', JSON.stringify(quoteData));
    navigate('/insurance/quote', { state: { quoteData } });
  };

  const getDurationInDays = () => {
    if (tripStartDate && tripEndDate) {
      const start = new Date(tripStartDate);
      const end = new Date(tripEndDate);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      return days > 0 ? days : 1;
    }
    return null;
  };

  const durationDays = getDurationInDays();

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center py-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl">
        <Shield className="w-16 h-16 text-blue-600 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          Travel Insurance
        </h3>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Protect your journey with comprehensive travel insurance coverage. 
          Get peace of mind for your adventures.
        </p>
      </div>

      {/* Trip Details Form */}
      <div className="grid grid-cols-2 gap-6">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Destination
          </label>
          <input
            type="text"
            value={destination}
            onChange={(e) => {
              setDestination(e.target.value);
              if (errors.destination) {
                setErrors(prev => ({ ...prev, destination: '' }));
              }
            }}
            placeholder="Where are you traveling to?"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${
              errors.destination ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.destination && (
            <p className="mt-1 text-sm text-red-600">{errors.destination}</p>
          )}
        </div>

        <DateInput
          label="Trip Start Date"
          value={tripStartDate}
          onChange={(value) => {
            setTripStartDate(value);
            if (errors.tripStartDate) {
              setErrors(prev => ({ ...prev, tripStartDate: '' }));
            }
          }}
          minDate={new Date().toISOString().split('T')[0]}
          error={errors.tripStartDate}
        />

        <DateInput
          label="Trip End Date"
          value={tripEndDate}
          onChange={(value) => {
            setTripEndDate(value);
            if (errors.tripEndDate) {
              setErrors(prev => ({ ...prev, tripEndDate: '' }));
            }
          }}
          minDate={tripStartDate || new Date().toISOString().split('T')[0]}
          error={errors.tripEndDate}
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
            <span>{travelers} Traveler{travelers > 1 ? 's' : ''}</span>
          </button>
          
          {showTravelerDropdown && (
            <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Adults</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setTravelers(Math.max(1, travelers - 1))}
                      className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200"
                    >
                      -
                    </button>
                    <span className="w-8 text-center">{travelers}</span>
                    <button
                      onClick={() => setTravelers(Math.min(10, travelers + 1))}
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

        {durationDays && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>{durationDays} day{durationDays > 1 ? 's' : ''} trip</span>
          </div>
        )}
      </div>

      {/* Insurance Plans */}
      <div>
        <h4 className="text-lg font-semibold text-gray-900 mb-4">
          Choose Your Coverage Plan
        </h4>
        {errors.plan && (
          <p className="mb-3 text-sm text-red-600">{errors.plan}</p>
        )}
        <div className="grid grid-cols-3 gap-4">
          {insurancePlans.map(plan => (
            <button
              key={plan.id}
              onClick={() => {
                setSelectedPlan(plan.id);
                if (errors.plan) {
                  setErrors(prev => ({ ...prev, plan: '' }));
                }
              }}
              className={`relative p-6 rounded-xl border-2 text-left transition-all ${
                selectedPlan === plan.id
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 right-4 px-2 py-0.5 bg-green-500 text-white text-xs rounded-full">
                  Popular
                </span>
              )}
              <div className="mb-4">
                <h5 className="text-lg font-semibold text-gray-900">{plan.name}</h5>
                <p className="text-2xl font-bold text-blue-600 mt-2">{plan.price}</p>
                <p className="text-xs text-gray-500">per traveler</p>
              </div>
              <ul className="space-y-2">
                {plan.coverage.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </button>
          ))}
        </div>
      </div>

      {/* Why Choose Us */}
      <div className="grid grid-cols-3 gap-4 py-6 border-t border-gray-200">
        <div className="text-center">
          <Heart className="w-8 h-8 text-red-500 mx-auto mb-2" />
          <p className="text-sm font-medium text-gray-900">Medical Coverage</p>
          <p className="text-xs text-gray-500">Up to $250,000</p>
        </div>
        <div className="text-center">
          <Luggage className="w-8 h-8 text-blue-500 mx-auto mb-2" />
          <p className="text-sm font-medium text-gray-900">Baggage Protection</p>
          <p className="text-xs text-gray-500">Up to $3,000</p>
        </div>
        <div className="text-center">
          <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
          <p className="text-sm font-medium text-gray-900">Trip Cancellation</p>
          <p className="text-xs text-gray-500">100% coverage</p>
        </div>
      </div>

      {/* CTA Button */}
      <div className="flex justify-end">
        <button
          onClick={handleGetQuote}
          className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          Get a Quote
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
