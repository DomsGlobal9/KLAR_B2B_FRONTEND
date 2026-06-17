import { Plane, Loader2, AlertCircle, Clock } from 'lucide-react';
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

// Helper functions
const formatTime = (time: string) => {
    if (!time) return '--:--';
    try {
        const [hours = 0, minutes = 0] = time.split(':').map(Number);
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const hours12 = hours % 12 || 12;
        return `${hours12}:${minutes.toString().padStart(2, '0')}${ampm}`;
    } catch {
        return time;
    }
};

const formatDuration = (duration: string) => {
    if (!duration) return 'N/A';
    return duration;
};

const getStopDisplay = (stops: number, stopsText: string) => {
    if (stops === 0) return 'Non-stop';
    if (stops === 1) return '1 Stop';
    return `${stops} Stops`;
};

const getCabinClassDisplay = (cabinClass?: string) => {
    if (!cabinClass) return 'Economy';
    const classMap: Record<string, string> = {
        'ECONOMY': 'Economy',
        'PREMIUM_ECONOMY': 'Premium Economy',
        'BUSINESS': 'Business',
        'FIRST': 'First Class'
    };
    return classMap[cabinClass] || cabinClass.charAt(0) + cabinClass.slice(1).toLowerCase();
};

/**
 * Sub-components
 */
interface AirlineInfoProps {
    airlineCode: string;
    airlineName: string;
    flightNumber: string;
    cabinClass?: string;
}

const AirlineInfo = ({ airlineCode, airlineName, flightNumber, cabinClass }: AirlineInfoProps) => {
    const airlineLogo = airlineCode ? `/airline-logos/${airlineCode}.png` : null;
    const cabinClassDisplay = getCabinClassDisplay(cabinClass);

    return (
        <div className="flex items-center gap-4">
            <div className="w-12 h-12 flex items-center justify-center flex-shrink-0">
                {airlineLogo ? (
                    <img
                        src={airlineLogo}
                        alt={airlineName}
                        className="w-10 h-10 object-contain"
                        onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.parentElement!.innerHTML =
                                `<span className="text-lg font-bold text-blue-600">${airlineCode || airlineName?.substring(0, 2)}</span>`;
                        }}
                    />
                ) : (
                    <span className="text-lg font-bold text-blue-600">
                        {airlineCode || airlineName?.substring(0, 2) || 'NA'}
                    </span>
                )}
            </div>
            <div className="flex flex-col gap-0.5">
                <p className="font-semibold text-sm">{airlineName || 'N/A'}</p>
                <p className="text-xs text-gray-500">{flightNumber || 'N/A'}</p>
                <p className="text-xs text-gray-500">{cabinClassDisplay}</p>
            </div>
        </div>
    );
};

interface FlightPointProps {
    time: string;
    airportCode: string;
    city: string;
}

const FlightPoint = ({ time, airportCode, city }: FlightPointProps) => {
    return (
        <div className="text-center">
            <p className="text-lg font-bold">{airportCode || 'N/A'}</p>
            <p className="text-sm font-medium">{formatTime(time)}</p>
            <p className="text-xs text-gray-500">{city || 'N/A'}</p>
        </div>
    );
};

interface DurationStopsProps {
    duration: string;
    stops: number;
    stopsText: string;
}

const DurationStops = ({ duration, stops, stopsText }: DurationStopsProps) => {
    const stopDisplay = getStopDisplay(stops, stopsText);

    return (
        <div className="flex flex-col items-center">
            <div className="relative w-full flex items-center justify-center px-2">
                <div className="w-full border-t-2 border-gray-300 border-dashed"></div>
                <div className="absolute bg-white px-2 flex items-center gap-1 text-xs text-gray-600 whitespace-nowrap">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatDuration(duration)}</span>
                </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">{stopDisplay}</p>
        </div>
    );
};

interface PriceActionProps {
    totalPrice: number;
    isLoading: boolean;
    isFareSelected: boolean;
    onSelect: () => void;
    fareSelectionError?: string | null;
}

const PriceAction = ({ totalPrice, isLoading, isFareSelected, onSelect, fareSelectionError }: PriceActionProps) => {
    return (
        <div className="flex flex-col items-end gap-2">
            <div className="text-right">
                <p className="text-xl font-bold text-black">₹ {totalPrice?.toFixed(0) || '0'}</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-wide">Total for both flights</p>
            </div>
            <div className="flex flex-col items-end gap-1 w-full">
                {fareSelectionError && (
                    <div className="text-red-600 text-xs flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{fareSelectionError}</span>
                    </div>
                )}
                <button
                    onClick={onSelect}
                    disabled={isLoading}
                    className={`bg-blue-950 text-white px-8 py-1.5 rounded text-sm font-medium hover:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto ${isFareSelected ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-950 hover:bg-blue-800'
                        }`}
                >
                    {isLoading ? (
                        <div className="flex items-center justify-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Loading...</span>
                        </div>
                    ) : (
                        isFareSelected ? 'Fare Selected ✓' : 'Select Fare'
                    )}
                </button>
            </div>
        </div>
    );
};

interface FooterInfoProps {
    onViewDetails?: () => void;
}

const FooterInfo = ({ onViewDetails }: FooterInfoProps) => {
    return (
        <div className="mt-2 pb-2 pt-2 px-4 -mx-4 border-t border-amber-200/60 flex items-center justify-between text-xs bg-gradient-to-r from-rose-50 to-amber-100">
            <div className="flex items-center gap-4">
                <span className="text-green-600 font-medium">REFUNDABLE</span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">15 KG / 7 KG</span>
            </div>

            <button
                onClick={onViewDetails}
                className="text-blue-600 hover:text-blue-800 hover:underline font-medium"
            >
                Flight Details
            </button>
        </div>
    );
};

