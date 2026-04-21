import { useState } from 'react';
import {
    X, Check, ArrowRight,
    AlertCircle, Loader2
} from 'lucide-react';
import { getFareRule } from '@/api/flightService.api';
import MultiFareRuleCard from './MultiFareRuleCard';

interface MultiFareDetailsCardProps {
    isOpen: boolean;
    onClose: () => void;
    flightDetails: any;
    segmentId: string;
    fromLocation?: { code: string; city: string };
    toLocation?: { code: string; city: string };
    travelDate?: string;
    flowType?: string;
}

interface FareRuleData {
    cancellationPolicy?: string;
    dateChangePolicy?: string;
    baggageAllowance?: string;
    fareRules?: any;
    [key: string]: any;
}

// ── Colour palette – cycles per fare card index ───────────────────────────────
const fareStyles = [
    {
        card: 'border border-blue-100 hover:border-blue-300 hover:shadow-md',
        gradient: 'bg-gradient-to-br from-blue-50 via-sky-50 to-white',
        badge: 'bg-blue-100 text-blue-800 border border-blue-200',
        body: 'bg-blue-50/30',
    },
    {
        card: 'border border-green-100 hover:border-green-300 hover:shadow-md',
        gradient: 'bg-gradient-to-br from-green-50 via-emerald-50 to-white',
        badge: 'bg-green-100 text-green-800 border border-green-200',
        body: 'bg-green-50/30',
    },
    {
        card: 'border border-purple-100 hover:border-purple-300 hover:shadow-md',
        gradient: 'bg-gradient-to-br from-purple-50 via-fuchsia-50 to-white',
        badge: 'bg-purple-100 text-purple-800 border border-purple-200',
        body: 'bg-purple-50/30',
    },
    {
        card: 'border border-orange-100 hover:border-orange-300 hover:shadow-md',
        gradient: 'bg-gradient-to-br from-orange-50 via-amber-50 to-white',
        badge: 'bg-orange-100 text-orange-800 border border-orange-200',
        body: 'bg-orange-50/30',
    },
    {
        card: 'border border-rose-100 hover:border-rose-300 hover:shadow-md',
        gradient: 'bg-gradient-to-br from-rose-50 via-pink-50 to-white',
        badge: 'bg-rose-100 text-rose-800 border border-rose-200',
        body: 'bg-rose-50/30',
    },
];

const getFareCardClasses = (index: number, isSelected: boolean): { card: string; gradient: string; badge: string; body: string } => {
    if (isSelected) {
        return {
            card: 'border-2 border-blue-500 shadow-lg shadow-blue-100',
            gradient: 'bg-gradient-to-br from-blue-50 via-indigo-50 to-white',
            badge: 'bg-blue-100 text-blue-800 border border-blue-200',
            body: 'bg-blue-50/30',
        };
    }
    return (fareStyles[index % fareStyles.length] || fareStyles[0]) as { card: string; gradient: string; badge: string; body: string };
};

// ── SVG micro-icons ───────────────────────────────────────────────────────────
const GreenCheck = () => (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="shrink-0 mt-0.5">
        <circle cx="8" cy="8" r="8" fill="#22c55e" fillOpacity="0.15" />
        <path d="M4.5 8l2.5 2.5 4.5-4.5" stroke="#22c55e" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);
const RedCross = () => (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="shrink-0 mt-0.5">
        <circle cx="8" cy="8" r="8" fill="#ef4444" fillOpacity="0.12" />
        <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
);
const FeatureRow = ({ ok, label }: { ok: boolean; label: string }) => (
    <div className="flex items-start gap-1.5 mb-1.5 text-xs text-gray-700 leading-snug">
        {ok ? <GreenCheck /> : <RedCross />}
        <span>{label}</span>
    </div>
);
const SectionLabel = ({ label }: { label: string }) => (
    <p className="text-[10px] font-bold text-gray-800 uppercase tracking-wide mt-3 mb-1.5">{label}</p>
);

