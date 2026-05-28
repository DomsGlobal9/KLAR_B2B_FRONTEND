import { X, Clock, Plane, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { getFareRule } from '../../../../api/flightService.api';
import { useNavigate } from 'react-router-dom';
import { CgLayoutGrid } from 'react-icons/cg';

interface FareDetailsCardProps {
    fare: any;
    onClose: () => void;
    onConfirm: (selectedFareId: string) => void;
    onError?: (errorMessage: string) => void;
    flightType?: 'departure' | 'return';
    flowType?: 'SEARCH' | 'REVIEW' | 'BOOKING_DETAIL';
}

// ── Colour palette – one entry per card slot (cycles if more fares) ──────────
const fareStyles: { card: string; gradient: string; badge: string; body: string }[] = [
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

export const getFareCardClasses = (index: number, isSelected: boolean) => {
    if (isSelected) {
        return {
            card: 'border-2 border-blue-500 shadow-lg shadow-blue-100',
            gradient: 'bg-gradient-to-br from-blue-50 via-indigo-50 to-white',
            badge: 'bg-blue-100 text-blue-800 border border-blue-200',
            body: 'bg-blue-50/30',
        };
    }
    return (fareStyles[index % fareStyles.length] || fareStyles[0]) as typeof fareStyles[0];
};

// ── Small SVG helpers ────────────────────────────────────────────────────────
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

export default function FareDetailsCard({ fare, onClose, onConfirm, onError, flightType, flowType = 'SEARCH' }: FareDetailsCardProps) {
    // Initialize with empty array - all sections collapsed by default
    const [expandedSections, setExpandedSections] = useState<string[]>([]);
    const [selectedFareId, setSelectedFareId] = useState<string | null>(null);
    const [loadingFareId, setLoadingFareId] = useState<string | null>(null);
    const [errorBanner, setErrorBanner] = useState<string | null>(null);
    const navigate = useNavigate();

    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

    const toggleSection = (sectionId: string) => {
        setExpandedSections(prev =>
            prev.includes(sectionId) ? prev.filter(id => id !== sectionId) : [...prev, sectionId]
        );
    };

    const isSectionExpanded = (sectionId: string) => expandedSections.includes(sectionId);

    const handleFareSelect = async (fareId: string, fareOption: any) => {
        setSelectedFareId(fareId);
        setErrorBanner(null);

        // For return flights: Don't call API, just select the fare immediately
        if (flightType === 'return') {
            onConfirm(fareId);
            onClose();
            return;
        }

        // For one-way flights: Call API and navigate to fare rules page
        try {
            setLoadingFareId(fareId);

            const response = await getFareRule({
                flowType: flowType || 'SEARCH',
                id: fareId
            });



            // Check if the response is valid
            const isValidResponse = response?.fareRule &&
                Object.keys(response.fareRule).length > 0;

            if (!isValidResponse) {
                const errorMsg = 'This fare option is not available. Please select another fare.';
                setErrorBanner(errorMsg);
                setSelectedFareId(null);

                if (onError) {
                    onError(errorMsg);
                }
                return;
            }

            // Navigate to fare rules page with the response data
            navigate('/fare-rules', {
                state: {
                    fareRuleData: response,
                    flightDetails: fare,
                    selectedFare: fareOption,
                    fareId: fareId
                }
            });

            onClose(); // Close the current modal

        } catch (error: any) {
            console.error('Error fetching fare rule:', error);
            const errorMsg = error?.message || 'Failed to fetch fare rules. Please try another fare.';
            setErrorBanner(errorMsg);
            setSelectedFareId(null);

            if (onError) {
                onError(errorMsg);
            }
        } finally {
            setLoadingFareId(null);
        }
    };

    const calculateConnectionTime = (arrivalTime: string, departureTime: string) => {
        const arrival = new Date(arrivalTime);
        const departure = new Date(departureTime);
        const diffMinutes = Math.floor((departure.getTime() - arrival.getTime()) / (1000 * 60));

        if (diffMinutes < 60) {
            return `${diffMinutes} min`;
        }
        const hours = Math.floor(diffMinutes / 60);
        const mins = diffMinutes % 60;
        return `${hours}h ${mins}m`;
    };

    if (!fare?.data) return null;

    const { data } = fare;
    const segments = data?.segments || [];

    // First and last segment
    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];

    // Total stops
    const totalStops = segments.length > 0 ? segments.length - 1 : 0;
    const fareOptions = data.fares || [];

    // ── Fare card ──────────────────────────────────────────────────────────
    const FareCard = ({ fareOption, index }: { fareOption: any; index: number }) => {
        const fd = fareOption?.FareDetails?.AdultFare;
        // For GDS fares, FareDetails might be directly under passengerBreakup
        const passengerFd = fareOption?.passengerBreakup?.AdultFare;
        // Use either direct fd or passenger fd
        const fareData = fd || passengerFd;

        const fC = {
            TF: fareData?.FareComponents?.TotalFare,
            BF: fareData?.FareComponents?.BaseFare,
            TAF: fareData?.FareComponents?.TotalAdditionalFare,
        };

        const bI = {
            cB: fareData?.BaggageInfo?.ClassCode || 'N/A',
            iB: fareData?.BaggageInfo?.CheckInBaggage || 'N/A',
        };

        const isSelected = selectedFareId === fareOption.fareId;
        const isLoading = loadingFareId === fareOption.fareId;

        // Fix: Use SeatsRemaining instead of sR
        const lowSeat = (fareData?.SeatsRemaining || 0) <= 4;
        const { card, gradient, badge, body } = getFareCardClasses(index, isSelected);

        const totalFare = fareOption?.priceSummary?.AdultFare?.total || 0;
        const baseFare = fareOption?.priceSummary?.AdultFare?.baseFare || 0;
        const taxFare = fareOption?.priceSummary?.AdultFare?.tax || 0;

        // Get refundable status
        const isRefundable = fareData?.RefundableType === 1;

        // Get meal included status (default to false if not present)
        const isMealIncluded = fareData?.MealIncluded === true;

        // Get cabin class
        const cabinClass = fareData?.CabinClass || 'ECONOMY';
        const classCode = fareData?.ClassCode || fareData?.cB || 'N/A';

        // Format check-in baggage for display if it has units
        const formatBaggage = (baggage: string) => {
            if (!baggage || baggage === 'N/A') return 'N/A';
            // If it already has units like "15 kg" or "15 Kilograms", return as is
            if (baggage.toLowerCase().includes('kg') || baggage.toLowerCase().includes('kilogram')) {
                return baggage;
            }
            return `${baggage} kg`;
        };

        const formattedCheckInBaggage = formatBaggage(bI.iB);

        return (
            <div
                onClick={() => handleFareSelect(fareOption.fareId, fareOption)}
                className={`flex-none w-64 rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 ${card} ${isLoading ? 'opacity-60 pointer-events-none' : ''}`}
            >
                {/* Gradient header */}
                <div className={`${gradient} px-4 pt-4 pb-3`}>
                    {/* Selected stripe */}
                    {isSelected && (
                        <div className="h-1 w-full bg-gradient-to-r from-blue-500 to-indigo-400 rounded-full mb-3 -mx-4 -mt-4 px-0"
                            style={{ marginLeft: '-16px', marginRight: '-16px', marginTop: '-16px', width: 'calc(100% + 32px)' }} />
                    )}

                    {/* Price + check */}
                    <div className="flex items-start justify-between mb-1">
                        <div>
                            <p className="text-2xl font-bold text-gray-900 leading-none tracking-tight">
                                {formatCurrency(totalFare)}
                            </p>
                            <p className="text-[10px] text-gray-400 mt-1">
                                Base {formatCurrency(baseFare)} + Tax {formatCurrency(taxFare)}
                            </p>
                        </div>
                        {isSelected && !isLoading && (
                            <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                                    <path d="M2 6l3 3 5-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                        )}
                        {isLoading && (
                            <div className="w-5 h-5 animate-spin rounded-full border-2 border-blue-400 border-t-transparent shrink-0" />
                        )}
                    </div>

                    {/* Fare name + seats */}
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <span className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full ${badge}`}>
                            {fareOption.FareIdentifierType || 'STANDARD'}
                        </span>
                        <span className={`text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full border ${lowSeat ? 'bg-red-50 text-red-600 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                            {fareData?.SeatsRemaining || 0} seats left
                        </span>
                    </div>
                </div>

                {/* Body */}
                <div className={`${body} px-4 pb-3 pt-1`}>
                    <SectionLabel label="Baggage" />
                    <FeatureRow ok={bI.cB !== 'N/A'} label={`${bI.cB} Cabin Baggage`} />
                    <FeatureRow ok={formattedCheckInBaggage !== 'N/A'} label={`${formattedCheckInBaggage} Check-in Baggage`} />

                    <SectionLabel label="Flexibility" />
                    <FeatureRow ok={isRefundable} label={isRefundable ? 'Refundable' : 'Non-Refundable'} />

                    <SectionLabel label="Seats, Meals & More" />
                    <FeatureRow ok label={`${cabinClass} · Class ${classCode}`} />
                    <FeatureRow ok={isMealIncluded} label={isMealIncluded ? 'Meal Included' : 'Meal Not Included'} />

                    <div className="mt-2 pt-2 border-t border-gray-100 text-[10px] text-gray-400">
                        Fare Basis: {fareData?.FareBasis || 'N/A'}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 ">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">

                {/* ── Header ───────────────────────────────────────────── */}
                <div className="px-6 pt-5 pb-4 border-b border-gray-100 flex items-start justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            Select Your Fare {flightType === 'return' && '(Return Flight)'}
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">{fareOptions.length} fare options available</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                    >
                        <X size={15} className="text-gray-600" />
                    </button>
                </div>

                {/* ── Flight Summary (Collapsed by default) ────────────────────── */}
                <div
                    className="mx-6 mt-4 mb-0 bg-blue-50 border border-blue-100 rounded-xl p-3 cursor-pointer"
                    onClick={() => toggleSection('flight-summary')}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Plane className="w-4 h-4 text-blue-600" />
                            <span className="text-sm font-semibold text-blue-800">Flight Summary</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                            <span>{data.airlines?.[0]?.name} · {data.flightNumbers?.join(', ')}</span>
                            {/* Show down arrow when collapsed, up arrow when expanded */}
                            {isSectionExpanded('flight-summary') ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                    </div>

                    {/* Only show flight details when expanded */}
                    {isSectionExpanded('flight-summary') && (
                        <div className="mt-3">
                            {segments.map((segment: any, idx: number) => (
                                <div key={idx}>
                                    <div className="flex justify-between items-center">
                                        <div className="flex-1">
                                            <p className="text-lg font-bold text-gray-900">
                                                {segment.DepartureAirport?.cityCode}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                {segment.DepartureAirport?.city}
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                {segment.DepartureAirport?.terminal || 'N/A'}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {new Date(segment.DepartureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>

                                        <div className="text-center px-4">
                                            <Plane className="w-4 h-4 text-gray-400 mx-auto" />
                                            <p className="text-xs text-gray-500 mt-1">{formatDuration(segment.Duration)}</p>
                                            <p className="text-[10px] text-gray-400">
                                                {segment.FlightDetails?.AirlineInfo?.AirlineCode} {segment.FlightDetails?.FlightNumber}
                                            </p>
                                        </div>

                                        <div className="flex-1 text-right">
                                            <p className="text-lg font-bold text-gray-900">
                                                {segment.ArrivalAirport?.cityCode}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                {segment.ArrivalAirport?.city}
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                {segment.ArrivalAirport?.terminal || 'N/A'}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {new Date(segment.ArrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Show connection info between segments */}
                                    {idx < segments.length - 1 && (
                                        <div className="my-3 flex items-center justify-center gap-2 border-t border-b border-blue-100 py-2">
                                            <Clock className="w-3 h-3 text-gray-400" />
                                            <span className="text-xs text-gray-500">
                                                Connection time: {calculateConnectionTime(segment.ArrivalTime, segments[idx + 1].DepartureTime)}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            ))}

                            {/* Total journey summary */}
                            <div className="mt-3 pt-2 border-t border-blue-100 flex justify-between items-center text-xs text-gray-500">
                                <div className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    <span>Total Duration: {formatDuration(
                                        segments.reduce((sum: number, seg: any) => sum + (seg.Duration || 0), 0)
                                    )}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <span>🔄 {getStopText(totalStops)}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Info message for return flights ───────────────────── */}
                {flightType === 'return' && (
                    <div className="mx-6 mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-blue-700">
                            <AlertCircle className="w-4 h-4" />
                            <p className="text-xs font-medium">Click on any fare to select it for your return journey</p>
                        </div>
                    </div>
                )}

                {/* ── Scrollable fare cards ─────────────────────────────── */}
                <div className="overflow-y-auto flex-1 px-6 py-5">
                    <p className="text-sm font-bold text-gray-700 mb-3">
                        Select a Fare ({fareOptions.length} options)
                    </p>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                        {fareOptions.map((fareOption: any, idx: number) => (
                            <FareCard key={fareOption.fareId || idx} fareOption={fareOption} index={idx} />
                        ))}
                    </div>

                    {!selectedFareId && !errorBanner && flightType !== 'return' && (
                        <div className="flex items-center gap-1.5 mt-4 text-xs text-amber-600">
                            <AlertCircle size={12} />
                            Click a fare card above to view rules and confirm your selection
                        </div>
                    )}

                    {errorBanner && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-start gap-2 animate-fadeIn border border-red-100 mt-4">
                            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span className="flex-1">{errorBanner}</span>
                            <button onClick={() => setErrorBanner(null)} className="hover:bg-red-100 p-1 rounded-full transition-colors">
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function getStopText(stops: number) {
    if (stops === 0) return 'Non-stop';
    if (stops === 1) return '1 Stop';
    return `${stops} Stops`;
}