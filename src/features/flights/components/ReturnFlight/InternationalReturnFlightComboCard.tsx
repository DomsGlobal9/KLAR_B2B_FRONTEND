import { Plane, Loader2, AlertCircle } from 'lucide-react';
import { PairedFlight } from '../../types/types.returnFlight';
import { useState } from 'react';
import { getReturnFareDetails } from '@/api/flightService.api';
import InternationalReturnFlightFareDetailsCard from './InternationalReturnFlightFareDetailsCard';

interface InternationalReturnFlightComboCardProps {
    comboFlight: PairedFlight;
    isSelected: boolean;
    onSelect: () => void;
    onDeselect: () => void;
    onwardFareRuleLoaded?: ((fareRuleData: any, flightType: string, fareId: string) => void) | undefined;
    returnFareRuleLoaded?: ((fareRuleData: any, flightType: string, fareId: string) => void) | undefined;
    isReturnFlightSearch?: boolean;
}

interface DisplayFlightData {
    airlineCode: string;
    airlineName: string;
    flightNumber: string;
    departureTime: string;
    departureAirportCode: string;
    departureCity: string;
    arrivalTime: string;
    arrivalAirportCode: string;
    arrivalCity: string;
    duration: string;
    stops: number;
    stopsText: string;
}

export default function InternationalReturnFlightComboCard({
    comboFlight,
    isSelected,
    onSelect,
    onDeselect,
    onwardFareRuleLoaded,
    returnFareRuleLoaded,
    isReturnFlightSearch = false
}: InternationalReturnFlightComboCardProps) {
    const [showFareDetails, setShowFareDetails] = useState(false);
    const [flightDetails, setFlightDetails] = useState<any>(null);
    const [isLoadingFare, setIsLoadingFare] = useState(false);
    const [fareSelectionError, setFareSelectionError] = useState<string | null>(null);
    const [selectedFareId, setSelectedFareId] = useState<string | null>(null);

    const onward = comboFlight.onward;
    const returnFlight = comboFlight.return;

    // Create display data object for onward flight
    const onwardDisplayData: DisplayFlightData = {
        airlineCode: onward.airlineCode || 'Unknown',
        airlineName: onward.airline || 'Unknown Airline',
        flightNumber: onward.flightNumber || 'Unknown',
        departureTime: onward.departure?.time || '--:--',
        departureAirportCode: onward.departure?.airportCode || 'Unknown',
        departureCity: onward.departure?.city || onward.departure?.airport || 'Unknown',
        arrivalTime: onward.arrival?.time || '--:--',
        arrivalAirportCode: onward.arrival?.airportCode || 'Unknown',
        arrivalCity: onward.arrival?.city || onward.arrival?.airport || 'Unknown',
        duration: onward.duration || 'Unknown',
        stops: onward.stops ?? 0,
        stopsText: onward.stops === 0 ? 'Non-stop' : `${onward.stops} Stop${onward.stops > 1 ? 's' : ''}`
    };

    // Create display data object for return flight
    const returnDisplayData: DisplayFlightData = {
        airlineCode: returnFlight.airlineCode || 'Unknown',
        airlineName: returnFlight.airline || 'Unknown Airline',
        flightNumber: returnFlight.flightNumber || 'Unknown',
        departureTime: returnFlight.departure?.time || '--:--',
        departureAirportCode: returnFlight.departure?.airportCode || 'Unknown',
        departureCity: returnFlight.departure?.city || returnFlight.departure?.airport || 'Unknown',
        arrivalTime: returnFlight.arrival?.time || '--:--',
        arrivalAirportCode: returnFlight.arrival?.airportCode || 'Unknown',
        arrivalCity: returnFlight.arrival?.city || returnFlight.arrival?.airport || 'Unknown',
        duration: returnFlight.duration || 'Unknown',
        stops: returnFlight.stops ?? 0,
        stopsText: returnFlight.stops === 0 ? 'Non-stop' : `${returnFlight.stops} Stop${returnFlight.stops > 1 ? 's' : ''}`
    };

    const getAirlineLogo = (airlineCode: string) => {
        if (!airlineCode || airlineCode === 'Unknown') return null;
        return `/airline-logos/${airlineCode}.png`;
    };

    const handleSelectClick = async () => {
        if (isSelected && selectedFareId) {
            onDeselect();
            setShowFareDetails(false);
            setFlightDetails(null);
            setSelectedFareId(null);
            setFareSelectionError(null);
            return;
        }

        setFareSelectionError(null);
        setIsLoadingFare(true);

        try {
            const sessionId = sessionStorage.getItem('returnFlightSessionId');
            const onwardFlightKey = onward.segmentId || onward.flightId;

            if (!sessionId || !onwardFlightKey) {
                setFareSelectionError('Flight information missing');
                return;
            }

            const fareDetailsResponse = await getReturnFareDetails({
                sessionId,
                flightKey: onwardFlightKey,
                segment: 'ONWARD'
            });

            if (fareDetailsResponse?.success !== false && fareDetailsResponse?.data) {
                setFlightDetails({
                    data: fareDetailsResponse.data
                });
                setShowFareDetails(true);
                onSelect();
            } else {
                setFareSelectionError(fareDetailsResponse?.message || 'Unable to load fare details. Please try again.');
                onDeselect();
            }
        } catch (error) {
            console.error('Error fetching fare details:', error);
            setFareSelectionError('Unable to load fare options. Please try again.');
            onDeselect();
        } finally {
            setIsLoadingFare(false);
        }
    };

    const handleCloseFareDetails = () => {
        setShowFareDetails(false);
        setFlightDetails(null);
    };

    const handleFareConfirm = (selectedFareId: string, selectedFareDetails: any) => {
        setSelectedFareId(selectedFareId);

        if (onwardFareRuleLoaded) {
            onwardFareRuleLoaded(selectedFareDetails, 'departure', selectedFareId);
        }
        if (returnFareRuleLoaded) {
            returnFareRuleLoaded(selectedFareDetails, 'return', selectedFareId);
        }

        sessionStorage.setItem('selectedRoundTripFareId', selectedFareId);
        sessionStorage.setItem('selectedRoundTripFareData', JSON.stringify({
            fareId: selectedFareId,
            fareDetails: selectedFareDetails,
            flightType: 'roundtrip',
            onwardFlightId: onward.flightId,
            returnFlightId: returnFlight.flightId,
            timestamp: new Date().toISOString()
        }));

        setShowFareDetails(false);
        setFlightDetails(null);
    };

    const onwardAirlineLogo = getAirlineLogo(onwardDisplayData.airlineCode);
    const returnAirlineLogo = getAirlineLogo(returnDisplayData.airlineCode);
    const isFareSelected = !!selectedFareId;

    return (
        <>
            <div
                className={`bg-white rounded-lg border transition-all duration-200 hover:shadow-md ${isSelected && isFareSelected ? 'border-blue-500 shadow-md' : 'border-gray-200 hover:border-gray-300'
                    }`}
            >
                <div className="p-4">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-500">Round Trip</span>
                            <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                                Best Price
                            </span>
                        </div>
                        <div className="text-right">
                            <p className="text-xl font-bold text-gray-900">
                                ₹ {(comboFlight.totalPrice || 0).toLocaleString()}
                            </p>
                            <p className="text-xs text-gray-400">Total for both flights</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {/* Onward Flight */}
                        <div className="flex items-center gap-3">
                            <div className="flex-shrink-0 text-center w-12">
                                <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
                                    {onwardAirlineLogo ? (
                                        <img src={onwardAirlineLogo} alt={onwardDisplayData.airlineName} className="w-5 h-5 object-contain" />
                                    ) : (
                                        <Plane className="w-4 h-4 text-blue-600" />
                                    )}
                                </div>
                                <p className="text-xs font-semibold text-blue-600 mt-0.5">{onwardDisplayData.airlineCode}</p>
                                <p className="text-xs text-gray-500 mt-0.5">{onwardDisplayData.flightNumber}</p>
                            </div>

                            <div className="flex-1">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-lg font-bold text-gray-900">{onwardDisplayData.departureTime}</p>
                                        <p className="text-sm font-medium text-gray-900">{onwardDisplayData.departureAirportCode}</p>
                                        <p className="text-xs text-gray-500">{onwardDisplayData.departureCity}</p>
                                    </div>
                                    <div className="flex flex-col items-center px-3">
                                        <p className="text-xs text-gray-500">{onwardDisplayData.duration}</p>
                                        <div className="relative w-16 my-1">
                                            <div className="w-full h-px bg-gray-300" />
                                            <div className="absolute -top-1.5 left-1/2 transform -translate-x-1/2">
                                                <Plane className="w-2.5 h-2.5 text-gray-400 transform rotate-90" />
                                            </div>
                                        </div>
                                        <p className="text-xs text-blue-600 font-medium">
                                            {onwardDisplayData.stopsText}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg font-bold text-gray-900">{onwardDisplayData.arrivalTime}</p>
                                        <p className="text-sm font-medium text-gray-900">{onwardDisplayData.arrivalAirportCode}</p>
                                        <p className="text-xs text-gray-500">{onwardDisplayData.arrivalCity}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Return Divider */}
                        <div className="flex items-center justify-center">
                            <div className="w-full border-t border-gray-200" />
                            <span className="px-3 text-xs text-gray-400 bg-white">Return</span>
                            <div className="w-full border-t border-gray-200" />
                        </div>

                        {/* Return Flight */}
                        <div className="flex items-center gap-3">
                            <div className="flex-shrink-0 text-center w-12">
                                <div className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                                    {returnAirlineLogo ? (
                                        <img src={returnAirlineLogo} alt={returnDisplayData.airlineName} className="w-5 h-5 object-contain" />
                                    ) : (
                                        <Plane className="w-4 h-4 text-green-600" />
                                    )}
                                </div>
                                <p className="text-xs font-semibold text-green-600 mt-0.5">{returnDisplayData.airlineCode}</p>
                                <p className="text-xs text-gray-500 mt-0.5">{returnDisplayData.flightNumber}</p>
                            </div>

                            <div className="flex-1">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-lg font-bold text-gray-900">{returnDisplayData.departureTime}</p>
                                        <p className="text-sm font-medium text-gray-900">{returnDisplayData.departureAirportCode}</p>
                                        <p className="text-xs text-gray-500">{returnDisplayData.departureCity}</p>
                                    </div>
                                    <div className="flex flex-col items-center px-3">
                                        <p className="text-xs text-gray-500">{returnDisplayData.duration}</p>
                                        <div className="relative w-16 my-1">
                                            <div className="w-full h-px bg-gray-300" />
                                            <div className="absolute -top-1.5 left-1/2 transform -translate-x-1/2">
                                                <Plane className="w-2.5 h-2.5 text-gray-400 transform -rotate-90" />
                                            </div>
                                        </div>
                                        <p className="text-xs text-blue-600 font-medium">
                                            {returnDisplayData.stopsText}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg font-bold text-gray-900">{returnDisplayData.arrivalTime}</p>
                                        <p className="text-sm font-medium text-gray-900">{returnDisplayData.arrivalAirportCode}</p>
                                        <p className="text-xs text-gray-500">{returnDisplayData.arrivalCity}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {fareSelectionError && (
                        <div className="mt-3 p-2 bg-red-50 text-red-600 text-xs rounded-lg flex items-center gap-2">
                            <AlertCircle className="w-3 h-3" />
                            <span>{fareSelectionError}</span>
                        </div>
                    )}

                    <div className="mt-4 pt-3 border-t border-gray-100">
                        <button
                            onClick={handleSelectClick}
                            disabled={isLoadingFare}
                            className={`w-full py-2.5 rounded-lg font-medium text-sm transition-all ${isFareSelected
                                    ? 'bg-green-600 text-white hover:bg-green-700'
                                    : 'bg-blue-600 text-white hover:bg-blue-700'
                                } ${isLoadingFare ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {isLoadingFare ? (
                                <div className="flex items-center justify-center gap-2">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Loading Fare Options...</span>
                                </div>
                            ) : (
                                isFareSelected ? 'Fare Selected ✓' : 'Select Fare'
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {showFareDetails && flightDetails && isReturnFlightSearch && (
                <InternationalReturnFlightFareDetailsCard
                    isOpen={showFareDetails}
                    onClose={handleCloseFareDetails}
                    fareData={flightDetails}
                    flightType="roundtrip"
                    fromLocation={{
                        code: onwardDisplayData.departureAirportCode,
                        city: onwardDisplayData.departureCity
                    }}
                    toLocation={{
                        code: onwardDisplayData.arrivalAirportCode,
                        city: onwardDisplayData.arrivalCity
                    }}
                    travelDate={onward.departure?.date}
                    onConfirm={handleFareConfirm}
                />
            )}
        </>
    );
}