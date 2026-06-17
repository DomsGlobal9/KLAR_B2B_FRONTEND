import { X, Clock, Plane, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { getFareRule } from '../../../../api/flightService.api';
import { useNavigate } from 'react-router-dom';

interface FareDetailsCardProps {
    fare: any;
    onClose: () => void;
    onConfirm: (selectedFareId: string) => void;
    onError?: (errorMessage: string) => void;
    flightType?: 'departure' | 'return';
    flowType?: 'SEARCH' | 'REVIEW' | 'BOOKING_DETAIL';
}

// Helper to get cabin class display name
const getCabinDisplayName = (cabinClass: string): string => {
    if (!cabinClass) return 'Economy';
    const lower = cabinClass.toLowerCase();
    if (lower.includes('first')) return 'First Class';
    if (lower.includes('business')) return 'Business Class';
    if (lower.includes('premium') || lower.includes('premium economy')) return 'Premium Economy';
    if (lower.includes('economy')) return 'Economy';
    return cabinClass;
};

// Helper to get cabin class order for sorting
const getCabinOrder = (cabinClass: string): number => {
    const lower = cabinClass?.toLowerCase() || '';
    if (lower.includes('first')) return 0;
    if (lower.includes('business')) return 1;
    if (lower.includes('premium')) return 2;
    if (lower.includes('economy')) return 3;
    return 4;
};

// Helper to get color for cabin class
const getCabinColor = (cabinClass: string): string => {
    const lower = cabinClass?.toLowerCase() || '';
    if (lower.includes('first')) return 'amber';
    if (lower.includes('business')) return 'purple';
    if (lower.includes('premium')) return 'blue';
    if (lower.includes('economy')) return 'green';
    return 'gray';
};

// Helper to get description for cabin class
const getCabinDescription = (cabinClass: string): string => {
    const lower = cabinClass?.toLowerCase() || '';
    if (lower.includes('first')) return 'Ultimate luxury with exclusive services';
    if (lower.includes('business')) return 'Luxury experience with premium services';
    if (lower.includes('premium')) return 'Comfortable seating & priority check-in';
    if (lower.includes('economy')) return 'Affordable fares & value for money';
    return '';
};

export default function FareDetailsCard({ fare, onClose, onConfirm, onError, flightType, flowType = 'SEARCH' }: FareDetailsCardProps) {
    const [expandedSections, setExpandedSections] = useState<string[]>([]);
    const [selectedFareId, setSelectedFareId] = useState<string | null>(null);
    const [loadingFareId, setLoadingFareId] = useState<string | null>(null);
    const [errorBanner, setErrorBanner] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<string>('');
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

        if (flightType === 'return') {
            onConfirm(fareId);
            onClose();
            return;
        }

        try {
            setLoadingFareId(fareId);

            const response = await getFareRule({
                flowType: flowType || 'SEARCH',
                id: fareId
            });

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

            navigate('/fare-rules', {
                state: {
                    fareRuleData: response,
                    flightDetails: fare,
                    selectedFare: fareOption,
                    fareId: fareId
                }
            });

            onClose();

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

    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];

    const totalStops = segments.length > 0 ? segments.length - 1 : 0;
    const fareOptions = data.fares || [];

    // Group fares by cabin class
    const groupedFares: { [key: string]: any[] } = {};

    fareOptions.forEach((fareOption: any) => {
        const fd = fareOption?.FareDetails?.AdultFare;
        const passengerFd = fareOption?.passengerBreakup?.AdultFare;
        const fareData = fd || passengerFd;

        const cabinClass = fareData?.CabinClass || 'ECONOMY';
        const displayName = getCabinDisplayName(cabinClass);

        if (!groupedFares[displayName]) {
            groupedFares[displayName] = [];
        }
        groupedFares[displayName].push(fareOption);
    });

    // Sort cabin classes
    const sortedCabinNames = Object.keys(groupedFares).sort((a, b) => {
        return getCabinOrder(a) - getCabinOrder(b);
    });

    // Set active tab to first cabin class if not set
    if (sortedCabinNames.length > 0 && !activeTab) {
        setActiveTab(sortedCabinNames[0] as string);
    }

    // ── GreenCheck Component ──────────────────────────────────────────────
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

    // ── Fare Card Component ──────────────────────────────────────────────
    const FareOptionRow = ({ fareOption, cabinColor, isSelected }: { fareOption: any; cabinColor: string; isSelected: boolean }) => {
        const fd = fareOption?.FareDetails?.AdultFare;
        const passengerFd = fareOption?.passengerBreakup?.AdultFare;
        const fareData = fd || passengerFd;

        const totalFare = fareOption?.priceSummary?.AdultFare?.total || 0;
        const baseFare = fareOption?.priceSummary?.AdultFare?.baseFare || 0;
        const taxFare = fareOption?.priceSummary?.AdultFare?.tax || 0;
        const isRefundable = fareData?.RefundableType === 1;
        const isMealIncluded = fareData?.MealIncluded === true;
        const cabinClass = fareData?.CabinClass || 'ECONOMY';
        const classCode = fareData?.ClassCode || 'N/A';
        const fareIdentifier = fareOption?.FareIdentifierType || 'STANDARD';
        const seatsRemaining = fareData?.SeatsRemaining || 0;

        const baggageInfo = fareData?.BaggageInfo || {};
        const cabinBaggage = baggageInfo?.ClassCode || '7 Kgs';
        const checkInBaggage = baggageInfo?.CheckInBaggage || '15 Kgs';

        const isLoading = loadingFareId === fareOption.fareId;

        // Color mapping for badges
        const colorMap: { [key: string]: string } = {
            amber: 'border-amber-200 bg-amber-50',
            purple: 'border-purple-200 bg-purple-50',
            blue: 'border-blue-200 bg-blue-50',
            green: 'border-green-200 bg-green-50',
            gray: 'border-gray-200 bg-gray-50'
        };

        const textColorMap: { [key: string]: string } = {
            amber: 'text-amber-800',
            purple: 'text-purple-800',
            blue: 'text-blue-800',
            green: 'text-green-800',
            gray: 'text-gray-800'
        };

        return (
            <div
                className={`border rounded-lg p-4 mb-3 transition-all duration-200 ${isSelected ? 'border-2 border-blue-500 shadow-lg shadow-blue-100' : 'border-gray-200 hover:border-gray-300'
                    } ${isLoading ? 'opacity-60 pointer-events-none' : 'cursor-pointer'}`}
                onClick={() => handleFareSelect(fareOption.fareId, fareOption)}
            >
                {/* Price and Fare Name */}
                <div className="flex items-center gap-3 flex-wrap mb-3">
                    <span className="text-2xl font-bold text-gray-900">
                        {formatCurrency(totalFare)}
                    </span>
                    <span className={`text-sm font-semibold px-3 py-1 rounded-full border ${colorMap[cabinColor]} ${textColorMap[cabinColor]}`}>
                        {fareIdentifier}
                    </span>
                    <span className="text-xs text-gray-500">
                        per adult
                    </span>
                    {isSelected && !isLoading && (
                        <span className="inline-flex items-center gap-1 text-xs text-blue-600 font-medium">
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                <circle cx="8" cy="8" r="7" stroke="#2563eb" strokeWidth="1.5" />
                                <path d="M4.5 8l2.5 2.5 4.5-4.5" stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            Selected
                        </span>
                    )}
                    {isLoading && (
                        <span className="inline-flex items-center">
                            <div className="w-4 h-4 animate-spin rounded-full border-2 border-blue-400 border-t-transparent" />
                        </span>
                    )}
                </div>

                {/* Details Grid - Similar to image layout */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Baggage */}
                    <div>
                        <p className="text-xs font-bold text-gray-800 uppercase tracking-wide">Baggage</p>
                        <div className="mt-1 text-xs text-gray-600">
                            <div className="flex items-start gap-1.5">
                                <GreenCheck />
                                <span>{cabinBaggage} Cabin Baggage</span>
                            </div>
                            <div className="flex items-start gap-1.5">
                                <GreenCheck />
                                <span>{checkInBaggage} Check-in Baggage</span>
                            </div>
                        </div>
                    </div>

                    {/* Flexibility */}
                    <div>
                        <p className="text-xs font-bold text-gray-800 uppercase tracking-wide">Flexibility</p>
                        <div className="mt-1 text-xs text-gray-600">
                            <div className="flex items-start gap-1.5">
                                {isRefundable ? <GreenCheck /> : <RedCross />}
                                <span>{isRefundable ? 'Refundable' : 'Non-Refundable'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Seats, Meals & More */}
                    <div>
                        <p className="text-xs font-bold text-gray-800 uppercase tracking-wide">Seats, Meals & More</p>
                        <div className="mt-1 text-xs text-gray-600">
                            <div className="flex items-start gap-1.5">
                                <GreenCheck />
                                <span>{cabinClass} · Class {classCode}</span>
                            </div>
                            <div className="flex items-start gap-1.5">
                                {isMealIncluded ? <GreenCheck /> : <RedCross />}
                                <span>{isMealIncluded ? 'Meal Included' : 'Meal Not Included'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Benefits and Actions */}
                <div className="mt-3 pt-3 border-t border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-wrap">
                        <div className="bg-yellow-50 border border-yellow-200 rounded px-2 py-1 text-xs text-yellow-800 font-medium whitespace-nowrap">
                            BENEFITS WORTH ₹5,000 INCLUDED
                        </div>
                        <div className="text-xs text-gray-500">Travel Insurance included</div>
                        <span className="text-xs text-gray-400">{seatsRemaining} seats left</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium px-4 py-1.5 border border-blue-200 rounded hover:bg-blue-50 transition-colors"
                            onClick={(e) => {
                                e.stopPropagation();
                                // Handle lock price action
                            }}
                        >
                            LOCK PRICE
                        </button>
                        <button
                            className="text-xs text-white bg-blue-600 hover:bg-blue-700 font-medium px-4 py-1.5 rounded transition-colors"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleFareSelect(fareOption.fareId, fareOption);
                            }}
                        >
                            BOOK NOW
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto flex flex-col">

                {/* ── Header ───────────────────────────────────────────── */}
                <div className="px-6 pt-5 pb-4 border-b border-gray-100 flex items-start justify-between sticky top-0 bg-white z-10">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            Flight Details and Fare Options available for you!
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            {firstSegment?.DepartureAirport?.city || 'New Delhi'} → {lastSegment?.ArrivalAirport?.city || 'Bengaluru'}
                            <span className="text-xs text-gray-400 ml-2">
                                {data.airlines?.[0]?.name || 'Air India'} • {firstSegment?.DepartureTime ? new Date(firstSegment.DepartureTime).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: '2-digit' }) : ''}
                            </span>
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors shrink-0"
                    >
                        <X size={15} className="text-gray-600" />
                    </button>
                </div>

                {/* ── Flight Summary ────────────────────────────────────── */}
                <div
                    className="mx-6 mt-4 bg-blue-50 border border-blue-100 rounded-xl p-3 cursor-pointer"
                    onClick={() => toggleSection('flight-summary')}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Plane className="w-4 h-4 text-blue-600" />
                            <span className="text-sm font-semibold text-blue-800">Flight Summary</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                            <span>{data.airlines?.[0]?.name || 'Air India'} · {data.flightNumbers?.join(', ') || 'Flight'}</span>
                            {isSectionExpanded('flight-summary') ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                    </div>

                    {isSectionExpanded('flight-summary') && (
                        <div className="mt-3">
                            {segments.map((segment: any, idx: number) => (
                                <div key={idx}>
                                    <div className="flex justify-between items-center">
                                        <div className="flex-1">
                                            <p className="text-lg font-bold text-gray-900">
                                                {segment.DepartureAirport?.cityCode || 'DEL'}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                {segment.DepartureAirport?.city || 'New Delhi'}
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
                                                {segment.FlightDetails?.AirlineInfo?.AirlineCode || 'AI'} {segment.FlightDetails?.FlightNumber || 'Flight'}
                                            </p>
                                        </div>

                                        <div className="flex-1 text-right">
                                            <p className="text-lg font-bold text-gray-900">
                                                {segment.ArrivalAirport?.cityCode || 'BLR'}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                {segment.ArrivalAirport?.city || 'Bengaluru'}
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                {segment.ArrivalAirport?.terminal || 'N/A'}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {new Date(segment.ArrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>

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

                {/* ── Cabin Class Tabs ─────────────────────────────────────── */}
                <div className="px-6 pt-4">
                    <div className="flex gap-6 overflow-x-auto border-b border-gray-200">
                        {sortedCabinNames.map((cabinName) => {
                            const fares = groupedFares[cabinName] || [];
                            const color = getCabinColor(cabinName);
                            const minFare = fares.length > 0
                                ? Math.min(...fares.map((f: any) => f?.priceSummary?.AdultFare?.total || 0))
                                : 0;
                            const isActive = activeTab === cabinName;

                            // Color mapping for active tabs
                            const activeColorMap: { [key: string]: string } = {
                                amber: 'border-amber-500 text-amber-700',
                                purple: 'border-purple-500 text-purple-700',
                                blue: 'border-blue-500 text-blue-700',
                                green: 'border-green-500 text-green-700',
                                gray: 'border-gray-500 text-gray-700'
                            };

                            const inactiveColorMap: { [key: string]: string } = {
                                amber: 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                                purple: 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                                blue: 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                                green: 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                                gray: 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            };

                            const colorClass = isActive ? activeColorMap[color] : inactiveColorMap[color];

                            return (
                                <button
                                    key={cabinName}
                                    onClick={() => setActiveTab(cabinName)}
                                    className={`pb-3 text-left border-b-2 transition-colors ${colorClass}`}
                                >
                                    <div className="font-semibold text-sm">{cabinName}</div>
                                    <div className="text-xs text-gray-400">
                                        Starting at {formatCurrency(minFare)}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        {getCabinDescription(cabinName)}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* ── Fare Options by Active Tab ─────────────────────────── */}
                <div className="flex-1 px-6 py-4">
                    {activeTab && groupedFares[activeTab] && groupedFares[activeTab].length > 0 && (
                        <div className="w-full">
                            {/* Fare Options for this cabin class - HORIZONTAL LAYOUT */}
                            <div className="flex gap-4 overflow-x-auto pb-2">
                                {groupedFares[activeTab].map((fareOption: any) => (
                                    <div key={fareOption.fareId} className="min-w-[320px] max-w-[380px] flex-shrink-0">
                                        <FareOptionRow
                                            fareOption={fareOption}
                                            cabinColor={getCabinColor(activeTab)}
                                            isSelected={selectedFareId === fareOption.fareId}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {errorBanner && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-start gap-2 border border-red-100 mt-4">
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