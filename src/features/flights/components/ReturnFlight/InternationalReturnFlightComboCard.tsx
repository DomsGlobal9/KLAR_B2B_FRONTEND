import { Plane, Loader2, AlertCircle } from 'lucide-react';
import { Flight, PairedFlight } from '../../types/types.returnFlight';
import { useState } from 'react';
import ReturnFareDetailsCard from './ReturnFareDetailsCard';
import { getReturnFareDetails } from '@/api/flightService.api';

interface InternationalReturnFlightComboCardProps {
    comboFlight: PairedFlight;
    isSelected: boolean;
    onSelect: () => void;
    onDeselect: () => void;
    onwardFareRuleLoaded: ((fareRuleData: any, flightType: string, fareId: string) => void) | undefined;
    returnFareRuleLoaded: ((fareRuleData: any, flightType: string, fareId: string) => void) | undefined;
    isReturnFlightSearch?: boolean;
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
    const [showFareDetailsPopup, setShowFareDetailsPopup] = useState(false);
    const [flightDetailsData, setFlightDetailsData] = useState<any>(null);
    const [isLoadingFareOptions, setIsLoadingFareOptions] = useState(false);
    const [fareSelectionError, setFareSelectionError] = useState<string | null>(null);
    const [selectedSegment, setSelectedSegment] = useState<'onward' | 'return' | null>(null);

    const { onward, return: returnFlight, totalPrice } = comboFlight;

    const getStopsText = (stops: number) => {
        if (stops === 0) return 'Non-stop';
        if (stops === 1) return '1 Stop';
        return `${stops} Stops`;
    };

    const getAirlineLogo = (airlineCode: string) => {
        if (!airlineCode) return null;
        return `/airline-logos/${airlineCode}.png`;
    };

    const getFormattedDateWithDay = (dateStr: string) => {
        if (!dateStr) return { formattedDate: 'N/A', day: 'N/A' };
        try {
            const parts = dateStr.split('-');
            if (parts.length === 3) {
                const day = parseInt(parts[0] as string);
                const month = parts[1];
                const year = parseInt(parts[2] as string);
                const fullYear = 2000 + year;
                const months: { [key: string]: number } = {
                    'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
                    'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
                };
                const monthNumber = months[month as string] || 0;
                const date = new Date(fullYear, monthNumber, day);
                const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                const dayName = dayNames[date.getDay()];
                const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                const monthName = monthNames[monthNumber];
                return { formattedDate: `${day} ${monthName}`, day: dayName };
            }
        } catch (error) {
            console.error('Error parsing date:', error);
        }
        return { formattedDate: dateStr, day: '' };
    };

    const formatDateDisplay = (dateStr: string, dayStr?: string) => {
        if (!dateStr) return 'N/A';
        if (dayStr) {
            const parts = dateStr.split('-');
            if (parts.length === 3) {
                const dayNum = parts[0];
                const month = parts[1];
                const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                const monthIndex = monthNames.findIndex(m => m === month);
                return `${parseInt(dayNum as string)} ${monthNames[monthIndex]}`;
            }
        }
        const { formattedDate } = getFormattedDateWithDay(dateStr);
        return formattedDate;
    };

    const FlightSegment = ({ flight }: { flight: Flight; type: 'onward' | 'return' }) => {
        const airlineCode = flight.airlineCode || (typeof flight.airline === 'object' ? flight.airline?.code : '') || '';
        const airlineLogo = getAirlineLogo(airlineCode);
        const stops = flight.stops || 0;
        const duration = typeof flight.duration === 'number'
            ? `${Math.floor(flight.duration / 60)}h ${flight.duration % 60}m`
            : flight.duration || '0h 0m';

        return (
            <div className="flex-1 p-3">
                <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 bg-blue-50 rounded-full flex items-center justify-center">
                        {airlineLogo ? (
                            <img src={airlineLogo} alt={airlineCode} className="w-4 h-4 object-contain" />
                        ) : (
                            <Plane className="w-3 h-3 text-blue-600" />
                        )}
                    </div>
                    <div>
                        <p className="font-semibold text-sm text-gray-900">{airlineCode}</p>
                        <p className="text-xs text-gray-500">{flight.flightNumber}</p>
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex-1">
                        <p className="text-base font-bold text-gray-900">{flight.departure?.time || '--:--'}</p>
                        <p className="text-xs text-gray-600">{flight.departure?.airportCode || 'N/A'}</p>
                        <p className="text-xs text-gray-500">
                            {formatDateDisplay(flight.departure?.date || '', flight.departure?.day as string)}
                        </p>
                    </div>

                    <div className="flex flex-col items-center px-2">
                        <p className="text-xs text-gray-500">{duration}</p>
                        <div className="relative w-12 my-1">
                            <div className="w-full h-px bg-gray-300" />
                            <div className="absolute -top-1.5 left-1/2 transform -translate-x-1/2">
                                <Plane className="w-2 h-2 text-gray-400 transform rotate-90" />
                            </div>
                        </div>
                        <p className="text-xs text-blue-600 font-medium">{getStopsText(stops)}</p>
                    </div>

                    <div className="flex-1 text-right">
                        <p className="text-base font-bold text-gray-900">{flight.arrival?.time || '--:--'}</p>
                        <p className="text-xs text-gray-600">{flight.arrival?.airportCode || 'N/A'}</p>
                        <p className="text-xs text-gray-500">
                            {formatDateDisplay(flight.arrival?.date || '', flight.arrival?.day as string)}
                        </p>
                    </div>
                </div>
            </div>
        );
    };

