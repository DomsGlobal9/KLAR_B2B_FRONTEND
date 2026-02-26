// MultiFareDetailsCard.tsx
import React, { useState } from 'react';
import {
    X, Plane, Clock, MapPin, Luggage, Briefcase,
    Users, CreditCard, Check, ArrowRight, Utensils,
    Info, AlertCircle
} from 'lucide-react';

interface MultiFareDetailsCardProps {
    isOpen: boolean;
    onClose: () => void;
    flightDetails: any; // The response from getFlightDetailsBySegmentId
    segmentId: string;
    onConfirm: (selectedFareId: string, fareDetails: any) => void;
    fromLocation?: { code: string; city: string };
    toLocation?: { code: string; city: string };
    travelDate?: string;
}

export default function MultiFareDetailsCard({
    isOpen,
    onClose,
    flightDetails,
    segmentId,
    onConfirm,
    fromLocation,
    toLocation,
    travelDate
}: MultiFareDetailsCardProps) {
    const [selectedFareId, setSelectedFareId] = useState<string | null>(null);

    if (!isOpen) return null;
    if (!flightDetails?.data) return null;

    const flightData = flightDetails.data;
    const fareOptions = flightData.fareOptions || [];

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
            const date = new Date(parseInt(year as string), parseInt(month as string) - 1, parseInt(day as string));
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
            currency: 'INR',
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

        // Check if fare has the ADULT fare component structure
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

        // Alternative structure if ADULT is not present
        if (fare.fC) {
            return {
                baseFare: fare.fC.BF || 0,
                taxesAndFees: fare.fC.TAF || 0,
                totalFare: fare.fC.TF || (fare.fC.BF + fare.fC.TAF) || 0,
                baggage: fare.bI || null,
                cabinClass: fare.cc || 'ECONOMY',
                fareBasis: fare.fB || 'N/A',
                isRefundable: fare.rT === 1,
                bookingClass: fare.cB || 'N/A',
                seatsRemaining: fare.sR || 0,
                mealIncluded: fare.mI || false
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
        switch (fareIdentifier?.toUpperCase()) {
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
    const handleFareSelect = (fareId: string) => {
        setSelectedFareId(fareId);
    };

    /**
     * Handle confirm selection
     */
    const handleConfirm = () => {
        if (selectedFareId) {
            const selectedFare = fareOptions.find((f: any) => f.id === selectedFareId);
            onConfirm(selectedFareId, selectedFare);
        }
    };

    // Render flight summary
    const renderFlightSummary = () => {
        const { departure, arrival, airlines, totalDuration, totalStops } = flightData;

        return (
            <div className="bg-gradient-to-r from-blue-50 to-white p-4 rounded-lg border border-blue-100 mb-6">
                <div className="flex items-center gap-2 mb-3">
                    <Plane className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                        FLIGHT DETAILS
                    </span>
                    {travelDate && (
                        <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                            {formatDate(travelDate)}
                        </span>
                    )}
                </div>

                <div className="flex items-center justify-between">
                    {/* Departure */}
                    <div className="text-center min-w-[100px]">
                        <p className="text-2xl font-bold text-gray-900">{formatTime(departure?.time)}</p>
                        <p className="font-semibold text-gray-700">{departure?.airportCode}</p>
                        <p className="text-xs text-gray-500">{departure?.airportName?.split(' ').slice(0, 2).join(' ') || ''}</p>
                        {departure?.terminal && (
                            <p className="text-xs text-gray-400 mt-1">Terminal {departure.terminal}</p>
                        )}
                    </div>

                    {/* Duration & Route */}
                    <div className="flex-1 px-4">
                        <div className="relative">
                            <div className="border-t-2 border-gray-300 border-dashed"></div>
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-3 py-1 rounded-full text-xs font-medium text-gray-600 border border-gray-200 shadow-sm">
                                {formatDuration(totalDuration)} • {totalStops === 0 ? 'Non-stop' : `${totalStops} stop${totalStops > 1 ? 's' : ''}`}
                            </div>
                        </div>
                    </div>

                    {/* Arrival */}
                    <div className="text-center min-w-[100px]">
                        <p className="text-2xl font-bold text-gray-900">{formatTime(arrival?.time)}</p>
                        <p className="font-semibold text-gray-700">{arrival?.airportCode}</p>
                        <p className="text-xs text-gray-500">{arrival?.airportName?.split(' ').slice(0, 2).join(' ') || ''}</p>
                    </div>
                </div>

                {airlines && airlines.length > 0 && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 border-t border-gray-100 pt-3">
                        <span className="font-medium">{airlines[0].name}</span>
                        <span>•</span>
                        <span>Flight: {flightData.flightNumbers?.join(', ')}</span>
                    </div>
                )}
            </div>
        );
    };

    // Render fare options in 2-card grid
    const renderFareOptions = () => {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fareOptions.map((fareOption: any, index: number) => {
                    const fareDetails = extractFareDetails(fareOption);
                    const badgeColor = getFareBadgeColor(fareOption.fareIdentifier);
                    const isSelected = selectedFareId === fareOption.id;

                    return (
                        <div
                            key={fareOption.id || index}
                            onClick={() => handleFareSelect(fareOption.id)}
                            className={`
                border-2 rounded-xl overflow-hidden cursor-pointer transition-all
                ${isSelected
                                    ? 'border-blue-500 bg-blue-50 shadow-md transform scale-[1.02]'
                                    : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
                                }
              `}
                        >
                            <div className="p-5">
                                {/* Header with Badge and Selection Indicator */}
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2 flex-wrap">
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
                                            <Check className="w-4 h-4" />
                                        </span>
                                    )}
                                </div>

                                {/* Price */}
                                <div className="text-center mb-4">
                                    <p className="text-xs text-gray-500">Total Fare</p>
                                    <p className="text-3xl font-bold text-blue-600">
                                        {formatCurrency(fareDetails.totalFare)}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Base: {formatCurrency(fareDetails.baseFare)} + Taxes: {formatCurrency(fareDetails.taxesAndFees)}
                                    </p>
                                </div>

                                {/* Key Features */}
                                <div className="space-y-3 mb-4">
                                    {/* Baggage - Check-in */}
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500 flex items-center gap-1.5">
                                            <Luggage className="w-4 h-4" /> Check-in
                                        </span>
                                        <span className="font-medium">{fareDetails.baggage?.iB || 'Not included'}</span>
                                    </div>

                                    {/* Baggage - Cabin */}
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500 flex items-center gap-1.5">
                                            <Briefcase className="w-4 h-4" /> Cabin
                                        </span>
                                        <span className="font-medium">{fareDetails.baggage?.cB || '7 Kg'}</span>
                                    </div>

                                    {/* Meal */}
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500 flex items-center gap-1.5">
                                            <Utensils className="w-4 h-4" /> Meal
                                        </span>
                                        <span className="font-medium">{fareDetails.mealIncluded ? 'Included' : 'Not included'}</span>
                                    </div>

                                    {/* Seats Available */}
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500 flex items-center gap-1.5">
                                            <Users className="w-4 h-4" /> Seats left
                                        </span>
                                        <span className="font-medium">{fareDetails.seatsRemaining || '9+'}</span>
                                    </div>
                                </div>

                                {/* Additional Info */}
                                <div className="mt-4 pt-3 border-t border-gray-100">
                                    <div className="flex justify-between text-xs text-gray-500">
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

    // Calculate selected fare total
    const getSelectedFareTotal = () => {
        if (!selectedFareId) return 0;
        const selectedFare = fareOptions.find((f: any) => f.id === selectedFareId);
        if (!selectedFare) return 0;
        const details = extractFareDetails(selectedFare);
        return details.totalFare;
    };

    const selectedFareTotal = getSelectedFareTotal();

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Select Fare Option</h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Choose the fare that best suits your needs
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
                        <div className="mt-3 flex items-center gap-2 text-sm bg-gray-50 p-3 rounded-lg">
                            <span className="font-semibold">{fromLocation.city}</span>
                            <span className="text-gray-400">({fromLocation.code})</span>
                            <ArrowRight className="w-3 h-3 text-gray-400" />
                            <span className="font-semibold">{toLocation.city}</span>
                            <span className="text-gray-400">({toLocation.code})</span>
                            {travelDate && (
                                <span className="ml-2 text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                                    {formatDate(travelDate)}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="overflow-y-auto p-6" style={{ maxHeight: 'calc(90vh - 250px)' }}>
                    {/* Flight Summary */}
                    {renderFlightSummary()}

                    {/* Fare Options */}
                    <div className="mt-6">
                        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <CreditCard className="w-5 h-5 text-blue-600" />
                            Available Fare Options ({fareOptions.length})
                        </h3>
                        {renderFareOptions()}
                    </div>
                </div>

                {/* Footer with Total and Actions */}
                <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-2">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Total Fare</p>
                            <div className="flex items-baseline gap-3">
                                <span className="text-3xl font-bold text-gray-900">
                                    {formatCurrency(selectedFareTotal)}
                                </span>
                                <span className="text-sm text-gray-500">per adult</span>
                            </div>
                            {!selectedFareId && (
                                <div className="flex items-center gap-1 mt-2 text-xs text-amber-600">
                                    <Info className="w-3 h-3" />
                                    <span>Please select a fare to continue</span>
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
                                disabled={!selectedFareId}
                                className={`
                  px-8 py-2.5 rounded-lg font-semibold transition-all
                  ${selectedFareId
                                        ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
                                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    }
                `}
                            >
                                Confirm Fare
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}