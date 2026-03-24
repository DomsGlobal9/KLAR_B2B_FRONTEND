import React, { useState } from 'react';
import {
  X,
  CreditCard,
  Briefcase,
  Coffee,
  Check,
  Plane,
  Clock,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Loader2
} from 'lucide-react';
import { checkPriceAvailability } from '@/api/flights.api';
import { getFareRule } from '@/api/flights.api';
import FareRuleCard from './returnFareRuleCardProp';
import { useNavigate } from 'react-router-dom';

interface ReturnFareDetailsCardProps {
    isOpen: boolean;
    onClose: () => void;
    departureFlight: any;
    returnFlight: any;
    totalFare?: number;
    currency?: string;
    onConfirm: (selectedDepartureFareId: string, selectedReturnFareId: string) => void;
    fromLocation?: { code: string; city: string };
    toLocation?: { code: string; city: string };
    travelDates?: { departure: string; return: string };
    departureFareId?: string;
    returnFareId?: string;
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
    travelDates,
    departureFareId,
    returnFareId
}: ReturnFareDetailsCardProps) {
    const [selectedDepartureFare, setSelectedDepartureFare] = useState<string | null>(null);
    const [selectedReturnFare, setSelectedReturnFare] = useState<string | null>(null);
    const [activeFlightTab, setActiveFlightTab] = useState<'departure' | 'return'>('departure');
    const [showFareRuleCard, setShowFareRuleCard] = useState(false);
    const [selectedFareRuleData, setSelectedFareRuleData] = useState<any>(null);
    const [selectedFareType, setSelectedFareType] = useState<string>('');
    const [showFilters, setShowFilters] = useState(false);
    const [errorBanner, setErrorBanner] = useState<string | null>(null);
    const [isVerifyingPrice, setIsVerifyingPrice] = useState(false);
    const navigate = useNavigate();

    if (!isOpen) return null;
    if (!departureFlight?.data || !returnFlight?.data) return null;

    const departureData = departureFlight.data;
    const returnData = returnFlight.data;
    const departureFareOptions = departureData.fareOptions || [];
    const returnFareOptions = returnData.fareOptions || [];

    const [departureFareRule, setDepartureFareRule] = useState<any>(null);
    const [returnFareRule, setReturnFareRule] = useState<any>(null);

    // ── All original logic untouched ─────────────────────────────────
    const formatDuration = (minutes: number) => {
        if (!minutes) return 'N/A';
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    const formatTime = (timeString: string) => {
        if (!timeString) return 'N/A';
        if (timeString.includes('T')) {
            const date = new Date(timeString);
            return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        }
        return timeString;
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        if (dateString.includes('T')) {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', weekday: 'short' });
        }
        if (dateString.includes('/')) {
            const [day, month, year] = dateString.split('/');
            const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
            return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', weekday: 'short' });
        }
        return dateString;
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency', currency: currency,
            minimumFractionDigits: 0, maximumFractionDigits: 0,
        }).format(amount);
    };

    const extractFareDetails = (fare: any) => {
        if (!fare) return { baseFare: 0, taxesAndFees: 0, totalFare: 0, baggage: null, cabinClass: 'ECONOMY', fareBasis: 'N/A', isRefundable: false, bookingClass: 'N/A', seatsRemaining: 0, mealIncluded: false };
        if (fare.fd?.ADULT?.fC) {
            const fC = fare.fd.ADULT.fC;
            return {
                baseFare: fC.BF || 0, taxesAndFees: fC.TAF || 0,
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
        return { baseFare: 0, taxesAndFees: 0, totalFare: 0, baggage: null, cabinClass: 'ECONOMY', fareBasis: 'N/A', isRefundable: false, bookingClass: 'N/A', seatsRemaining: 0, mealIncluded: false };
    };

    const handleFareSelect = async (flightType: 'departure' | 'return', fareId: string) => {
        console.log('Fare ID clicked:', fareId);
        console.log('Flight Type:', flightType);
        try {
            const fareRuleResponse = await getFareRule(fareId);
            console.log('Fare rule fetched for ID:', fareId);
            console.log('Fare rule response:', fareRuleResponse);
            setSelectedFareRuleData({ ...fareRuleResponse, fareId });
            setSelectedFareType(flightType === 'departure' ? 'Departure' : 'Return');
            setShowFareRuleCard(true);
            if (flightType === 'departure') setDepartureFareRule(fareRuleResponse);
            else setReturnFareRule(fareRuleResponse);
        } catch (error) {
            console.error(`Failed to fetch fare rule for ${flightType} with ID ${fareId}:`, error);
        }
    };

    const calculateTotalSelectedFare = () => {
        let total = 0;
        if (selectedDepartureFare) {
            const f = departureFareOptions.find((f: any) => f.id === selectedDepartureFare);
            if (f) total += extractFareDetails(f).totalFare;
        }
        if (selectedReturnFare) {
            const f = returnFareOptions.find((f: any) => f.id === selectedReturnFare);
            if (f) total += extractFareDetails(f).totalFare;
        }
        return total;
    };

    const handleConfirm = async () => {
        if (selectedDepartureFare && selectedReturnFare) {
            setIsVerifyingPrice(true);
            setErrorBanner(null);
            try {
                const priceIds = [selectedDepartureFare, selectedReturnFare];
                // Extract searchId from flight data (segment ID needed by TripJack review API)
                const searchId = departureFlight?.data?.searchId ||
                    departureFlight?.data?.segmentId ||
                    departureFareId || undefined;
                const priceAvailabilityResponse = await checkPriceAvailability(priceIds, searchId);
                if (priceAvailabilityResponse?.data?.isPriceAvailable === false) {
                    setErrorBanner('Some fares are no longer available at the selected price. Please choose different fares.');
                    setIsVerifyingPrice(false);
                    return;
                }
                sessionStorage.setItem('selectedDepartureFareId', selectedDepartureFare);
                sessionStorage.setItem('selectedReturnFareId', selectedReturnFare);
                sessionStorage.setItem('departureFlightData', JSON.stringify(departureFlight));
                sessionStorage.setItem('returnFlightData', JSON.stringify(returnFlight));
                const departureFareIndex = departureFareOptions.findIndex((f: any) => f.id === selectedDepartureFare);
                const returnFareIndex = returnFareOptions.findIndex((f: any) => f.id === selectedReturnFare);
                sessionStorage.setItem('selectedDepartureFareIndex', departureFareIndex.toString());
                sessionStorage.setItem('selectedReturnFareIndex', returnFareIndex.toString());
                sessionStorage.setItem('totalRoundTripFare', calculateTotalSelectedFare().toString());
                sessionStorage.setItem('currency', currency);
                sessionStorage.setItem('priceAvailabilityResponse', JSON.stringify(priceAvailabilityResponse));
                const bookingData = {
                    departureFareId: selectedDepartureFare, returnFareId: selectedReturnFare,
                    departureFlight, returnFlight, totalFare: calculateTotalSelectedFare(),
                    currency, fromLocation, toLocation, travelDates,
                    priceAvailability: priceAvailabilityResponse?.data,
                    timestamp: new Date().toISOString()
                };
                sessionStorage.setItem('roundTripBookingData', JSON.stringify(bookingData));
                onClose();
                navigate('/booking/traveller-info', {
                    state: { departureFareId: selectedDepartureFare, returnFareId: selectedReturnFare, priceAvailability: priceAvailabilityResponse?.data }
                });
            } catch (error: any) {
                console.error('Error verifying price:', error);
                setErrorBanner(error.response?.data?.message || error.message || 'Failed to check fare availability. Please try again.');
            } finally {
                setIsVerifyingPrice(false);
            }
        }
    };
    // ─────────────────────────────────────────────────────────────────

    // Color styles to cycle through for fare cards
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

    // SVG check/cross icons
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

    // ── Fare card ─────────────────────────────────────────────────────
    const FareCard = ({ fareOption, flightType, index }: { fareOption: any; flightType: 'departure' | 'return', index: number }) => {
        const selectedFare = flightType === 'departure' ? selectedDepartureFare : selectedReturnFare;
        const isSelected = selectedFare === fareOption.id;
        const details = extractFareDetails(fareOption);
        const lowSeat = details.seatsRemaining <= 4;
        const { card, gradient, badge, body } = getFareCardClasses(index, isSelected);

        return (
            <div
                onClick={() => handleFareSelect(flightType, fareOption.id)}
                className={`flex-none w-64 rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 ${card}`}
            >
                {/* Gradient background header */}
                <div className={`${gradient} px-4 pt-4 pb-3`}>
                    {/* Selected stripe */}
                    {isSelected && (
                        <div className="h-1 w-full bg-gradient-to-r from-blue-500 to-indigo-400 rounded-full mb-3 -mx-4 -mt-4 px-0" style={{ marginLeft: '-16px', marginRight: '-16px', marginTop: '-16px', width: 'calc(100% + 32px)' }} />
                    )}

                    {/* Price + check */}
                    <div className="flex items-start justify-between mb-1">
                        <div>
                            <p className="text-2xl font-bold text-gray-900 leading-none tracking-tight">
                                {formatCurrency(details.totalFare)}
                            </p>
                            <p className="text-[10px] text-gray-400 mt-1">
                                Base {formatCurrency(details.baseFare)} + Tax {formatCurrency(details.taxesAndFees)}
                            </p>
                        </div>
                        {isSelected && (
                            <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                                    <path d="M2 6l3 3 5-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                        )}
                    </div>

                    {/* Fare name + seats */}
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <span className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full ${badge}`}>
                            {fareOption.fareIdentifier || 'STANDARD'}
                        </span>
                        <span className={`text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full border ${lowSeat ? 'bg-red-50 text-red-600 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                            {details.seatsRemaining} seats left
                        </span>
                    </div>
                </div>

                {/* White body */}
                <div className={`${body} px-4 pb-3 pt-1`}>
                    <SectionLabel label="Baggage" />
                    <FeatureRow ok label={`${details.baggage?.cB || 'N/A'} Cabin Baggage`} />
                    <FeatureRow ok label={`${details.baggage?.iB || 'N/A'} Check-in Baggage`} />

                    <SectionLabel label="Flexibility" />
                    <FeatureRow ok={details.isRefundable} label={details.isRefundable ? 'Refundable' : 'Non-Refundable'} />
                    {fareOption.fareIdentifier === 'SPECIAL_RETURN' && (
                        <FeatureRow ok={!!fareOption.icca} label={`Co-traveller change: ${fareOption.icca ? 'Allowed' : 'Not allowed'}`} />
                    )}

                    <SectionLabel label="Seats, Meals & More" />
                    <FeatureRow ok label={`${details.cabinClass} · Class ${details.bookingClass}`} />
                    <FeatureRow ok={details.mealIncluded} label={details.mealIncluded ? 'Meal Included' : 'Meal Not Included'} />

                    {fareOption.fareIdentifier === 'SPECIAL_RETURN' && fareOption.msri?.length > 0 && (
                        <>
                            <SectionLabel label="Return Pairing" />
                            <FeatureRow ok label={`Paired with: ${fareOption.msri.join(', ')}`} />
                        </>
                    )}

                    <div className="mt-2 pt-2 border-t border-gray-100 text-[10px] text-gray-400">
                        Fare Basis: {details.fareBasis}
                    </div>
                </div>
            </div>
        );
    };

    // ── Flight summary strip ──────────────────────────────────────────
    const FlightStrip = ({ flightData, type }: { flightData: any; type: 'departure' | 'return' }) => {
        const seg0 = flightData.segments?.[0];
        const segLast = flightData.segments?.[flightData.segments.length - 1];
        const isDep = type === 'departure';
        const date = isDep ? travelDates?.departure : travelDates?.return;

        return (
            <div className="flex items-center gap-4 flex-wrap bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-5">
                <div>
                    <p className="text-sm font-bold text-gray-900">{flightData.airlines?.[0]?.name}</p>
                    <p className="text-xs text-gray-400">{flightData.flightNumbers?.join(' · ')}</p>
                </div>
                <div className="w-px h-8 bg-gray-200" />
                <div className="flex items-center gap-3">
                    <div className="text-center">
                        <p className="text-lg font-bold text-gray-900">{flightData.departure?.airportCode}</p>
                        <p className="text-xs font-semibold text-gray-600">{formatTime(seg0?.dt)}</p>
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
                        <p className="text-xs font-semibold text-gray-600">{formatTime(segLast?.at)}</p>
                        <p className="text-[10px] text-gray-400">{flightData.arrival?.city}</p>
                    </div>
                </div>
                {date && (
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${isDep ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-green-50 text-green-600 border-green-200'}`}>
                        {formatDate(date)}
                    </span>
                )}
            </div>
        );
    };

    const totalSelectedFare = calculateTotalSelectedFare();
    const bothSelected = !!selectedDepartureFare && !!selectedReturnFare;

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">

                {/* ── Header ───────────────────────────────────────────── */}
                <div className="px-6 pt-5 pb-0 border-b border-gray-100">
                    <div className="flex items-start justify-between mb-4">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Select Fare Options</h2>
                            <p className="text-xs text-gray-500 mt-0.5">Choose fare for both departure and return flights</p>
                        </div>
                        <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                            <X size={15} className="text-gray-600" />
                        </button>
                    </div>

                    {/* Route strip */}
                    {fromLocation && toLocation && (
                        <div className="flex items-center gap-2 flex-wrap bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 mb-4 text-xs">
                            <span className="font-bold text-gray-900">{fromLocation.city}</span>
                            <span className="text-gray-400">({fromLocation.code})</span>
                            <ArrowRight size={11} className="text-gray-400" />
                            <span className="font-bold text-gray-900">{toLocation.city}</span>
                            <span className="text-gray-400">({toLocation.code})</span>
                            {travelDates?.departure && (
                                <span className="bg-blue-50 text-blue-600 border border-blue-200 rounded-full px-2 py-0.5 text-[10.5px] font-semibold">
                                    {formatDate(travelDates.departure)}
                                </span>
                            )}
                            <span className="text-gray-300 mx-1">|</span>
                            <span className="font-bold text-gray-900">{toLocation.city}</span>
                            <span className="text-gray-400">({toLocation.code})</span>
                            <ArrowRight size={11} className="text-gray-400" />
                            <span className="font-bold text-gray-900">{fromLocation.city}</span>
                            <span className="text-gray-400">({fromLocation.code})</span>
                            {travelDates?.return && (
                                <span className="bg-green-50 text-green-600 border border-green-200 rounded-full px-2 py-0.5 text-[10.5px] font-semibold">
                                    {formatDate(travelDates.return)}
                                </span>
                            )}
                        </div>
                    )}

                    {/* Tabs */}
                    <div className="flex">
                        {(['departure', 'return'] as const).map(tab => {
                            const isActive = activeFlightTab === tab;
                            const isDep = tab === 'departure';
                            const hasSelection = isDep ? !!selectedDepartureFare : !!selectedReturnFare;
                            return (
                                <button
                                    key={tab}
                                    onClick={() => setActiveFlightTab(tab)}
                                    className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all ${
                                        isActive
                                            ? isDep ? 'border-blue-600 text-blue-600' : 'border-green-600 text-green-600'
                                            : 'border-transparent text-gray-400 hover:text-gray-600'
                                    }`}
                                >
                                    {isDep ? <ArrowRight size={14} /> : <ArrowLeft size={14} />}
                                    {isDep ? 'Departure Flight' : 'Return Flight'}
                                    {hasSelection && (
                                        <span className="text-[10px] bg-green-50 text-green-600 border border-green-200 rounded-full px-2 py-0.5">
                                            Selected
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* ── Scrollable content ────────────────────────────────── */}
                <div className="overflow-y-auto flex-1 px-6 py-5">
                    {activeFlightTab === 'departure' && (
                        <>
                            <FlightStrip flightData={departureData} type="departure" />
                            <p className="text-sm font-bold text-gray-700 mb-3">
                                Select Departure Fare ({departureFareOptions.length} options)
                            </p>
                            <div className="flex gap-3 overflow-x-auto pb-2">
                                {departureFareOptions.map((fare: any, idx: number) => (
                                    <FareCard key={fare.id} fareOption={fare} flightType="departure" index={idx} />
                                ))}
                            </div>
                        </>
                    )}
                    {activeFlightTab === 'return' && (
                        <>
                            <FlightStrip flightData={returnData} type="return" />
                            <p className="text-sm font-bold text-gray-700 mb-3">
                                Select Return Fare ({returnFareOptions.length} options)
                            </p>
                            <div className="flex gap-3 overflow-x-auto pb-2">
                                {returnFareOptions.map((fare: any, idx: number) => (
                                    <FareCard key={fare.id} fareOption={fare} flightType="return" index={idx} />
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* ── Footer ───────────────────────────────────────────── */}
                <div className="border-t border-gray-100 px-6 py-4 flex items-center justify-between flex-wrap gap-3">
                    <div>
                        <p className="text-xs text-gray-500 mb-1">Total for round trip</p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-extrabold text-gray-900 tracking-tight">
                                {formatCurrency(totalSelectedFare || totalFare || 0)}
                            </span>
                            <span className="text-xs text-gray-400">for 1 adult</span>
                        </div>
                        {!bothSelected && (
                            <div className="flex items-center gap-1.5 mt-1.5 text-xs text-amber-600">
                                <AlertCircle size={12} />
                                Please select both departure and return fares to continue
                            </div>
                        )}
                    </div>
                    <div className="flex gap-2.5">
                        <button
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirm}
                            disabled={!bothSelected || isVerifyingPrice}
                            className={`px-7 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                                bothSelected && !isVerifyingPrice
                                    ? 'bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-md shadow-blue-200 hover:from-blue-600 hover:to-blue-800'
                                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            }`}
                        >
                            {isVerifyingPrice ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Verifying fare...
                                </>
                            ) : (
                                'Continue to Book'
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Fare Rule Card — logic untouched */}
            {showFareRuleCard && selectedFareRuleData && (
                <FareRuleCard
                    isOpen={showFareRuleCard}
                    onClose={() => { console.log('Fare rule card closed without selection'); setShowFareRuleCard(false); }}
                    fareRuleData={selectedFareRuleData}
                    onSelect={() => {
                        console.log('Fare selected and confirmed');
                        const fareId = selectedFareRuleData.fareId || selectedFareRuleData.id;
                        console.log('Selected Fare ID:', fareId);
                        console.log('Fare Type:', selectedFareType);
                        console.log('Active Flight Tab:', activeFlightTab);
                        if (selectedFareType === 'Departure' || activeFlightTab === 'departure') {
                            if (fareId) { console.log('Setting departure fare ID:', fareId); setSelectedDepartureFare(fareId); }
                        }
                        if (selectedFareType === 'Return' || activeFlightTab === 'return') {
                            if (fareId) { console.log('Setting return fare ID:', fareId); setSelectedReturnFare(fareId); }
                        }
                        setShowFareRuleCard(false);
                    }}
                    onCancel={() => {
                        console.log('Fare selection cancelled');
                        if (selectedFareType === 'Departure' || activeFlightTab === 'departure') { console.log('Clearing departure fare rule data'); setDepartureFareRule(null); }
                        if (selectedFareType === 'Return' || activeFlightTab === 'return') { console.log('Clearing return fare rule data'); setReturnFareRule(null); }
                        setShowFareRuleCard(false);
                    }}
                    fareType={selectedFareType}
                    currency={currency}
                    setActiveFlightTab={setActiveFlightTab}
                />
            )}
        </div>
    );
}