    const handleSelectClick = async () => {
        if (isSelected) {
            onDeselect();
            setShowFareDetailsPopup(false);
            setFlightDetailsData(null);
            setFareSelectionError(null);
            setSelectedSegment(null);
        } else {
            await loadFareDetailsForFlight('onward');
        }
    };

    const loadFareDetailsForFlight = async (segment: 'onward' | 'return') => {
        setIsLoadingFareOptions(true);
        setFareSelectionError(null);
        setSelectedSegment(segment);

        try {
            const sessionId = sessionStorage.getItem('returnFlightSessionId');
            const flight = segment === 'onward' ? onward : returnFlight;
            const flightKey = flight.segmentId || flight.flightId;

            if (!sessionId || !flightKey) {
                setFareSelectionError('Flight information missing');
                onDeselect();
                return;
            }

            const fareDetailsResponse = await getReturnFareDetails({
                sessionId,
                flightKey,
                segment: segment === 'onward' ? 'ONWARD' : 'RETURN'
            });

            if (fareDetailsResponse?.success !== false && fareDetailsResponse?.data) {
                if (segment === 'onward') {
                    setFlightDetailsData({
                        data: fareDetailsResponse.data,
                        flightType: 'onward',
                        flight: onward
                    });
                } else {
                    setFlightDetailsData({
                        data: fareDetailsResponse.data,
                        flightType: 'return',
                        flight: returnFlight
                    });
                }
                setShowFareDetailsPopup(true);
                onSelect();
            } else {
                setFareSelectionError(
                    fareDetailsResponse?.message || 'Unable to load fare details. Please try again.'
                );
                onDeselect();
            }
        } catch {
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
        setSelectedSegment(null);
    };

    const handleConfirmFare = (selectedFareId: string, selectedFareDetails: any) => {
        if (selectedSegment === 'onward' && onwardFareRuleLoaded) {
            onwardFareRuleLoaded(selectedFareDetails, 'departure', selectedFareId);
            sessionStorage.setItem('selectedDepartureFareId', selectedFareId);
            loadFareDetailsForFlight('return');
        } else if (selectedSegment === 'return' && returnFareRuleLoaded) {
            returnFareRuleLoaded(selectedFareDetails, 'return', selectedFareId);
            sessionStorage.setItem('selectedReturnFareId', selectedFareId);
            setShowFareDetailsPopup(false);
            setFlightDetailsData(null);
            setSelectedSegment(null);
        }
    };

    return (
        <>
            <div
                className={`bg-white rounded-lg border transition-all duration-200 hover:shadow-md ${
                    isSelected ? 'border-blue-500 shadow-md' : 'border-gray-200 hover:border-gray-300'
                }`}
            >
                <div className="border-b border-gray-100">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-t-lg">
                        <div className="flex items-center gap-4">
                            <span className="text-xs font-medium text-gray-500">ONWARD</span>
                            <span className="text-xs text-gray-400">→</span>
                            <span className="text-xs font-medium text-gray-500">RETURN</span>
                        </div>
                        <div className="text-right">
                            <p className="text-xl font-bold text-gray-900">₹ {totalPrice.toLocaleString()}</p>
                            <p className="text-xs text-gray-400">Total for both flights</p>
                        </div>
                    </div>
                </div>

                <div className="divide-y divide-gray-100">
                    <FlightSegment flight={onward} type="onward" />
                    <FlightSegment flight={returnFlight} type="return" />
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
                        className={`w-full py-2 rounded-lg font-medium text-sm transition-all ${
                            isSelected
                                ? 'bg-gray-900 text-white hover:bg-gray-800'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                        } ${isLoadingFareOptions ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {isLoadingFareOptions ? (
                            <div className="flex items-center justify-center gap-2">
                                <Loader2 className="w-4 h-4 text-white animate-spin" />
                                <span>Loading {selectedSegment === 'onward' ? 'Onward' : 'Return'} Fare Options...</span>
                            </div>
                        ) : (
                            isSelected ? 'Selected' : 'Select Flight'
                        )}
                    </button>
                </div>
            </div>

            {showFareDetailsPopup && flightDetailsData && isReturnFlightSearch && (
                <ReturnFareDetailsCard
                    fare={flightDetailsData}
                    onClose={handleClosePopup}
                    onConfirm={handleConfirmFare}
                    flightType={flightDetailsData.flightType === 'onward' ? 'departure' : 'return'}
                />
            )}
        </>
    );
}