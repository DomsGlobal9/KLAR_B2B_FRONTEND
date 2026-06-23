import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, ArrowLeft } from 'lucide-react';
import FlightHeader from '../OnewayFareCard/FlightHeader';
import FareSummary from './FareSummary';
import BottomNav from '@/components/MobileResponsive/DashboardPage/BottomNav';

interface FareData {
  fareId: string;
  FareIdentifierType: string;
  priceSummary: {
    AdultFare: {
      total: number;
      baseFare: number;
      tax: number;
      netFare: number;
    };
  };
  passengerBreakup: {
    AdultFare: {
      BaggageInfo: {
        CheckInBaggage: string;
        ClassCode: string;
      };
      CabinClass: string;
      ClassCode: string;
      RefundableType: number;
      SeatsRemaining: number;
    };
  };
  baggageDetails: Record<string, any>;
  meta: {
    isCreditCardApplicable: boolean;
    messages: any[];
    msri: any[];
  };
}

interface FlightData {
  flightKey: string;
  segments: any[];
  fares: FareData[];
}

const FareSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedFare, setSelectedFare] = useState<string | null>(null);
  const [selectedFareData, setSelectedFareData] = useState<FareData | null>(null);
  const [flightData, setFlightData] = useState<FlightData | null>(null);
  const [loading, setLoading] = useState(true);
  const [flightDetails, setFlightDetails] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<string>('ECONOMY');
  const [cabinClasses, setCabinClasses] = useState<string[]>([]);

  useEffect(() => {
    // Load fare data from session storage
    const loadFareData = () => {
      try {
        const fareDetailsStr = sessionStorage.getItem('fareDetails');
        const selectedFlightStr = sessionStorage.getItem('selectedFlight');
        
        if (fareDetailsStr) {
          const fareResponse = JSON.parse(fareDetailsStr);
          if (fareResponse.success && fareResponse.data) {
            setFlightData(fareResponse.data);
            
            // Extract unique cabin classes from fares
            const uniqueCabinClasses = Array.from(
              new Set(
                fareResponse.data.fares
                  .map((fare: FareData) => fare.passengerBreakup?.AdultFare?.CabinClass)
                  .filter(Boolean)
              )
            ) as string[];
            
            setCabinClasses(uniqueCabinClasses);
            
            // Set first cabin class as active
            if (uniqueCabinClasses.length > 0) {
              setActiveTab(uniqueCabinClasses[0]);
            }
            
            // Extract flight details from the first segment
            if (fareResponse.data.segments && fareResponse.data.segments.length > 0) {
              const segment = fareResponse.data.segments[0];
              setFlightDetails({
                fromCity: segment.DepartureAirport?.city || 'N/A',
                toCity: segment.ArrivalAirport?.city || 'N/A',
                fromCode: segment.DepartureAirport?.AirlineCode || 'N/A',
                toCode: segment.ArrivalAirport?.AirlineCode || 'N/A',
                departureTime: segment.DepartureTime ? new Date(segment.DepartureTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'N/A',
                arrivalTime: segment.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'N/A',
                departureDate: segment.DepartureTime ? new Date(segment.DepartureTime).toLocaleDateString('en-US', { weekday: 'short', month: '2-digit', day: '2-digit', year: 'numeric' }) : 'N/A',
                arrivalDate: segment.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleDateString('en-US', { weekday: 'short', month: '2-digit', day: '2-digit', year: 'numeric' }) : 'N/A',
                airline: segment.FlightDetails?.AirlineInfo?.AirlineName || 'N/A',
                airlineCode: segment.FlightDetails?.AirlineInfo?.AirlineCode || 'N/A',
                flightNumber: segment.FlightDetails?.FlightNumber || 'N/A',
                cabin: segment.FlightDetails?.CabinClass || 'Economy',
                stops: segment.NumberOfStops === 0 ? 'Non-stop' : `${segment.NumberOfStops} Stop${segment.NumberOfStops > 1 ? 's' : ''}`,
                duration: segment.Duration ? `${Math.floor(segment.Duration / 60)}h ${segment.Duration % 60}m` : 'N/A',
                isRefundable: segment.IsRefundableSegment || false,
              });
            }
          }
        }
        
        // If flight details from selected flight, use that as fallback
        if (selectedFlightStr && !flightDetails) {
          const flight = JSON.parse(selectedFlightStr);
          setFlightDetails({
            fromCity: flight.origin || 'N/A',
            toCity: flight.destination || 'N/A',
            fromCode: flight.origin || 'N/A',
            toCode: flight.destination || 'N/A',
            departureTime: flight.departure || 'N/A',
            arrivalTime: flight.arrival || 'N/A',
            airline: flight.airline || 'N/A',
            airlineCode: flight.airlineCode || 'N/A',
            flightNumber: flight.flightNumber || 'N/A',
            cabin: flight.cabin || 'Economy',
            stops: flight.stops || 'Non-stop',
            duration: flight.duration || 'N/A',
            isRefundable: flight.refundable || false,
          });
        }
      } catch (error) {
        console.error('Error loading fare data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadFareData();
  }, []);

  const handleFareSelect = (fareType: string, fareData?: FareData) => {
    setSelectedFare(fareType);
    if (fareData) {
      setSelectedFareData(fareData);
      // Store selected fare in session storage
      sessionStorage.setItem('selectedFare', JSON.stringify(fareData));
    }
  };

  const handleContinue = () => {
    if (selectedFareData) {
      navigate('/mobile-oneway-fare-card', { 
        state: { 
          selectedFare: selectedFareData,
          flightDetails: flightDetails 
        } 
      });
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const getFareFeatures = (fare: FareData) => {
    const features = [];
    const baggageInfo = fare.passengerBreakup?.AdultFare?.BaggageInfo;
    
    if (baggageInfo?.ClassCode) {
      features.push(`${baggageInfo.ClassCode} Cabin Baggage`);
    }
    if (baggageInfo?.CheckInBaggage) {
      features.push(baggageInfo.CheckInBaggage);
    }
    
    // Add fare-specific features based on FareIdentifierType
    const fareType = fare.FareIdentifierType || '';
    if (fareType.includes('FLEXI')) {
      features.push('Free Date Change');
      features.push('Refundable');
    } else if (fareType.includes('PREMIUM')) {
      features.push('Free Seat Selection');
      features.push('Complimentary Meal');
    } else if (fareType.includes('CORPORATE')) {
      features.push('Corporate Benefits');
    } else if (fareType.includes('SME')) {
      features.push('SME Benefits');
    } else {
      features.push('Standard Seat Selection');
      features.push('No-Date-Change-Flexibility');
    }
    
    return features;
  };

  const getFareTypeDisplay = (fareIdentifierType: string): 'VALUE' | 'FLEXI' | 'PREMIUM' => {
    if (fareIdentifierType.includes('FLEXI')) return 'FLEXI';
    if (fareIdentifierType.includes('PREMIUM')) return 'PREMIUM';
    if (fareIdentifierType.includes('CORPORATE') || fareIdentifierType.includes('SME')) return 'PREMIUM';
    return 'VALUE';
  };

  const getFareTitle = (fareIdentifierType: string): string => {
    if (fareIdentifierType.includes('FLEXI')) return 'FLEXI';
    if (fareIdentifierType.includes('PREMIUM')) return 'PREMIUM';
    if (fareIdentifierType === 'CORPORATE') return 'CORPORATE';
    if (fareIdentifierType === 'SME') return 'SME';
    return 'VALUE';
  };

  const getFareSubtitle = (fareIdentifierType: string): string => {
    if (fareIdentifierType.includes('FLEXI')) return 'Free Changes';
    if (fareIdentifierType.includes('PREMIUM')) return 'Maximum Perks';
    if (fareIdentifierType === 'CORPORATE') return 'Corporate Benefits';
    if (fareIdentifierType === 'SME') return 'SME Benefits';
    return 'Economy';
  };

  const getTotalFare = (fare: FareData): string => {
    const total = fare.priceSummary?.AdultFare?.total || 0;
    return `₹${total.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  const isPopular = (fareIdentifierType: string): boolean => {
    return fareIdentifierType.includes('FLEXI');
  };

  // Get cabin class display name
  const getCabinDisplayName = (cabin: string): string => {
    const cabinMap: Record<string, string> = {
      'ECONOMY': 'Economy',
      'PREMIUM_ECONOMY': 'Premium Economy',
      'BUSINESS': 'Business',
      'FIRST': 'First Class'
    };
    return cabinMap[cabin] || cabin;
  };

  // Get cabin class color
  const getCabinColor = (cabin: string): string => {
    const colorMap: Record<string, string> = {
      'ECONOMY': 'blue',
      'PREMIUM_ECONOMY': 'purple',
      'BUSINESS': 'amber',
      'FIRST': 'emerald'
    };
    return colorMap[cabin] || 'gray';
  };

  // Filter fares by cabin class
  const getFaresByCabin = (cabin: string): FareData[] => {
    return flightData?.fares?.filter(
      fare => fare.passengerBreakup?.AdultFare?.CabinClass === cabin
    ) || [];
  };

  if (loading) {
    return (
      <div className="block md:hidden lg:hidden min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading fare details...</p>
        </div>
      </div>
    );
  }

  const currentFares = getFaresByCabin(activeTab);

  return (
    <div className="block md:hidden lg:hidden min-h-screen bg-gray-50 p-3 sm:p-4 pb-24">
      <div className="max-w-5xl mx-auto">
        {/* Back Button */}
        <button
          className="flex items-center text-gray-600 hover:text-gray-800 mb-3 sm:mb-4 transition-colors"
          onClick={handleBack}
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
          <span className="text-lg sm:text-xl font-medium">Select Fare</span>
        </button>

        {/* Flight Header */}
        {flightDetails && <FlightHeader {...flightDetails} />}

        {/* Fare Selection Section */}
        <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
          <div className="mb-3 sm:mb-4 text-center">
            <h3 className="text-base sm:text-lg font-bold text-gray-800">Choose Your Fare</h3>
            <p className="text-xs sm:text-sm text-gray-500">Compare and select the fare that suits you best.</p>
          </div>

          {/* Divider with Star in middle */}
          <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-5">
            <div className="flex-1 h-[2px] bg-[#D4AF37]"></div>
            <Star size={14} className="text-[#D4AF37] fill-[#D4AF37]" />
            <div className="flex-1 h-[2px] bg-[#D4AF37]"></div>
          </div>

          {/* Cabin Class Tabs */}
          {cabinClasses.length > 1 && (
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
              {cabinClasses.map((cabin) => {
                const color = getCabinColor(cabin);
                const isActive = activeTab === cabin;
                return (
                  <button
                    key={cabin}
                    onClick={() => {
                      setActiveTab(cabin);
                      setSelectedFare(null);
                      setSelectedFareData(null);
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                      isActive
                        ? `bg-${color}-600 text-white shadow-md`
                        : `bg-gray-100 text-gray-600 hover:bg-gray-200`
                    }`}
                  >
                    {getCabinDisplayName(cabin)}
                  </button>
                );
              })}
            </div>
          )}

          {/* Fare Cards */}
          <div className="grid grid-cols-1 gap-4">
            {currentFares.length > 0 ? (
              currentFares.map((fare, index) => {
                const fareType = getFareTypeDisplay(fare.FareIdentifierType || '');
                const title = getFareTitle(fare.FareIdentifierType || '');
                const isSelected = selectedFare === title;
                const popular = isPopular(fare.FareIdentifierType || '');
                
                return (
                  <div
                    key={index}
                    className={`rounded-xl border-2 p-4 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    } ${popular ? 'relative' : ''}`}
                    onClick={() => handleFareSelect(title, fare)}
                  >
                    {popular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <span className="bg-gradient-to-r from-orange-400 to-orange-500 text-white text-[10px] font-bold px-3 py-0.5 rounded-full">
                          MOST POPULAR
                        </span>
                      </div>
                    )}
                    
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold text-lg">{title}</h4>
                        <p className="text-sm text-gray-500">{getFareSubtitle(fare.FareIdentifierType || '')}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-[#EF4444]">{getTotalFare(fare)}</div>
                        <div className="text-xs text-gray-400">per adult</div>
                      </div>
                    </div>
                    
                    <ul className="space-y-1 mb-3">
                      {getFareFeatures(fare).map((feature, idx) => (
                        <li key={idx} className="flex items-center text-sm text-gray-600">
                          <svg className="w-3 h-3 mr-2 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          {feature}
                        </li>
                      ))}
                    </ul>
                    
                    {fare.passengerBreakup?.AdultFare?.SeatsRemaining && (
                      <div className="text-xs text-gray-500 mt-1">
                        {fare.passengerBreakup.AdultFare.SeatsRemaining} seats remaining
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-gray-500">
                No fares available for this cabin class
              </div>
            )}
          </div>
        </div>

        {/* Fare Summary */}
        {selectedFareData && (
          <FareSummary
            totalFare={getTotalFare(selectedFareData)}
            adultCount={1}
            childCount={0}
            infantCount={0}
            baseFare={`₹${selectedFareData.priceSummary?.AdultFare?.baseFare?.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) || 0}`}
            taxes={`₹${selectedFareData.priceSummary?.AdultFare?.tax?.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) || 0}`}
            onContinue={handleContinue}
          />
        )}
      </div>
      <BottomNav />
    </div>
  );
};

export default FareSelectionPage;