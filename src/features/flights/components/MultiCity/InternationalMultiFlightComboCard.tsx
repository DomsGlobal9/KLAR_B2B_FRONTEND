import { Plane, Loader2, AlertCircle, ChevronDown } from 'lucide-react';
import { InternationalItinerary, InternationalFlightLeg } from '../../types/types.multiCityFlight';
import { useState } from 'react';
import { getMultiCityFareDetails } from '@/api/flightService.api';
import InternationalMultiFareDetailsCard from './InternationalMultiFareDetailsCard';

interface InternationalMultiFlightComboCardProps {
    itinerary: InternationalItinerary;
    isSelected: boolean;
    onSelect: () => void;
    onDeselect: () => void;
    onFareRuleLoaded?: (fareRuleData: any, flightType: string, fareId: string) => void;
    isReturnFlightSearch?: boolean;
}

export default function InternationalMultiFlightComboCard({
    itinerary,
    isSelected,
    onSelect,
    onDeselect,
    onFareRuleLoaded
}: InternationalMultiFlightComboCardProps) {
    const [showFareDetailsPopup, setShowFareDetailsPopup] = useState(false);
    const [flightDetailsData, setFlightDetailsData] = useState<any>(null);
    const [isLoadingFareOptions, setIsLoadingFareOptions] = useState(false);
    const [fareSelectionError, setFareSelectionError] = useState<string | null>(null);
    const [selectedLegIndex, setSelectedLegIndex] = useState<number>(0);

    const { itineraryKey, totalPrice, legs } = itinerary;

    const getStopsText = (stops: number) => {
        if (stops === 0) return 'Non-stop';
        if (stops === 1) return '1 Stop';
        return `${stops} Stops`;
    };

    const getAirlineLogo = (airlineCode: string) => {
        if (!airlineCode) return null;
        return `/airline-logos/${airlineCode}.png`;
    };

    const formatDate = (dateStr: string) => {
        if (!dateStr) return 'N/A';
        const parts = dateStr.split('-');
        if (parts.length === 3) {
            return `${parts[0]} ${parts[1]} ${parts[2]}`;
        }
        return dateStr;
    };

    const FlightLegCard = ({ leg, isLast }: { leg: InternationalFlightLeg; legIndex: number; isLast: boolean }) => {
        const [isExpanded, setIsExpanded] = useState(false);
        const airlineLogo = getAirlineLogo(leg.airlineCode);
        const duration = leg.duration;
        const stops = leg.stops;
        const hasMultipleSegments = leg.flightKey.split('-').length > 2;

        return (
            <div className={`border-b ${isLast ? 'border-b-0' : 'border-gray-100'} last:border-b-0`}>
                <div
                    className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center">
                                {airlineLogo ? (
                                    <img src={airlineLogo} alt={leg.airlineCode} className="w-6 h-6 object-contain" />
                                ) : (
                                    <Plane className="w-5 h-5 text-blue-600" />
                                )}
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900">
                                    {leg.airline} • {leg.flightNumber}
                                </p>
                                <p className="text-xs text-gray-500">{leg.cabinClass}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-semibold text-gray-900">₹ {leg.price.toLocaleString()}</p>
                            <p className="text-xs text-gray-400">per adult</p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="text-lg font-bold text-gray-900">{leg.from.time}</p>
                            <p className="text-sm text-gray-600">{leg.from.airportCode}</p>
                            <p className="text-xs text-gray-500">{formatDate(leg.from.date)}</p>
                        </div>

                        <div className="flex flex-col items-center px-4">
                            <p className="text-xs text-gray-500">{duration}</p>
                            <div className="relative w-20 my-1">
                                <div className="w-full h-px bg-gray-300" />
                                <div className="absolute -top-1.5 left-1/2 transform -translate-x-1/2">
                                    <Plane className="w-2.5 h-2.5 text-gray-400 transform rotate-90" />
                                </div>
                            </div>
                            <p className="text-xs text-blue-600 font-medium">{getStopsText(stops)}</p>
                        </div>

                        <div className="flex-1 text-right">
                            <p className="text-lg font-bold text-gray-900">{leg.to.time}</p>
                            <p className="text-sm text-gray-600">{leg.to.airportCode}</p>
                            <p className="text-xs text-gray-500">{formatDate(leg.to.date)}</p>
                        </div>
                    </div>

                    {hasMultipleSegments && (
                        <div className="mt-3 flex items-center justify-center gap-1 text-xs text-gray-500">
                            <span>{leg.flightKey.split('-').length} segments</span>
                            <ChevronDown className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        </div>
                    )}
                </div>

                {isExpanded && hasMultipleSegments && (
                    <div className="bg-gray-50 p-4 border-t border-gray-100">
                        <p className="text-xs font-semibold text-gray-600 mb-2">Flight Segments:</p>
                        <div className="space-y-2">
                            {leg.flightKey.split('-').map((segment, idx) => (
                                <div key={idx} className="text-xs text-gray-600">
                                    Segment {idx + 1}: {segment}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const handleSelectClick = async () => {
        if (isSelected) {
            onDeselect();
            setShowFareDetailsPopup(false);
            setFlightDetailsData(null);
            setFareSelectionError(null);
        } else {
            await loadFareDetailsForLeg(0);
        }
    };

    const loadFareDetailsForLeg = async (legIndex: number) => {
        setIsLoadingFareOptions(true);
        setFareSelectionError(null);
        setSelectedLegIndex(legIndex);

        try {
            const sessionId = sessionStorage.getItem('multiCitySessionId');
            const leg = legs[legIndex];

            if (!sessionId || !leg) {
                setFareSelectionError('Flight information missing');
                onDeselect();
                return;
            }

            const legIndices = legs.map((_, idx) => idx);

            const fareDetailsResponse = await getMultiCityFareDetails({
                sessionId,
                legIndex: legIndices,
                flightKey: leg.flightKey
            });

            if (fareDetailsResponse?.success !== false && fareDetailsResponse?.data) {
                setFlightDetailsData({
                    data: fareDetailsResponse.data,
                    flightType: 'multiCity',
                    flight: leg,
                    itinerary: itinerary
                });
                setShowFareDetailsPopup(true);
                // Don't call onSelect yet - wait for fare confirmation
            } else {
                setFareSelectionError(
                    fareDetailsResponse?.message || 'Unable to load fare details. Please try again.'
                );
                onDeselect();
            }
        } catch (error: any) {
            console.error('Error loading fare details:', error);
            setFareSelectionError('Flight not found, search another.');
            onDeselect();
        } finally {
            setIsLoadingFareOptions(false);
        }
    };

    const handleClosePopup = () => {
        setShowFareDetailsPopup(false);
        setFlightDetailsData(null);
        setFareSelectionError(null);
    };

    const handleConfirmFare = (selectedFareId: string, selectedFareDetails: any) => {
        // Store the selected fare in sessionStorage
        const fromCode = legs[0]?.from?.airportCode || '';
        const toCode = legs[0]?.to?.airportCode || '';
        const fromCity = legs[0]?.from?.city || '';
        const toCity = legs[0]?.to?.city || '';

        const selection = {
            fromLocation: { code: fromCode, city: fromCity },
            toLocation: { code: toCode, city: toCity },
            selectedFareId: selectedFareId,
            fareType: selectedFareDetails?.FareIdentifierType || 'STANDARD',
            totalFare: selectedFareDetails?.FareDetails?.AdultFare?.FareComponents?.TotalFare || totalPrice,
            currency: 'INR',
            itinerary: itinerary,
            selectedFareDetails: selectedFareDetails
        };

        // Get existing selections
        const existingSelections = sessionStorage.getItem('selectedMultiCityFares');
        let selections = existingSelections ? JSON.parse(existingSelections) : [];

        // Remove any existing selection for this route
        selections = selections.filter((s: any) =>
            !(s.fromLocation?.code === fromCode && s.toLocation?.code === toCode)
        );

        selections.push(selection);

        // Store back to sessionStorage
        sessionStorage.setItem('selectedMultiCityFares', JSON.stringify(selections));

        // Store just the fare IDs
        const fareIds = selections.map((s: any) => s.selectedFareId);
        sessionStorage.setItem('selectedFareIds', JSON.stringify(fareIds));

        // Dispatch event to notify other components
        window.dispatchEvent(new Event('selectedFaresUpdated'));
        window.dispatchEvent(new CustomEvent('fareIdsUpdated', { detail: fareIds }));

        if (onFareRuleLoaded) {
            onFareRuleLoaded(selectedFareDetails, 'multiCity', selectedFareId);
        }

        // Now call onSelect to mark as selected
        onSelect();
        setShowFareDetailsPopup(false);
        setFlightDetailsData(null);
    };

    return (
        <>
            <div
                className={`bg-white rounded-lg border transition-all duration-200 hover:shadow-md ${isSelected ? 'border-blue-500 shadow-md' : 'border-gray-200 hover:border-gray-300'
                    }`}
            >
                <div className="border-b border-gray-100">
                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded">
                                {legs.length} Leg{legs.length > 1 ? 's' : ''}
                            </span>
                            <span className="text-xs text-gray-500">Itinerary: {itineraryKey}</span>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold text-gray-900">₹ {totalPrice.toLocaleString()}</p>
                            <p className="text-xs text-gray-500">Total for all passengers</p>
                        </div>
                    </div>
                </div>

                <div className="divide-y divide-gray-100">
                    {legs.map((leg, index) => (
                        <FlightLegCard
                            key={`${leg.flightKey}-${index}`}
                            leg={leg}
                            legIndex={index}
                            isLast={index === legs.length - 1}
                        />
                    ))}
                </div>

                {fareSelectionError && (
                    <div className="px-4 pb-2">
                        <div className="bg-red-50 text-red-600 text-xs p-2 rounded-lg flex items-center gap-2">
                            <AlertCircle className="w-3 h-3" />
                            <span>{fareSelectionError}</span>
                        </div>
                    </div>
                )}

                <div className="p-4 pt-2">
                    <button
                        onClick={handleSelectClick}
                        disabled={isLoadingFareOptions}
                        className={`w-full py-2.5 rounded-lg font-medium text-sm transition-all ${isSelected
                            ? 'bg-gray-900 text-white hover:bg-gray-800'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                            } ${isLoadingFareOptions ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {isLoadingFareOptions ? (
                            <div className="flex items-center justify-center gap-2">
                                <Loader2 className="w-4 h-4 text-white animate-spin" />
                                <span>Loading Fare Options...</span>
                            </div>
                        ) : (
                            isSelected ? 'Selected' : 'Select Itinerary'
                        )}
                    </button>
                </div>
            </div>

            {showFareDetailsPopup && flightDetailsData && (
                <InternationalMultiFareDetailsCard
                    isOpen={showFareDetailsPopup}
                    onClose={handleClosePopup}
                    flightDetails={flightDetailsData}
                    onConfirm={handleConfirmFare}
                    fromLocation={{
                        code: legs[0]?.from?.airportCode || '',
                        city: legs[0]?.from?.city || ''
                    }}
                    toLocation={{
                        code: legs[0]?.to?.airportCode || '',
                        city: legs[0]?.to?.city || ''
                    }}
                />
            )}
        </>
    );
}