export default function MultiFareDetailsCard({
    isOpen,
    onClose,
    flightDetails,
    fromLocation,
    toLocation,
    travelDate,
    flowType = 'SEARCH'
}: MultiFareDetailsCardProps) {
    const [selectedFareId, setSelectedFareId] = useState<string | null>(null);
    const [fareRuleData, setFareRuleData] = useState<FareRuleData | null>(null);
    const [isLoadingFareRule, setIsLoadingFareRule] = useState(false);
    const [fareRuleError, setFareRuleError] = useState<string | null>(null);
    const [showFareRuleCard, setShowFareRuleCard] = useState(false);

    if (!isOpen) return null;
    if (!flightDetails?.data) return null;

    const flightData = flightDetails.data;
    const segments = flightData.segments || [];
    const fares = flightData.fares || [];

    const handleFareSelectAndClose = () => {
        setShowFareRuleCard(false);
        onClose();
    };

    const formatDuration = (minutes: number) => {
        if (!minutes) return 'N/A';
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    const formatTime = (timeString: string) => {
        if (!timeString) return 'N/A';
        if (timeString.includes('T')) {
            return new Date(timeString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        }
        return timeString;
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        if (dateString.includes('T')) {
            return new Date(dateString).toLocaleDateString('en-US', { day: 'numeric', month: 'short', weekday: 'short' });
        }
        if (dateString.includes('/')) {
            const parts = dateString.split('/');
            const day = parts[0] ?? '1';
            const month = parts[1] ?? '1';
            const year = parts[2] ?? '2000';
            return new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
                .toLocaleDateString('en-US', { day: 'numeric', month: 'short', weekday: 'short' });
        }
        return dateString;
    };

    const formatDateTime = (dateTimeString: string) => {
        if (!dateTimeString) return { date: 'N/A', time: 'N/A' };
        if (dateTimeString.includes('T')) {
            const date = new Date(dateTimeString);
            return {
                date: date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', weekday: 'short' }),
                time: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
            };
        }
        return { date: dateTimeString, time: 'N/A' };
    };

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

    const extractFareDetails = (fare: any) => {
        const fareData = fare.FareDetails?.AdultFare || fare.passengerBreakup?.AdultFare || fare;

        return {
            baseFare: fareData.FareComponents?.BaseFare || fareData.priceSummary?.AdultFare?.baseFare || 0,
            taxesAndFees: fareData.FareComponents?.TotalAdditionalFare || fareData.priceSummary?.AdultFare?.tax || 0,
            totalFare: fareData.FareComponents?.TotalFare || fareData.priceSummary?.AdultFare?.total || 0,
            baggage: fareData.BaggageInfo || { CheckInBaggage: 'N/A', ClassCode: 'N/A' },
            cabinClass: fareData.CabinClass || 'ECONOMY',
            fareBasis: fareData.FareBasis || 'N/A',
            isRefundable: fareData.RefundableType === 1,
            bookingClass: fareData.ClassCode || 'N/A',
            seatsRemaining: fareData.SeatsRemaining || 0,
            mealIncluded: fareData.MealIncluded || false,
            fareIdentifier: fare.FareIdentifierType || 'STANDARD'
        };
    };

    const handleFareSelect = async (fareId: string) => {
        setSelectedFareId(fareId);
        setFareRuleError(null);
        setIsLoadingFareRule(true);
        try {
            const response = await getFareRule({
                flowType: flowType,
                id: fareId
            });
            console.log(JSON.stringify(response, null, 2));
            setFareRuleData(response);
            setShowFareRuleCard(true);
        } catch (error) {
            console.error('Failed to fetch fare rule:', error);
            setFareRuleError('Failed to load fare rules. Please try again.');
        } finally {
            setIsLoadingFareRule(false);
        }
    };

    const getSelectedFareTotal = () => {
        if (!selectedFareId) return 0;
        const selectedFare = fares.find((f: any) => f.fareId === selectedFareId);
        return selectedFare ? extractFareDetails(selectedFare).totalFare : 0;
    };

    // Get airline info from first segment
    const airlineInfo = segments[0]?.FlightDetails?.AirlineInfo || {};
    const flightNumbers = segments.map((seg: any) => `${seg.FlightDetails?.AirlineCode || ''}${seg.FlightDetails?.FlightNumber || ''}`).filter(Boolean);

    // Get total duration and stops
    const totalDuration = segments.reduce((sum: number, seg: any) => sum + (seg.Duration || 0), 0);
    const totalStops = segments.length - 1;

    // Get departure and arrival info
    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];
    const departureInfo = firstSegment?.DepartureAirport || {};
    const arrivalInfo = lastSegment?.ArrivalAirport || {};
    const departureTime = firstSegment?.DepartureTime;
    const arrivalTime = lastSegment?.ArrivalTime;

    // ── Fare card component ───────────────────────────────────────────────────
    const FareCard = ({ fare, index }: { fare: any; index: number }) => {
        const details = extractFareDetails(fare);
        const isSelected = selectedFareId === fare.fareId;
        const isLoading = isLoadingFareRule && isSelected;
        const lowSeat = details.seatsRemaining <= 4;
        const { card, gradient, badge, body } = getFareCardClasses(index, isSelected);

        return (
            <div
                onClick={() => handleFareSelect(fare.fareId)}
                className={`flex-none w-64 rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 ${card} ${isLoading ? 'opacity-60 pointer-events-none' : ''}`}
            >
                {/* Gradient header */}
                <div className={`${gradient} px-4 pt-4 pb-3`}>
                    {isSelected && (
                        <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-400 rounded-full mb-3"
                            style={{ marginLeft: '-16px', marginRight: '-16px', marginTop: '-16px', width: 'calc(100% + 32px)' }} />
                    )}

                    <div className="flex items-start justify-between mb-1">
                        <div>
                            <p className="text-2xl font-bold text-gray-900 leading-none tracking-tight">
                                {formatCurrency(details.totalFare)}
                            </p>
                            <p className="text-[10px] text-gray-400 mt-1">
                                Base {formatCurrency(details.baseFare)} + Tax {formatCurrency(details.taxesAndFees)}
                            </p>
                        </div>
                        {isLoading && <Loader2 className="w-5 h-5 text-blue-500 animate-spin shrink-0" />}
                        {isSelected && !isLoading && (
                            <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                                <Check className="w-3 h-3 text-white" />
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <span className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full ${badge}`}>
                            {details.fareIdentifier}
                        </span>
                        <span className={`text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full border ${lowSeat ? 'bg-red-50 text-red-600 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                            {details.seatsRemaining} seats left
                        </span>
                    </div>
                </div>

                {/* Body */}
                <div className={`${body} px-4 pb-3 pt-1`}>
                    <SectionLabel label="Baggage" />
                    <FeatureRow ok label={`${details.baggage?.ClassCode || '7 Kg'} Cabin Baggage`} />
                    <FeatureRow ok label={`${details.baggage?.CheckInBaggage || 'Not included'} Check-in Baggage`} />

                    <SectionLabel label="Flexibility" />
                    <FeatureRow ok={details.isRefundable} label={details.isRefundable ? 'Refundable' : 'Non-Refundable'} />

                    <SectionLabel label="Seats, Meals & More" />
                    <FeatureRow ok label={`${details.cabinClass} · Class ${details.bookingClass}`} />
                    <FeatureRow ok={details.mealIncluded} label={details.mealIncluded ? 'Meal Included' : 'Meal Not Included'} />

                    <div className="mt-2 pt-2 border-t border-gray-100 text-[10px] text-gray-400">
                        Fare Basis: {details.fareBasis}
                    </div>
                </div>
            </div>
        );
    };

    // ── Segment Card Component for displaying flight segments with terminal, date, and time ──
    const SegmentCard = ({ segment, index }: { segment: any; index: number }) => {
        const isLast = index === segments.length - 1;
        const flightDetails = segment.FlightDetails || {};
        const airlineInfo = flightDetails.AirlineInfo || {};
        const departureAirport = segment.DepartureAirport || {};
        const arrivalAirport = segment.ArrivalAirport || {};

        const departureDateTime = formatDateTime(segment.DepartureTime);
        const arrivalDateTime = formatDateTime(segment.ArrivalTime);

        return (
            <div className="relative">
                <div className="bg-white border border-gray-200 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <div className="text-xs font-semibold text-gray-700">
                                {airlineInfo.AirlineCode} {flightDetails.FlightNumber}
                            </div>
                            <div className="text-xs text-gray-400">
                                {flightDetails.EquipmentType}
                            </div>
                        </div>
                        <div className="text-xs text-gray-400">
                            Duration: {formatDuration(segment.Duration)}
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        {/* Departure */}
                        <div className="text-left flex-1">
                            <div className="text-sm font-bold text-gray-900">
                                {departureDateTime.time}
                            </div>
                            <div className="text-xs font-semibold text-gray-700 mt-0.5">
                                {departureAirport.AirlineCode}
                            </div>
                            <div className="text-xs text-gray-600">
                                {departureAirport.city}
                            </div>
                            {departureAirport.terminal && (
                                <div className="text-[11px] text-gray-500 mt-0.5">
                                    Terminal: {departureAirport.terminal}
                                </div>
                            )}
                            <div className="text-[10px] text-gray-400 mt-1">
                                {departureDateTime.date}
                            </div>
                        </div>

                        {/* Arrow/Route */}
                        <div className="flex-1 px-4">
                            <div className="relative flex items-center">
                                <div className="flex-1 h-px bg-gray-300"></div>
                                {segment.NumberOfStops === 0 && (
                                    <div className="mx-2 text-[10px] text-gray-400">Direct</div>
                                )}
                                <div className="flex-1 h-px bg-gray-300"></div>
                            </div>
                        </div>

                        {/* Arrival */}
                        <div className="text-right flex-1">
                            <div className="text-sm font-bold text-gray-900">
                                {arrivalDateTime.time}
                            </div>
                            <div className="text-xs font-semibold text-gray-700 mt-0.5">
                                {arrivalAirport.AirlineCode}
                            </div>
                            <div className="text-xs text-gray-600">
                                {arrivalAirport.city}
                            </div>
                            {arrivalAirport.terminal && (
                                <div className="text-[11px] text-gray-500 mt-0.5">
                                    Terminal: {arrivalAirport.terminal}
                                </div>
                            )}
                            <div className="text-[10px] text-gray-400 mt-1">
                                {arrivalDateTime.date}
                            </div>
                        </div>
                    </div>
                </div>

                {!isLast && (
                    <div className="flex justify-center my-2">
                        <div className="text-xs text-gray-400 flex items-center gap-1">
                            <ArrowRight size={12} />
                            <span>Layover: {formatDuration(segments[index + 1]?.DepartureTime && segment.ArrivalTime ?
                                (new Date(segments[index + 1].DepartureTime).getTime() - new Date(segment.ArrivalTime).getTime()) / (1000 * 60) : 0)}</span>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // Format departure and arrival with terminal info for main display
    const mainDepartureDateTime = formatDateTime(departureTime);
    const mainArrivalDateTime = formatDateTime(arrivalTime);

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[99vh] overflow-hidden flex flex-col">

                {/* ── Header ───────────────────────────────────────────── */}
                <div className="px-6 pt-6 pb-2">
                    <div className="flex items-start justify-between mb-4">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Select Fare Option</h2>
                            <p className="text-xs text-gray-500 mt-0.5">Click a fare card to view rules and confirm selection</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                        >
                            <X size={15} className="text-gray-600" />
                        </button>
                    </div>

                    {/* Route strip and Flight Segments combined row */}
                    <div className="flex gap-4 mb-4">
                        {/* Route Information */}
                        {/* {fromLocation && toLocation && (
        <div className="flex items-center gap-2 flex-wrap bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-xs flex-1">
            <span className="font-bold text-gray-900">{fromLocation.city}</span>
            <span className="text-gray-400">({fromLocation.code})</span>
            <ArrowRight size={11} className="text-gray-400" />
            <span className="font-bold text-gray-900">{toLocation.city}</span>
            <span className="text-gray-400">({toLocation.code})</span>
            {travelDate && (
                <span className="bg-blue-50 text-blue-600 border border-blue-200 rounded-full px-2 py-0.5 text-[10.5px] font-semibold">
                    {formatDate(travelDate)}
                </span>
            )}
        </div>
    )} */}

                        {/* Flight Segments - shown when multiple segments exist */}
                        {segments.length > 1 && (
                            <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 w-full">
                                <div className="flex items-center gap-6 overflow-x-auto">
                                    {segments.map((segment: any, idx: number) => {
                                        const departureDateTime = formatDateTime(segment.DepartureTime);
                                        const arrivalDateTime = formatDateTime(segment.ArrivalTime);
                                        const isLast = idx === segments.length - 1;

                                        return (
                                            <div key={segment.SegmentID || idx} className="flex items-center gap-4">
                                                {/* Segment Details */}
                                                <div className="min-w-[220px]">
                                                    {/* Flight Number */}
                                                    {/* <div className="flex items-center gap-2 mb-1.5">
                                                        <span className="text-sm font-bold text-gray-800">
                                                            {segment.FlightDetails?.AirlineCode}{segment.FlightDetails?.FlightNumber}
                                                        </span>
                                                        {segment.FlightDetails?.EquipmentType && (
                                                            <span className="text-[10px] text-gray-400">
                                                                {segment.FlightDetails.EquipmentType}
                                                            </span>
                                                        )}
                                                    </div> */}

                                                    {/* Departure Info */}
                                                    <div className="flex items-start gap-3">
                                                        <div className="text-left min-w-[90px]">
                                                            <p className="text-xs font-semibold text-gray-700">
                                                                {departureDateTime.time}
                                                            </p>
                                                            <p className="text-sm font-bold text-gray-900">
                                                                {segment.DepartureAirport?.AirlineCode}
                                                            </p>
                                                            <p className="text-[11px] text-gray-500">
                                                                {segment.DepartureAirport?.city}
                                                            </p>
                                                            {segment.DepartureAirport?.terminal && (
                                                                <p className="text-[10px] text-gray-400">
                                                                    Terminal: {segment.DepartureAirport.terminal}
                                                                </p>
                                                            )}
                                                            <p className="text-[10px] text-gray-400">
                                                                {departureDateTime.date}
                                                            </p>
                                                        </div>

                                                        {/* Arrow */}
                                                        <div className="flex flex-col items-center px-2">
                                                            <ArrowRight size={12} className="text-gray-400" />
                                                            <p className="text-[10px] text-gray-400 mt-1">
                                                                {formatDuration(segment.Duration)}
                                                            </p>
                                                        </div>

                                                        {/* Arrival Info */}
                                                        <div className="text-right min-w-[90px]">
                                                            <p className="text-xs font-semibold text-gray-700">
                                                                {arrivalDateTime.time}
                                                            </p>
                                                            <p className="text-sm font-bold text-gray-900">
                                                                {segment.ArrivalAirport?.AirlineCode}
                                                            </p>
                                                            <p className="text-[11px] text-gray-500">
                                                                {segment.ArrivalAirport?.city}
                                                            </p>
                                                            {segment.ArrivalAirport?.terminal && (
                                                                <p className="text-[10px] text-gray-400">
                                                                    Terminal: {segment.ArrivalAirport.terminal}
                                                                </p>
                                                            )}
                                                            <p className="text-[10px] text-gray-400">
                                                                {arrivalDateTime.date}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Separator between segments */}
                                                {!isLast && (
                                                    <div className="flex flex-col items-center">
                                                        <div className="w-px h-10 bg-gray-300"></div>
                                                        <p className="text-[10px] text-amber-600 mt-1 whitespace-nowrap font-medium">
                                                            Layover: {formatDuration(segment.LayoverDuration || 0)}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>


                {/* ── Flight summary strip with all segments ──────────────── */}
                {/* <div className="mx-6 bg-gray-50 border border-gray-200 rounded-xl p-3"> */}
                    {/* <div className="flex items-center gap-3 flex-wrap"> */}
                        {/* <div>
                            <p className="text-sm font-bold text-gray-900">{airlineInfo.AirlineName || 'Airline'}</p>
                            <p className="text-xs text-gray-400">{flightNumbers.join(' · ')}</p>
                        </div> */}
                        {/* <div className="w-px h-6 bg-gray-200" /> */}
                        {/* <div className="flex items-center gap-2">
                            
                            <div className="text-center min-w-[100px]">
                                <p className="text-base font-bold text-gray-900">{departureInfo.AirlineCode}</p>
                                <p className="text-[11px] font-semibold text-gray-600">{mainDepartureDateTime.time}</p>
                                <p className="text-[11px] text-gray-600">{departureInfo.city}</p>
                                {departureInfo.terminal && (
                                    <p className="text-[9px] text-gray-500">Terminal: {departureInfo.terminal}</p>
                                )}
                                <p className="text-[9px] text-gray-400">{mainDepartureDateTime.date}</p>
                            </div>

                            
                            <div className="text-center min-w-[80px]">
                                <p className="text-[9px] text-gray-400 mb-0.5">{formatDuration(totalDuration)}</p>
                                <div className="relative h-[1px] bg-gray-200 w-full">
                                    {totalStops > 0 && (
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-amber-400 border border-white ring-[1px] ring-amber-400" />
                                    )}
                                </div>
                                <p className={`text-[9px] font-semibold mt-0.5 ${totalStops === 0 ? 'text-green-500' : 'text-amber-500'}`}>
                                    {totalStops === 0 ? 'Non-stop' : `${totalStops} stop${totalStops > 1 ? 's' : ''}`}
                                </p>
                            </div>

                            
                            <div className="text-center min-w-[100px]">
                                <p className="text-base font-bold text-gray-900">{arrivalInfo.AirlineCode}</p>
                                <p className="text-[11px] font-semibold text-gray-600">{mainArrivalDateTime.time}</p>
                                <p className="text-[11px] text-gray-600">{arrivalInfo.city}</p>
                                {arrivalInfo.terminal && (
                                    <p className="text-[9px] text-gray-500">Terminal: {arrivalInfo.terminal}</p>
                                )}
                                <p className="text-[9px] text-gray-400">{mainArrivalDateTime.date}</p>
                            </div>
                        </div> */}
                    {/* </div> */}
                {/* </div> */}

                {/* ── Scrollable fare cards ─────────────────────────────── */}
                <div className="overflow-y-auto flex-1 px-6 py-5">
                    <p className="text-sm font-bold text-gray-700 mb-3">
                        Available Fare Options ({fares.length})
                    </p>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                        {fares.map((fare: any, idx: number) => (
                            <FareCard key={fare.fareId || idx} fare={fare} index={idx} />
                        ))}
                    </div>

                    {fareRuleError && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700">
                            <AlertCircle size={14} />
                            {fareRuleError}
                        </div>
                    )}

                    {!selectedFareId && fares.length > 0 && (
                        <div className="flex items-center gap-1.5 mt-4 text-xs text-amber-600">
                            <AlertCircle size={12} />
                            Click a fare card above to view rules and confirm your selection
                        </div>
                    )}

                    {fares.length === 0 && (
                        <div className="flex items-center gap-1.5 mt-4 text-xs text-red-600">
                            <AlertCircle size={12} />
                            No fare options available for this flight
                        </div>
                    )}
                </div>

                {/* ── Confirm Button Section ─────────────────────────────── */}
                <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
                    <div className="flex items-center justify-between">
                        <div>
                            {selectedFareId && (
                                <p className="text-xs text-gray-500">
                                    Selected fare total: <span className="font-bold text-gray-900">{formatCurrency(getSelectedFareTotal())}</span>
                                </p>
                            )}
                        </div>
                        <button
                            onClick={handleFareSelectAndClose}
                            disabled={!selectedFareId}
                            className={`
                px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200
                flex items-center gap-2
                ${selectedFareId
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg cursor-pointer'
                                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'}
            `}
                        >
                            Confirm Selection
                            <Check size={16} />
                        </button>
                    </div>
                </div>
            </div>

            {showFareRuleCard && fareRuleData && selectedFareId && (
                <MultiFareRuleCard
                    isOpen={showFareRuleCard}
                    onClose={() => { setShowFareRuleCard(false); setFareRuleData(null); }}
                    fareRuleData={fareRuleData}
                    fareType={fares.find((f: { fareId: string }) => f.fareId === selectedFareId)?.FareIdentifierType || 'STANDARD'}
                    totalFare={getSelectedFareTotal()}
                    currency="INR"
                    onSelect={handleFareSelectAndClose}
                    onCancel={() => { setShowFareRuleCard(false); setFareRuleData(null); }}
                    selectedFareId={selectedFareId}
                    {...(fromLocation ? { fromLocation } : {})}
                    {...(toLocation ? { toLocation } : {})}
                />
            )}
        </div>
    );
}