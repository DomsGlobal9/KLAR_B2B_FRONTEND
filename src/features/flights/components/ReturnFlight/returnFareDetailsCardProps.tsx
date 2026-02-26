import React, { useState } from 'react';
import {
    X, Plane, Clock, MapPin, Luggage, Briefcase,
    Users, CreditCard, Check, ChevronDown, ChevronUp,
    Utensils, Wifi, ArrowRight, ArrowLeft, Coffee,
    Info, AlertCircle
} from 'lucide-react';
import { checkPriceAvailability } from '@/api/flights.api';
import { getFareRule } from '@/api/flights.api';
import FareRuleCard from './returnFareRuleCardProp';
import { useNavigate } from 'react-router-dom';

interface ReturnFareDetailsCardProps {
    isOpen: boolean;
    onClose: () => void;
    departureFlight: any;
    returnFlight: any;
    totalFare?: number;
    currency?: string;
    onConfirm: (selectedDepartureFareId: string, selectedReturnFareId: string) => void;
    fromLocation?: { code: string; city: string };
    toLocation?: { code: string; city: string };
    travelDates?: { departure: string; return: string };
}

export default function ReturnFareDetailsCard({
    isOpen,
    onClose,
    departureFlight,
    returnFlight,
    totalFare,
    currency = 'INR',
    onConfirm,
    fromLocation,
    toLocation,
    travelDates
}: ReturnFareDetailsCardProps) {
    const [selectedDepartureFare, setSelectedDepartureFare] = useState<string | null>(null);
    const [selectedReturnFare, setSelectedReturnFare] = useState<string | null>(null);
    const [activeFlightTab, setActiveFlightTab] = useState<'departure' | 'return'>('departure');
    const [showFareRuleCard, setShowFareRuleCard] = useState(false);
    const [selectedFareRuleData, setSelectedFareRuleData] = useState<any>(null);
    const [selectedFareType, setSelectedFareType] = useState<string>('');
    const navigate = useNavigate();

    if (!isOpen) return null;
    if (!departureFlight?.data || !returnFlight?.data) return null;

    const departureData = departureFlight.data;
    const returnData = returnFlight.data;

    const departureFareOptions = departureData.fareOptions || [];
    const returnFareOptions = returnData.fareOptions || [];
    const [departureFareRule, setDepartureFareRule] = useState<any>(null);
    const [returnFareRule, setReturnFareRule] = useState<any>(null);

    /**
     * Format duration from minutes to hours and minutes
     */
    const formatDuration = (minutes: number) => {
        if (!minutes) return 'N/A';
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    /**
     * Format time from various formats
     */
    const formatTime = (timeString: string) => {
        if (!timeString) return 'N/A';

        if (timeString.includes('T')) {
            const date = new Date(timeString);
            return date.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            });
        }

        if (timeString.match(/\d{1,2}:\d{2}\s*(am|pm)/i)) {
            return timeString;
        }

        return timeString;
    };

    /**
     * Format date from various formats
     */
    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';

        if (dateString.includes('T')) {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'short',
                weekday: 'short'
            });
        }

        if (dateString.includes('/')) {
            const [day, month, year] = dateString.split('/');
            const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
            return date.toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'short',
                weekday: 'short'
            });
        }

        return dateString;
    };

    /**
     * Format currency
     */
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    /**
     * Extract fare details from the complex fare structure
     */
    const extractFareDetails = (fare: any) => {
        if (!fare) return {
            baseFare: 0,
            taxesAndFees: 0,
            totalFare: 0,
            baggage: null,
            cabinClass: 'ECONOMY',
            fareBasis: 'N/A',
            isRefundable: false,
            bookingClass: 'N/A',
            seatsRemaining: 0,
            mealIncluded: false
        };

        if (fare.fd?.ADULT?.fC) {
            const fC = fare.fd.ADULT.fC;
            return {
                baseFare: fC.BF || 0,
                taxesAndFees: fC.TAF || 0,
                totalFare: fC.TF || (fC.BF + fC.TAF) || 0,
                baggage: fare.fd.ADULT.bI || null,
                cabinClass: fare.fd.ADULT.cc || 'ECONOMY',
                fareBasis: fare.fd.ADULT.fB || 'N/A',
                isRefundable: fare.fd.ADULT.rT === 1,
                bookingClass: fare.fd.ADULT.cB || 'N/A',
                seatsRemaining: fare.fd.ADULT.sR || 0,
                mealIncluded: fare.fd.ADULT.mI || false
            };
        }

        return {
            baseFare: 0,
            taxesAndFees: 0,
            totalFare: 0,
            baggage: null,
            cabinClass: 'ECONOMY',
            fareBasis: 'N/A',
            isRefundable: false,
            bookingClass: 'N/A',
            seatsRemaining: 0,
            mealIncluded: false
        };
    };

    /**
     * Get fare badge color based on type
     */
    const getFareBadgeColor = (fareIdentifier: string) => {
        switch (fareIdentifier) {
            case 'UPFRONT': return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'PUBLISHED': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'SME': return 'bg-green-100 text-green-800 border-green-200';
            case 'FLEXI_PLUS': return 'bg-orange-100 text-orange-800 border-orange-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    /**
     * Handle fare selection
     */
    /**
 * Handle fare selection
 */
    const handleFareSelect = async (flightType: 'departure' | 'return', fareId: string) => {
        // Console the fare ID when clicked
        console.log('Fare ID clicked:', fareId);
        console.log('Flight Type:', flightType);
        console.log('Full fare object:', fareId);

        try {
            const fareRuleResponse = await getFareRule(fareId);

            // Console the fare ID in the response
            console.log('Fare rule fetched for ID:', fareId);
            console.log('Fare rule response:', fareRuleResponse);

            // Store the fareId along with the rule data
            setSelectedFareRuleData({
                ...fareRuleResponse,
                fareId: fareId  // Explicitly add the fareId
            });

            setSelectedFareType(flightType === 'departure' ? 'Departure' : 'Return');
            setShowFareRuleCard(true);

            if (flightType === 'departure') {
                setDepartureFareRule(fareRuleResponse);
            } else {
                setReturnFareRule(fareRuleResponse);
            }

        } catch (error) {
            console.error(`Failed to fetch fare rule for ${flightType} with ID ${fareId}:`, error);
        }
    };


    /**
   * Handle confirm selection and call price availability API
   */
    const handleConfirm = async () => {
        if (selectedDepartureFare && selectedReturnFare) {
            try {
                // Log selected fare IDs
                console.log('=== Selected Fare IDs ===');
                console.log('Departure Fare ID:', selectedDepartureFare);
                console.log('Return Fare ID:', selectedReturnFare);
                console.log('Total Selected Fare:', formatCurrency(calculateTotalSelectedFare()));
                console.log('=========================');

                // Prepare priceIds array for the API call
                const priceIds = [selectedDepartureFare, selectedReturnFare];

                console.log('Checking price availability for priceIds:', priceIds);

                // Call the price availability API
                const priceAvailabilityResponse = await checkPriceAvailability(priceIds);

                console.log('Price availability response:', priceAvailabilityResponse);

                // Check if the response indicates prices are still available
                if (priceAvailabilityResponse?.data?.isPriceAvailable === false) {
                    alert('Some fares are no longer available at the selected price. Please choose different fares.');
                    return;
                }

                // Store selected fare IDs in sessionStorage for the next page
                sessionStorage.setItem('selectedDepartureFareId', selectedDepartureFare);
                sessionStorage.setItem('selectedReturnFareId', selectedReturnFare);

                // Store the complete flight data for both departure and return
                sessionStorage.setItem('departureFlightData', JSON.stringify(departureFlight));
                sessionStorage.setItem('returnFlightData', JSON.stringify(returnFlight));

                // Store the selected fare indices if needed
                const departureFareIndex = departureFareOptions.findIndex((f: any) => f.id === selectedDepartureFare);
                const returnFareIndex = returnFareOptions.findIndex((f: any) => f.id === selectedReturnFare);

                sessionStorage.setItem('selectedDepartureFareIndex', departureFareIndex.toString());
                sessionStorage.setItem('selectedReturnFareIndex', returnFareIndex.toString());

                // Store total fare information
                sessionStorage.setItem('totalRoundTripFare', calculateTotalSelectedFare().toString());
                sessionStorage.setItem('currency', currency);

                // Store the price availability response if needed
                sessionStorage.setItem('priceAvailabilityResponse', JSON.stringify(priceAvailabilityResponse));

                // Store a combined object with all booking data
                const bookingData = {
                    departureFareId: selectedDepartureFare,
                    returnFareId: selectedReturnFare,
                    departureFlight: departureFlight,
                    returnFlight: returnFlight,
                    totalFare: calculateTotalSelectedFare(),
                    currency: currency,
                    fromLocation: fromLocation,
                    toLocation: toLocation,
                    travelDates: travelDates,
                    priceAvailability: priceAvailabilityResponse?.data,
                    timestamp: new Date().toISOString()
                };

                sessionStorage.setItem('roundTripBookingData', JSON.stringify(bookingData));

                // Close the modal first
                onClose();

                // Navigate to traveller info page
                navigate('/booking/traveller-info', {
                    state: {
                        departureFareId: selectedDepartureFare,
                        returnFareId: selectedReturnFare,
                        priceAvailability: priceAvailabilityResponse?.data
                    }
                });

            } catch (error: any) {
                console.error('Failed to check price availability:', error);

                // Show appropriate error message to user
                if (error.response?.data?.message) {
                    alert(`Price check failed: ${error.response.data.message}`);
                } else if (error.message) {
                    alert(`Failed to check fare availability: ${error.message}`);
                } else {
                    alert('Failed to check fare availability. Please try again.');
                }
            }
        }
    };

    /**
     * Calculate total selected fare
     */
    const calculateTotalSelectedFare = () => {
        let total = 0;

        if (selectedDepartureFare) {
            const selectedDepFare = departureFareOptions.find((f: any) => f.id === selectedDepartureFare);
            if (selectedDepFare) {
                const details = extractFareDetails(selectedDepFare);
                total += details.totalFare;
            }
        }

        if (selectedReturnFare) {
            const selectedRetFare = returnFareOptions.find(f => f.id === selectedReturnFare);
            if (selectedRetFare) {
                const details = extractFareDetails(selectedRetFare);
                total += details.totalFare;
            }
        }

        return total;
    };

    // Render flight summary header (compact version)
    const renderFlightSummaryHeader = (flightData: any, type: 'departure' | 'return') => {
        const { departure, arrival, airlines, totalDuration, totalStops } = flightData;

        return (
            <div className="bg-gradient-to-r from-gray-50 to-white p-3 rounded-lg border border-gray-100 mb-4">
                <div className="flex items-center gap-2 mb-2">
                    {type === 'departure' ? (
                        <ArrowRight className="w-3 h-3 text-blue-600" />
                    ) : (
                        <ArrowLeft className="w-3 h-3 text-green-600" />
                    )}
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                        {type === 'departure' ? 'DEPARTURE' : 'RETURN'}
                    </span>
                    {type === 'departure' && travelDates?.departure && (
                        <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                            {formatDate(travelDates.departure)}
                        </span>
                    )}
                    {type === 'return' && travelDates?.return && (
                        <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full">
                            {formatDate(travelDates.return)}
                        </span>
                    )}
                </div>

                <div className="flex items-center justify-between text-xs">
                    <div className="text-center">
                        <p className="font-bold text-gray-900">{formatTime(departure?.time)}</p>
                        <p className="font-medium text-gray-700">{departure?.airportCode}</p>
                    </div>

                    <div className="flex-1 px-2">
                        <div className="relative">
                            <div className="border-t border-gray-300 border-dashed"></div>
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-1 rounded text-[10px] text-gray-500 whitespace-nowrap">
                                {formatDuration(totalDuration)} • {totalStops === 0 ? 'Non-stop' : `${totalStops} stop`}
                            </div>
                        </div>
                    </div>

                    <div className="text-center">
                        <p className="font-bold text-gray-900">{formatTime(arrival?.time)}</p>
                        <p className="font-medium text-gray-700">{arrival?.airportCode}</p>
                    </div>
                </div>

                {airlines && airlines.length > 0 && (
                    <p className="text-[10px] text-gray-400 mt-2">
                        {airlines[0].name} • Flight: {flightData.flightNumbers?.join(', ')}
                    </p>
                )}
            </div>
        );
    };

    // Render fare options in 2-card grid
    const renderFareOptions = (fareOptions: any[], flightType: 'departure' | 'return') => {
        const selectedFare = flightType === 'departure' ? selectedDepartureFare : selectedReturnFare;

        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fareOptions.map((fareOption, index) => {
                    const fareDetails = extractFareDetails(fareOption);
                    const badgeColor = getFareBadgeColor(fareOption.fareIdentifier);
                    const isSelected = selectedFare === fareOption.id;

                    return (
                        <div
                            key={fareOption.id || index}
                            onClick={() => handleFareSelect(flightType, fareOption.id)}
                            className={`
                                border-2 rounded-lg overflow-hidden cursor-pointer transition-all
                                ${isSelected
                                    ? 'border-blue-500 bg-blue-50 shadow-md transform scale-[1.02]'
                                    : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
                                }
                            `}
                        >
                            <div className="p-4">
                                {/* Header with Badge and Selection Indicator */}
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${badgeColor}`}>
                                            {fareOption.fareIdentifier || 'STANDARD'}
                                        </span>
                                        {fareDetails.isRefundable && (
                                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full flex items-center gap-1">
                                                <Check className="w-3 h-3" /> Refundable
                                            </span>
                                        )}
                                    </div>
                                    {isSelected && (
                                        <span className="bg-blue-600 text-white p-1 rounded-full">
                                            <Check className="w-3 h-3" />
                                        </span>
                                    )}
                                </div>

                                {/* Price */}
                                <div className="text-center mb-3">
                                    <p className="text-xs text-gray-500">Total Fare</p>
                                    <p className="text-2xl font-bold text-blue-600">
                                        {formatCurrency(fareDetails.totalFare)}
                                    </p>
                                    <p className="text-[10px] text-gray-500">
                                        Base: {formatCurrency(fareDetails.baseFare)} + Taxes: {formatCurrency(fareDetails.taxesAndFees)}
                                    </p>
                                </div>

                                {/* Key Features */}
                                <div className="space-y-2 mb-3">
                                    {/* Baggage */}
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500 flex items-center gap-1">
                                            <Luggage className="w-3 h-3" /> Check-in
                                        </span>
                                        <span className="font-medium">{fareDetails.baggage?.iB || 'Not included'}</span>
                                    </div>

                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500 flex items-center gap-1">
                                            <Briefcase className="w-3 h-3" /> Cabin
                                        </span>
                                        <span className="font-medium">{fareDetails.baggage?.cB || 'Not included'}</span>
                                    </div>

                                    {/* Meal */}
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500 flex items-center gap-1">
                                            <Utensils className="w-3 h-3" /> Meal
                                        </span>
                                        <span className="font-medium">{fareDetails.mealIncluded ? 'Included' : 'Not included'}</span>
                                    </div>

                                    {/* Seats */}
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500 flex items-center gap-1">
                                            <Users className="w-3 h-3" /> Seats left
                                        </span>
                                        <span className="font-medium">{fareDetails.seatsRemaining}</span>
                                    </div>
                                </div>

                                {/* Additional Info */}
                                <div className="mt-3 pt-2 border-t border-gray-100">
                                    <div className="flex justify-between text-[10px] text-gray-500">
                                        <span>Class: {fareDetails.bookingClass}</span>
                                        <span>Fare Basis: {fareDetails.fareBasis}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    const totalSelectedFare = calculateTotalSelectedFare();

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Select Return Fare Options</h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Choose fare for both departure and return flights
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Route Summary */}
                    {fromLocation && toLocation && (
                        <div className="mt-3 flex items-center gap-4 text-sm bg-gray-50 p-3 rounded-lg">
                            <div className="flex items-center gap-2">
                                <span className="font-semibold">{fromLocation.city}</span>
                                <span className="text-gray-400">({fromLocation.code})</span>
                                <ArrowRight className="w-3 h-3 text-gray-400" />
                                <span className="font-semibold">{toLocation.city}</span>
                                <span className="text-gray-400">({toLocation.code})</span>
                                <span className="ml-2 text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                                    {travelDates?.departure ? formatDate(travelDates.departure) : ''}
                                </span>
                            </div>
                            <div className="w-px h-4 bg-gray-300"></div>
                            <div className="flex items-center gap-2">
                                <span className="font-semibold">{toLocation.city}</span>
                                <span className="text-gray-400">({toLocation.code})</span>
                                <ArrowRight className="w-3 h-3 text-gray-400" />
                                <span className="font-semibold">{fromLocation.city}</span>
                                <span className="text-gray-400">({fromLocation.code})</span>
                                <span className="ml-2 text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full">
                                    {travelDates?.return ? formatDate(travelDates.return) : ''}
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Flight Tabs */}
                <div className="flex border-b border-gray-200 px-6">
                    <button
                        onClick={() => setActiveFlightTab('departure')}
                        className={`
                            flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-colors
                            ${activeFlightTab === 'departure'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                            }
                        `}
                    >
                        <ArrowRight className="w-4 h-4" />
                        Departure Flight
                        {selectedDepartureFare && (
                            <span className="ml-2 bg-green-100 text-green-600 px-2 py-0.5 rounded-full text-xs">
                                Selected
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveFlightTab('return')}
                        className={`
                            flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-colors
                            ${activeFlightTab === 'return'
                                ? 'border-green-600 text-green-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                            }
                        `}
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Return Flight
                        {selectedReturnFare && (
                            <span className="ml-2 bg-green-100 text-green-600 px-2 py-0.5 rounded-full text-xs">
                                Selected
                            </span>
                        )}
                    </button>
                </div>

                {/* Content */}
                <div className="overflow-y-auto p-6" style={{ maxHeight: 'calc(90vh - 280px)' }}>
                    {/* Departure Tab Content */}
                    {activeFlightTab === 'departure' && (
                        <div className="space-y-6">
                            {/* Departure Flight Summary */}
                            {renderFlightSummaryHeader(departureData, 'departure')}

                            {/* Departure Fare Options - 2 cards per row */}
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <CreditCard className="w-5 h-5 text-blue-600" />
                                    Select Departure Fare ({departureFareOptions.length} options)
                                </h3>
                                {renderFareOptions(departureFareOptions, 'departure')}
                            </div>
                        </div>
                    )}

                    {/* Return Tab Content */}
                    {activeFlightTab === 'return' && (
                        <div className="space-y-6">
                            {/* Return Flight Summary */}
                            {renderFlightSummaryHeader(returnData, 'return')}

                            {/* Return Fare Options - 2 cards per row */}
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <CreditCard className="w-5 h-5 text-green-600" />
                                    Select Return Fare ({returnFareOptions.length} options)
                                </h3>
                                {renderFareOptions(returnFareOptions, 'return')}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer with Total and Actions */}
                <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-2">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Total for round trip</p>
                            <div className="flex items-baseline gap-3">
                                <span className="text-3xl font-bold text-gray-900">
                                    {formatCurrency(totalSelectedFare || totalFare || 0)}
                                </span>
                                <span className="text-sm text-gray-500">(for 1 adult)</span>
                            </div>
                            {(!selectedDepartureFare || !selectedReturnFare) && (
                                <div className="flex items-center gap-1 mt-2 text-xs text-amber-600">
                                    <AlertCircle className="w-3 h-3" />
                                    <span>Please select both departure and return fares to continue</span>
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={onClose}
                                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirm}
                                disabled={!selectedDepartureFare || !selectedReturnFare}
                                className={`
                                    px-8 py-2.5 rounded-lg font-semibold transition-all
                                    ${selectedDepartureFare && selectedReturnFare
                                        ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
                                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    }
                                `}
                            >
                                Continue to Book
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {showFareRuleCard && selectedFareRuleData && (
                <FareRuleCard
                    isOpen={showFareRuleCard}
                    onClose={() => {
                        console.log('Fare rule card closed without selection');
                        setShowFareRuleCard(false);
                    }}
                    fareRuleData={selectedFareRuleData}
                    onSelect={() => {
                        // Handle select - this will keep the fare selected
                        console.log('Fare selected and confirmed');

                        // Get the fare ID
                        const fareId = selectedFareRuleData.fareId || selectedFareRuleData.id;
                        console.log('Selected Fare ID:', fareId);
                        console.log('Fare Type:', selectedFareType); // This will show 'Departure' or 'Return'
                        console.log('Active Flight Tab:', activeFlightTab);

                        // Store the fare ID when user confirms
                        if (selectedFareType === 'Departure' || activeFlightTab === 'departure') {
                            if (fareId) {
                                console.log('Setting departure fare ID:', fareId);
                                setSelectedDepartureFare(fareId);
                            }
                        }

                        if (selectedFareType === 'Return' || activeFlightTab === 'return') {
                            if (fareId) {
                                console.log('Setting return fare ID:', fareId);
                                setSelectedReturnFare(fareId);
                            }
                        }

                        // Log current state of both selections after update
                        // setTimeout(() => {
                        //     console.log('Current Departure Fare ID:', selectedDepartureFare);
                        //     console.log('Current Return Fare ID:', selectedReturnFare);
                        // }, 100);

                        setShowFareRuleCard(false);
                    }}
                    onCancel={() => {
                        // Handle cancel - this will NOT select any fare
                        console.log('Fare selection cancelled');
                        console.log('Fare Type:', selectedFareType);
                        console.log('Active Flight Tab:', activeFlightTab);

                        // Clear only the rule data, not the selected fare
                        if (selectedFareType === 'Departure' || activeFlightTab === 'departure') {
                            console.log('Clearing departure fare rule data');
                            setDepartureFareRule(null);
                        }

                        if (selectedFareType === 'Return' || activeFlightTab === 'return') {
                            console.log('Clearing return fare rule data');
                            setReturnFareRule(null);
                        }

                        setShowFareRuleCard(false);
                    }}
                    fareType={selectedFareType}
                    currency={currency}
                />
            )}


        </div>
    );
}