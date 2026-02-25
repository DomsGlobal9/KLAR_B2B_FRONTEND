import React, { useState } from 'react';
import {
    X, Plane, Clock, MapPin, Luggage, Briefcase,
    Users, CreditCard, Check, ChevronDown, ChevronUp,
    Utensils, Wifi, ArrowRight, ArrowLeft, Coffee,
    Info, AlertCircle
} from 'lucide-react';

interface ReturnFareDetailsCardProps {
    isOpen: boolean;
    onClose: () => void;
    departureFlight: any; // The departure flight details API response
    returnFlight: any;    // The return flight details API response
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
    const [expandedSections, setExpandedSections] = useState<string[]>(['departure-summary']);
    const [selectedDepartureFare, setSelectedDepartureFare] = useState<string | null>(null);
    const [selectedReturnFare, setSelectedReturnFare] = useState<string | null>(null);
    const [activeFlightTab, setActiveFlightTab] = useState<'departure' | 'return'>('departure');

    if (!isOpen) return null;
    if (!departureFlight?.data || !returnFlight?.data) return null;

    const departureData = departureFlight.data;
    const returnData = returnFlight.data;

    const departureFareOptions = departureData.fareOptions || [];
    const returnFareOptions = returnData.fareOptions || [];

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
     * Toggle section expansion
     */
    const toggleSection = (sectionId: string) => {
        setExpandedSections(prev =>
            prev.includes(sectionId)
                ? prev.filter(id => id !== sectionId)
                : [...prev, sectionId]
        );
    };

    /**
     * Check if section is expanded
     */
    const isSectionExpanded = (sectionId: string) => expandedSections.includes(sectionId);

    /**
     * Handle fare selection
     */
    const handleFareSelect = (flightType: 'departure' | 'return', fareId: string) => {
        if (flightType === 'departure') {
            setSelectedDepartureFare(fareId);
        } else {
            setSelectedReturnFare(fareId);
        }
    };

    /**
     * Handle confirm selection
     */
    const handleConfirm = () => {
        if (selectedDepartureFare && selectedReturnFare) {
            onConfirm(selectedDepartureFare, selectedReturnFare);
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

    // Render flight summary for a specific flight
    const renderFlightSummary = (flightData: any, type: 'departure' | 'return') => {
        const { departure, arrival, airlines, totalDuration, totalStops, flightNumbers } = flightData;

        return (
            <div className="bg-gradient-to-r from-gray-50 to-white rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                    {type === 'departure' ? (
                        <ArrowRight className="w-4 h-4 text-blue-600" />
                    ) : (
                        <ArrowLeft className="w-4 h-4 text-green-600" />
                    )}
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                        {type === 'departure' ? 'DEPARTURE' : 'RETURN'} FLIGHT
                    </span>
                    {type === 'departure' && travelDates?.departure && (
                        <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full ml-2">
                            {formatDate(travelDates.departure)}
                        </span>
                    )}
                    {type === 'return' && travelDates?.return && (
                        <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full ml-2">
                            {formatDate(travelDates.return)}
                        </span>
                    )}
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                        {/* Departure */}
                        <div className="text-center min-w-[100px]">
                            <p className="text-xl font-bold text-gray-900">{formatTime(departure?.time)}</p>
                            <p className="font-semibold text-gray-800">{departure?.airportCode}</p>
                            <p className="text-xs text-gray-500">{departure?.city || ''}</p>
                            <p className="text-xs text-gray-400 mt-1">{formatDate(departure?.date)}</p>
                            {departure?.terminal && (
                                <p className="text-xs text-blue-600">Terminal {departure.terminal}</p>
                            )}
                        </div>

                        {/* Duration & Route */}
                        <div className="flex-1 px-4">
                            <div className="relative flex items-center justify-center">
                                <div className="w-full border-t-2 border-gray-300 border-dashed"></div>
                                <div className="absolute bg-white px-3 py-1 rounded-full flex items-center gap-2 text-xs font-medium text-gray-700 shadow-sm border">
                                    <Clock className="w-3 h-3" />
                                    <span>{formatDuration(totalDuration)}</span>
                                </div>
                            </div>
                            <p className="text-center text-xs text-gray-500 mt-2">
                                {totalStops === 0 ? 'Non-stop' : `${totalStops} Stop${totalStops > 1 ? 's' : ''}`}
                            </p>
                            {flightNumbers && flightNumbers.length > 0 && (
                                <p className="text-center text-xs text-gray-400 mt-1">
                                    Flight: {flightNumbers.join(', ')}
                                </p>
                            )}
                        </div>

                        {/* Arrival */}
                        <div className="text-center min-w-[100px]">
                            <p className="text-xl font-bold text-gray-900">{formatTime(arrival?.time)}</p>
                            <p className="font-semibold text-gray-800">{arrival?.airportCode}</p>
                            <p className="text-xs text-gray-500">{arrival?.city || ''}</p>
                            <p className="text-xs text-gray-400 mt-1">{formatDate(arrival?.date)}</p>
                            {arrival?.terminal && (
                                <p className="text-xs text-green-600">Terminal {arrival.terminal}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Airline Info */}
                {airlines && airlines.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-500">
                        <Plane className="w-3 h-3" />
                        <span>{airlines[0].name} ({airlines[0].code})</span>
                    </div>
                )}
            </div>
        );
    };