/**
 * Main Component
 */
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
        airlineName: typeof onward.airline === 'string' ? onward.airline : onward.airline?.name || 'Unknown Airline',
        flightNumber: onward.flightNumber || 'Unknown',
        departureTime: onward.departure?.time || '--:--',
        departureAirportCode: onward.departure?.airportCode || 'Unknown',
        departureCity: onward.departure?.city || onward.departure?.airport || 'Unknown',
        arrivalTime: onward.arrival?.time || '--:--',
        arrivalAirportCode: onward.arrival?.airportCode || 'Unknown',
        arrivalCity: onward.arrival?.city || onward.arrival?.airport || 'Unknown',
        duration: String(onward.duration || 'Unknown'),
        stops: onward.stops ?? 0,
        stopsText: onward.stops === 0 ? 'Non-stop' : `${onward.stops} Stop${onward.stops > 1 ? 's' : ''}`
    };

    // Create display data object for return flight
    const returnDisplayData: DisplayFlightData = {
        airlineCode: returnFlight.airlineCode || 'Unknown',
        airlineName: typeof returnFlight.airline === 'string' ? returnFlight.airline : returnFlight.airline?.name || 'Unknown Airline',
        flightNumber: returnFlight.flightNumber || 'Unknown',
        departureTime: returnFlight.departure?.time || '--:--',
        departureAirportCode: returnFlight.departure?.airportCode || 'Unknown',
        departureCity: returnFlight.departure?.city || returnFlight.departure?.airport || 'Unknown',
        arrivalTime: returnFlight.arrival?.time || '--:--',
        arrivalAirportCode: returnFlight.arrival?.airportCode || 'Unknown',
        arrivalCity: returnFlight.arrival?.city || returnFlight.arrival?.airport || 'Unknown',
        duration: String(returnFlight.duration || 'Unknown'),
        stops: returnFlight.stops ?? 0,
        stopsText: returnFlight.stops === 0 ? 'Non-stop' : `${returnFlight.stops} Stop${returnFlight.stops > 1 ? 's' : ''}`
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

    const handleViewDetails = () => {
        // Handle flight details view
        console.log('View flight details');
    };

    const isFareSelected = !!selectedFareId;

    return (
        <>
            <div className="bg-white border border-2 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 border border-gray-100 overflow-hidden">
                <div className="p-4 pb-0">
                    {/* Round Trip Badge */}
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-500">Round Trip</span>
                            <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                                Best Price
                            </span>
                        </div>
                    </div>

                    {/* Onward Flight */}
                    <div className="flex items-center justify-between gap-4">
                        {/* Airline Info */}
                        <div className="flex-1">
                            <AirlineInfo
                                airlineCode={onwardDisplayData.airlineCode}
                                airlineName={onwardDisplayData.airlineName}
                                flightNumber={onwardDisplayData.flightNumber}
                            />
                        </div>

                        {/* Departure */}
                        <div className="flex-1">
                            <FlightPoint
                                time={onwardDisplayData.departureTime}
                                airportCode={onwardDisplayData.departureAirportCode}
                                city={onwardDisplayData.departureCity}
                            />
                        </div>

                        {/* Duration & Stops */}
                        <div className="flex-[1.5]">
                            <DurationStops
                                duration={onwardDisplayData.duration}
                                stops={onwardDisplayData.stops}
                                stopsText={onwardDisplayData.stopsText}
                            />
                        </div>

                        {/* Arrival */}
                        <div className="flex-1">
                            <FlightPoint
                                time={onwardDisplayData.arrivalTime}
                                airportCode={onwardDisplayData.arrivalAirportCode}
                                city={onwardDisplayData.arrivalCity}
                            />
                        </div>

                        {/* Price & Action */}
                        <div className="flex-1 flex justify-end">
                            <PriceAction
                                totalPrice={comboFlight.totalPrice || 0}
                                isLoading={isLoadingFare}
                                isFareSelected={isFareSelected}
                                onSelect={handleSelectClick}
                                fareSelectionError={fareSelectionError}
                            />
                        </div>
                    </div>

                    {/* Return Flight */}
                    <div className="mt-6 pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-between gap-4">
                            {/* Airline Info */}
                            <div className="flex-1">
                                <AirlineInfo
                                    airlineCode={returnDisplayData.airlineCode}
                                    airlineName={returnDisplayData.airlineName}
                                    flightNumber={returnDisplayData.flightNumber}
                                />
                            </div>

                            {/* Departure */}
                            <div className="flex-1">
                                <FlightPoint
                                    time={returnDisplayData.departureTime}
                                    airportCode={returnDisplayData.departureAirportCode}
                                    city={returnDisplayData.departureCity}
                                />
                            </div>

                            {/* Duration & Stops */}
                            <div className="flex-[1.5]">
                                <DurationStops
                                    duration={returnDisplayData.duration}
                                    stops={returnDisplayData.stops}
                                    stopsText={returnDisplayData.stopsText}
                                />
                            </div>

                            {/* Arrival */}
                            <div className="flex-1">
                                <FlightPoint
                                    time={returnDisplayData.arrivalTime}
                                    airportCode={returnDisplayData.arrivalAirportCode}
                                    city={returnDisplayData.arrivalCity}
                                />
                            </div>

                            {/* Empty space for alignment */}
                            <div className="flex-1 flex justify-end">
                                {/* Return flight label */}
                                <div className="text-right">
                                    <span className="text-xs font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full">
                                        Return
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer with Refundable Row */}
                    <FooterInfo onViewDetails={handleViewDetails} />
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