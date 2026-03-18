import { useState } from 'react';
import {
    X, Check, ArrowRight,
    AlertCircle, Loader2
} from 'lucide-react';
import { getFareRule } from '@/api/flights.api';
import MultiFareRuleCard from './MultiFareRuleCard';

interface MultiFareDetailsCardProps {
    isOpen: boolean;
    onClose: () => void;
    flightDetails: any;
    segmentId: string;
    fromLocation?: { code: string; city: string };
    toLocation?: { code: string; city: string };
    travelDate?: string;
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
    travelDate
}: MultiFareDetailsCardProps) {
    const [selectedFareId, setSelectedFareId] = useState<string | null>(null);
    const [fareRuleData, setFareRuleData] = useState<FareRuleData | null>(null);
    const [isLoadingFareRule, setIsLoadingFareRule] = useState(false);
    const [fareRuleError, setFareRuleError] = useState<string | null>(null);
    const [showFareRuleCard, setShowFareRuleCard] = useState(false);

    if (!isOpen) return null;
    if (!flightDetails?.data) return null;

    const flightData = flightDetails.data;
    const fareOptions = flightData.fareOptions || [];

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

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

    const extractFareDetails = (fare: any) => {
        // console.log("fare", fare);
        const empty = { baseFare: 0, taxesAndFees: 0, totalFare: 0, baggage: null, cabinClass: 'ECONOMY', fareBasis: 'N/A', isRefundable: false, bookingClass: 'N/A', seatsRemaining: 0, mealIncluded: false };
        if (fare.fd?.ADULT?.fC) {
            const fC = fare.fd.ADULT.fC;
            return { baseFare: fC.BF || 0, taxesAndFees: fC.TAF || 0, totalFare: fC.TF || (fC.BF + fC.TAF) || 0, baggage: fare.fd.ADULT.bI || null, cabinClass: fare.fd.ADULT.cc || 'ECONOMY', fareBasis: fare.fd.ADULT.fB || 'N/A', isRefundable: fare.fd.ADULT.rT === 1, bookingClass: fare.fd.ADULT.cB || 'N/A', seatsRemaining: fare.fd.ADULT.sR || 0, mealIncluded: fare.fd.ADULT.mI || false };
        }
        if (fare.fC) {
            return { baseFare: fare.fC.BF || 0, taxesAndFees: fare.fC.TAF || 0, totalFare: fare.fC.TF || (fare.fC.BF + fare.fC.TAF) || 0, baggage: fare.bI || null, cabinClass: fare.cc || 'ECONOMY', fareBasis: fare.fB || 'N/A', isRefundable: fare.rT === 1, bookingClass: fare.cB || 'N/A', seatsRemaining: fare.sR || 0, mealIncluded: fare.mI || false };
        }
        return empty;
    };

    const handleFareSelect = async (fareId: string) => {
        setSelectedFareId(fareId);
        setFareRuleError(null);
        setIsLoadingFareRule(true);
        try {
            const response = await getFareRule(fareId);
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
        const sf = fareOptions.find((f: any) => f.id === selectedFareId);
        return sf ? extractFareDetails(sf).totalFare : 0;
    };

    // ── Fare card component ───────────────────────────────────────────────────
    const FareCard = ({ fareOption, index }: { fareOption: any; index: number }) => {
        // console.log("fareOption", fareOption);
        const details = extractFareDetails(fareOption);
        const isSelected = selectedFareId === fareOption.id;
        const isLoading = isLoadingFareRule && isSelected;
        const lowSeat = details.seatsRemaining <= 4;
        const { card, gradient, badge, body } = getFareCardClasses(index, isSelected);

        return (
            <div
                onClick={() => handleFareSelect(fareOption.id)}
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
                            {fareOption.fareIdentifier || 'STANDARD'}
                        </span>
                        <span className={`text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full border ${lowSeat ? 'bg-red-50 text-red-600 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                            {details.seatsRemaining} seats left
                        </span>
                    </div>
                </div>

                {/* Body */}
                <div className={`${body} px-4 pb-3 pt-1`}>
                    <SectionLabel label="Baggage" />
                    <FeatureRow ok label={`${details.baggage?.cB || '7 Kg'} Cabin Baggage`} />
                    <FeatureRow ok label={`${details.baggage?.iB || 'Not included'} Check-in Baggage`} />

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

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[99vh] overflow-hidden flex flex-col">

                {/* ── Header ───────────────────────────────────────────── */}
                <div className="px-6 py-2">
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

                    {/* Route strip */}
                    {/* {fromLocation && toLocation && (
                        <div className="flex items-center gap-2 flex-wrap bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 mb-4 text-xs">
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
                </div>

                {/* ── Flight summary strip ──────────────────────────────── */}
                <div className="mx-6 bg-gray-50 border border-gray-200 rounded-xl px-4 py-1 flex items-center gap-4 flex-wrap">
                    <div>
                        <p className="text-sm font-bold text-gray-900">{flightData.airlines?.[0]?.name}</p>
                        <p className="text-xs text-gray-400">{flightData.flightNumbers?.join(' · ')}</p>
                    </div>
                    <div className="w-px h-8 bg-gray-200" />
                    <div className="flex items-center gap-3">
                        <div className="text-center">
                            <p className="text-lg font-bold text-gray-900">{flightData.departure?.airportCode}</p>
                            <p className="text-xs font-semibold text-gray-600">{formatTime(flightData.departure?.time)}</p>
                            <p className="text-[10px] text-gray-400">{flightData.departure?.city}</p>
                        </div>
                        <div className="text-center min-w-[80px]">
                            <p className="text-[10px] text-gray-400 mb-1">{formatDuration(flightData.totalDuration)}</p>
                            <div className="relative h-[2px] bg-gray-200">
                                {flightData.totalStops > 0 && (
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-amber-400 border-2 border-white ring-[1.5px] ring-amber-400" />
                                )}
                            </div>
                            <p className={`text-[10px] font-semibold mt-1 ${flightData.totalStops === 0 ? 'text-green-500' : 'text-amber-500'}`}>
                                {flightData.totalStops === 0 ? 'Non-stop' : `${flightData.totalStops} stop`}
                            </p>
                        </div>
                        <div className="text-center">
                            <p className="text-lg font-bold text-gray-900">{flightData.arrival?.airportCode}</p>
                            <p className="text-xs font-semibold text-gray-600">{formatTime(flightData.arrival?.time)}</p>
                            <p className="text-[10px] text-gray-400">{flightData.arrival?.city}</p>
                        </div>
                    </div>
                </div>

                {/* ── Scrollable fare cards ─────────────────────────────── */}
                <div className="overflow-y-auto flex-1 px-6 py-5">
                    <p className="text-sm font-bold text-gray-700 mb-3">
                        Available Fare Options ({fareOptions.length})
                    </p>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                        {fareOptions.map((fareOption: any, idx: number) => (
                            <FareCard key={fareOption.id || idx} fareOption={fareOption} index={idx} />
                        ))}
                    </div>

                    {fareRuleError && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700">
                            <AlertCircle size={14} />
                            {fareRuleError}
                        </div>
                    )}

                    {!selectedFareId && (
                        <div className="flex items-center gap-1.5 mt-4 text-xs text-amber-600">
                            <AlertCircle size={12} />
                            Click a fare card above to view rules and confirm your selection
                        </div>
                    )}
                </div>
            </div>

            {showFareRuleCard && fareRuleData && selectedFareId && (
                <MultiFareRuleCard
                    isOpen={showFareRuleCard}
                    onClose={() => { setShowFareRuleCard(false); setFareRuleData(null); }}
                    fareRuleData={fareRuleData}
                    fareType={fareOptions.find((f: { id: string }) => f.id === selectedFareId)?.fareIdentifier || 'STANDARD'}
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