    // Render fare options for a specific flight
    const renderFareOptions = (fareOptions: any[], flightType: 'departure' | 'return') => {
        const selectedFare = flightType === 'departure' ? selectedDepartureFare : selectedReturnFare;

        return (
            <div className="space-y-3">
                {fareOptions.map((fareOption, index) => {
                    const fareDetails = extractFareDetails(fareOption);
                    const badgeColor = getFareBadgeColor(fareOption.fareIdentifier);
                    const isSelected = selectedFare === fareOption.id;

                    return (
                        <div
                            key={fareOption.id || index}
                            onClick={() => handleFareSelect(flightType, fareOption.id)}
                            className={`
                                border-2 rounded-lg p-4 cursor-pointer transition-all
                                ${isSelected
                                    ? 'border-blue-500 bg-blue-50 shadow-md'
                                    : 'border-gray-200 hover:border-blue-300 hover:shadow-sm'
                                }
                            `}
                        >
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${badgeColor}`}>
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

                            <div className="grid grid-cols-2 gap-4 mb-3">
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Base Fare</p>
                                    <p className="text-lg font-semibold text-gray-900">
                                        {formatCurrency(fareDetails.baseFare)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Taxes & Fees</p>
                                    <p className="text-lg font-semibold text-gray-900">
                                        {formatCurrency(fareDetails.taxesAndFees)}
                                    </p>
                                </div>
                            </div>

                            <div className="border-t border-gray-100 pt-3 mt-2">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-semibold text-gray-900">Total Fare</span>
                                    <span className="text-2xl font-bold text-blue-600">
                                        {formatCurrency(fareDetails.totalFare)}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div className="flex items-center gap-2">
                                        <Luggage className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Check-in</p>
                                            <p className="font-medium">{fareDetails.baggage?.iB || 'Not included'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Briefcase className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Cabin</p>
                                            <p className="font-medium">{fareDetails.baggage?.cB || 'Not included'}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-3 mt-3 text-xs">
                                    {fareDetails.mealIncluded && (
                                        <span className="flex items-center gap-1 text-gray-600">
                                            <Utensils className="w-3 h-3" /> Meal included
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1 text-gray-600">
                                        <Users className="w-3 h-3" /> {fareDetails.seatsRemaining} seats left
                                    </span>
                                    <span className="flex items-center gap-1 text-gray-600">
                                        <CreditCard className="w-3 h-3" /> {fareDetails.bookingClass}
                                    </span>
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
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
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

                {/* Route Summary Bar */}
                {fromLocation && toLocation && (
                    <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                                <span className="font-semibold">{fromLocation.city}</span>
                                <span className="text-gray-400">({fromLocation.code})</span>
                                <ArrowRight className="w-4 h-4 text-gray-400" />
                                <span className="font-semibold">{toLocation.city}</span>
                                <span className="text-gray-400">({toLocation.code})</span>
                                <span className="ml-2 text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full">
                                    {travelDates?.departure ? formatDate(travelDates.departure) : ''}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="font-semibold">{toLocation.city}</span>
                                <span className="text-gray-400">({toLocation.code})</span>
                                <ArrowRight className="w-4 h-4 text-gray-400" />
                                <span className="font-semibold">{fromLocation.city}</span>
                                <span className="text-gray-400">({fromLocation.code})</span>
                                <span className="ml-2 text-xs bg-green-50 text-green-600 px-2 py-1 rounded-full">
                                    {travelDates?.return ? formatDate(travelDates.return) : ''}
                                </span>
                            </div>
                        </div>
                    </div>
                )}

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
                <div className="overflow-y-auto p-6" style={{ maxHeight: 'calc(90vh - 200px)' }}>
                    {/* Departure Flight Section */}
                    {activeFlightTab === 'departure' && (
                        <div className="space-y-6">
                            {/* Departure Flight Summary - Collapsible */}
                            <div
                                className="border border-gray-200 rounded-lg overflow-hidden cursor-pointer"
                                onClick={() => toggleSection('departure-summary')}
                            >
                                <div className="bg-gray-50 px-4 py-3 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Plane className="w-4 h-4 text-blue-600" />
                                        <span className="font-medium text-gray-900">Departure Flight Summary</span>
                                    </div>
                                    {isSectionExpanded('departure-summary') ?
                                        <ChevronUp className="w-4 h-4 text-gray-500" /> :
                                        <ChevronDown className="w-4 h-4 text-gray-500" />
                                    }
                                </div>
                                {isSectionExpanded('departure-summary') && (
                                    <div className="p-4">
                                        {renderFlightSummary(departureData, 'departure')}
                                    </div>
                                )}
                            </div>

                            {/* Departure Fare Options */}
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                    <CreditCard className="w-4 h-4 text-blue-600" />
                                    Select Departure Fare
                                </h3>
                                {renderFareOptions(departureFareOptions, 'departure')}
                            </div>
                        </div>
                    )}

                    {/* Return Flight Section */}
                    {activeFlightTab === 'return' && (
                        <div className="space-y-6">
                            {/* Return Flight Summary - Collapsible */}
                            <div
                                className="border border-gray-200 rounded-lg overflow-hidden cursor-pointer"
                                onClick={() => toggleSection('return-summary')}
                            >
                                <div className="bg-gray-50 px-4 py-3 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Plane className="w-4 h-4 text-green-600" />
                                        <span className="font-medium text-gray-900">Return Flight Summary</span>
                                    </div>
                                    {isSectionExpanded('return-summary') ?
                                        <ChevronUp className="w-4 h-4 text-gray-500" /> :
                                        <ChevronDown className="w-4 h-4 text-gray-500" />
                                    }
                                </div>
                                {isSectionExpanded('return-summary') && (
                                    <div className="p-4">
                                        {renderFlightSummary(returnData, 'return')}
                                    </div>
                                )}
                            </div>

                            {/* Return Fare Options */}
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                    <CreditCard className="w-4 h-4 text-green-600" />
                                    Select Return Fare
                                </h3>
                                {renderFareOptions(returnFareOptions, 'return')}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer with Total and Actions */}
                <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4">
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
        </div>
    );
}