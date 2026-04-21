import { X, Clock, Plane, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { getFareRule } from '../../../../api/flightService.api';
import ReturnFareRuleCard from './ReturnFareRuleCard';

interface ReturnFareDetailsCardProps {
    fare: any;
    onClose: () => void;
    onConfirm: (selectedFareId: string, selectedFareDetails: any) => void;
    flightType?: 'departure' | 'return';
}

// Colour palette for fare cards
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

const getFareCardClasses = (index: number, isSelected: boolean) => {
    if (isSelected) {
        return {
            card: 'border-2 border-blue-500 shadow-lg shadow-blue-100',
            gradient: 'bg-gradient-to-br from-blue-50 via-indigo-50 to-white',
            badge: 'bg-blue-100 text-blue-800 border border-blue-200',
            body: 'bg-blue-50/30',
        };
    }
    return (fareStyles[index % fareStyles.length] || fareStyles[0]);
};

// SVG helpers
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

const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
};

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

const getStopText = (stops: number) => {
    if (stops === 0) return 'Non-stop';
    if (stops === 1) return '1 Stop';
    return `${stops} Stops`;
};

// Helper function to transform backend fare data to component format
const transformFareData = (fare: any) => {
    if (!fare?.data?.fares) return [];

    return fare.data.fares.map((fareItem: any, index: number) => {
        const adultFare = fareItem.FareDetails?.AdultFare || fareItem.passengerBreakup?.AdultFare || {};
        const fareComponents = adultFare.FareComponents || {};
        const baggageInfo = adultFare.BaggageInfo || {};
        const additionalFare = adultFare.AdditionalFareComponents?.TotalAdditionalFare || {};

        // Calculate total fare
        const totalFare = fareComponents.TotalFare || fareComponents.NetFare || fareItem.priceSummary?.AdultFare?.total || 0;
        const baseFare = fareComponents.BaseFare || fareItem.priceSummary?.AdultFare?.baseFare || 0;

        // Calculate tax fare
        let taxFare = fareComponents.TotalAdditionalFare || fareItem.priceSummary?.AdultFare?.tax || 0;
        if (taxFare === 0 && Object.keys(additionalFare).length > 0) {
            taxFare = Object.values(additionalFare).reduce((sum: number, val: any) => sum + (typeof val === 'number' ? val : 0), 0);
        }

        // Extract baggage info
        let cabinBaggage = "7 Kg";
        let checkInBaggage = "15 kg";

        if (baggageInfo.ClassCode) {
            cabinBaggage = baggageInfo.ClassCode;
        }
        if (baggageInfo.CheckInBaggage) {
            checkInBaggage = baggageInfo.CheckInBaggage;
        }

        // Get fare identifier
        const fareIdentifier = fareItem.FareIdentifierType ||
            (fareItem.meta?.fareType) ||
            `FARE ${index + 1}`;

        // Get seats remaining
        const seatsRemaining = adultFare.SeatsRemaining || 9;

        // Check if refundable
        const isRefundable = adultFare.RefundableType === 1;

        // Get cabin class
        const cabinClass = adultFare.CabinClass || "ECONOMY";
        const classCode = adultFare.ClassCode || "N/A";

        // Get fare basis
        const fareBasis = adultFare.FareBasis || "N/A";

        // Check if meal included (you might need to determine this from your data)
        const mealIncluded = fareItem.mealIncluded || false;

        return {
            id: fareItem.fareId || fareItem.SegmentID || `fare_${index}`,
            fareIdentifier: fareIdentifier,
            fd: {
                ADULT: {
                    fC: {
                        TF: totalFare,
                        BF: baseFare,
                        TAF: taxFare
                    },
                    bI: {
                        cB: cabinBaggage,
                        iB: checkInBaggage
                    },
                    rT: isRefundable ? 1 : 0,
                    sR: seatsRemaining,
                    cc: cabinClass,
                    cB: classCode,
                    mI: mealIncluded,
                    fB: fareBasis
                }
            }
        };
    });
};

export default function ReturnFareDetailsCard({ fare, onClose, onConfirm, flightType }: ReturnFareDetailsCardProps) {
    const [expandedSections, setExpandedSections] = useState<string[]>(['flight-summary']);
    const [selectedFareId, setSelectedFareId] = useState<string | null>(null);
    const [selectedFareDetails, setSelectedFareDetails] = useState<any>(null);
    const [showFareRuleCard, setShowFareRuleCard] = useState(false);
    const [fareRuleData, setFareRuleData] = useState<any>(null);
    const [loadingFareId, setLoadingFareId] = useState<string | null>(null);
    const [errorBanner, setErrorBanner] = useState<string | null>(null);

    const toggleSection = (sectionId: string) => {
        setExpandedSections(prev =>
            prev.includes(sectionId) ? prev.filter(id => id !== sectionId) : [...prev, sectionId]
        );
    };

    const isSectionExpanded = (sectionId: string) => expandedSections.includes(sectionId);

    // Transform the fare data
    const fareOptions = transformFareData(fare);

    const handleFareSelect = async (fareOption: any) => {
        setSelectedFareId(fareOption.id);
        setSelectedFareDetails(fareOption);
        setErrorBanner(null);

        // Fetch fare rules for the selected fare
        try {
            setLoadingFareId(fareOption.id);
            const response = await getFareRule({
                flowType: "SEARCH",
                id: fareOption.id
            });
            console.log(JSON.stringify(response, null, 2));

            // Check if response is valid - UPDATED CONDITION
            // The response has fareRule object directly, not nested in data.fareRules
            if (response?.fareRule && Object.keys(response.fareRule).length > 0) {
                setFareRuleData(response);
                setShowFareRuleCard(true);
            } else {
                setErrorBanner('Fare rules not available for this option. Please try another fare.');
            }
        } catch (error) {
            console.error('Error fetching fare rule:', error);
            setErrorBanner('Failed to fetch fare rules. Please try again.');
        } finally {
            setLoadingFareId(null);
        }
    };

    const handleConfirmFareRule = () => {
        if (selectedFareId && selectedFareDetails) {
            // Store with flight type info
            const fareData = {
                fareId: selectedFareId,
                fareDetails: selectedFareDetails,
                flightType: flightType,
                timestamp: new Date().toISOString()
            };

            // Store based on flight type
            if (flightType === 'departure') {
                sessionStorage.setItem('selectedDepartureFareId', selectedFareId);
                sessionStorage.setItem('selectedDepartureFareData', JSON.stringify(fareData));
                console.log('✅ Departure fare ID stored from FareDetailsCard:', selectedFareId);
            } else {
                sessionStorage.setItem('selectedReturnFareId', selectedFareId);
                sessionStorage.setItem('selectedReturnFareData', JSON.stringify(fareData));
                console.log('✅ Return fare ID stored from FareDetailsCard:', selectedFareId);
            }

            onConfirm(selectedFareId, selectedFareDetails);
            setShowFareRuleCard(false);
            onClose();
        }
    };

    const handleCloseFareRule = () => {
        setShowFareRuleCard(false);
        setFareRuleData(null);
    };

    if (!fare?.data?.fares || fare.data.fares.length === 0) return null;

    const { data } = fare;
    const segments = data.segments || [];

    // Calculate flight summary data from segments
    const airlines = [...new Set(segments.map((s: any) => s.FlightDetails?.AirlineInfo?.AirlineName).filter(Boolean))];
    const flightNumbers = segments.map((s: any) => `${s.FlightDetails?.AirlineInfo?.AirlineCode} ${s.FlightDetails?.FlightNumber}`).filter(Boolean);
    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];
    const totalDuration = segments.reduce((total: number, segment: any) => total + (segment.Duration || 0), 0);
    const totalStops = segments.length - 1;

    // Fare card component
    const FareCard = ({ fareOption, index }: { fareOption: any; index: number }) => {
        const fd = fareOption?.fd?.ADULT;
        const fC = fd?.fC;
        const bI = fd?.bI;
        const isSelected = selectedFareId === fareOption.id;
        const isLoading = loadingFareId === fareOption.id;
        const lowSeat = (fd?.sR || 0) <= 4;
        const { card, gradient, badge, body } = getFareCardClasses(index, isSelected);

        const totalFare = fC?.TF || 0;
        const baseFare = fC?.BF || 0;
        const taxFare = fC?.TAF || 0;

        return (
            <div
                onClick={() => !isLoading && handleFareSelect(fareOption)}
                className={`flex-none w-64 rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 ${card} ${isLoading ? 'opacity-60 pointer-events-none' : ''}`}
            >
                {/* Gradient header */}
                <div className={`${gradient} px-4 pt-4 pb-3`}>
                    {/* Selected stripe */}
                    {isSelected && !isLoading && (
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
                            {fareOption.fareIdentifier || 'STANDARD'}
                        </span>
                        <span className={`text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full border ${lowSeat ? 'bg-red-50 text-red-600 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                            {fd?.sR || 0} seats left
                        </span>
                    </div>
                </div>

                {/* Body */}
                <div className={`${body} px-4 pb-3 pt-1`}>
                    <SectionLabel label="Baggage" />
                    <FeatureRow ok label={`${bI?.cB || 'N/A'} Cabin Baggage`} />
                    <FeatureRow ok label={`${bI?.iB || 'N/A'} Check-in Baggage`} />

                    <SectionLabel label="Flexibility" />
                    <FeatureRow ok={fd?.rT === 1} label={fd?.rT === 1 ? 'Refundable' : 'Non-Refundable'} />

                    <SectionLabel label="Seats, Meals & More" />
                    <FeatureRow ok label={`${fd?.cc || 'ECONOMY'} · Class ${fd?.cB || 'N/A'}`} />
                    <FeatureRow ok={!!fd?.mI} label={fd?.mI ? 'Meal Included' : 'Meal Not Included'} />

                    <div className="mt-2 pt-2 border-t border-gray-100 text-[10px] text-gray-400">
                        Fare Basis: {fd?.fB || 'N/A'}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <>
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">

                    {/* Header */}
                    <div className="px-6 pt-5 pb-4 border-b border-gray-100 flex items-start justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Select Fare for Return Flight</h2>
                            <p className="text-xs text-gray-500 mt-0.5">{fareOptions.length} fare options available</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                        >
                            <X size={15} className="text-gray-600" />
                        </button>
                    </div>

                    {/* Flight Summary */}
                    {/* {firstSegment && lastSegment && (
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
                                    <span>{airlines.join(', ')} · {flightNumbers.join(', ')}</span>
                                    {isSectionExpanded('flight-summary') ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </div>
                            </div>

                            {isSectionExpanded('flight-summary') && (
                                <div className="mt-3">
                                    {segments.map((segment: any, idx: number) => (
                                        <div key={idx} className="mb-4 last:mb-0">
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <p className="text-lg font-bold text-gray-900">{segment.DepartureAirport?.AirlineCode}</p>
                                                    <p className="text-sm text-gray-600">{segment.DepartureAirport?.city}</p>
                                                    <p className="text-xs text-gray-400">Terminal {segment.DepartureAirport?.terminal || 'N/A'}</p>
                                                    {segment.DepartureTime && (
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            {new Date(segment.DepartureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="text-center">
                                                    <Clock className="w-4 h-4 text-gray-400 mx-auto" />
                                                    <p className="text-xs text-gray-500 mt-0.5">{formatDuration(segment.Duration || 0)}</p>
                                                    <p className="text-xs font-semibold text-gray-600">{getStopText(segment.NumberOfStops || 0)}</p>
                                                    <p className="text-xs text-gray-400 mt-1">
                                                        {segment.FlightDetails?.AirlineInfo?.AirlineCode} {segment.FlightDetails?.FlightNumber}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-lg font-bold text-gray-900">{segment.ArrivalAirport?.AirlineCode}</p>
                                                    <p className="text-sm text-gray-600">{segment.ArrivalAirport?.city}</p>
                                                    <p className="text-xs text-gray-400">Terminal {segment.ArrivalAirport?.terminal || 'N/A'}</p>
                                                    {segment.ArrivalTime && (
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            {new Date(segment.ArrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            {idx < segments.length - 1 && (
                                                <div className="relative my-3">
                                                    <div className="absolute inset-0 flex items-center">
                                                        <div className="w-full border-t border-gray-200"></div>
                                                    </div>
                                                    <div className="relative flex justify-center">
                                                        <span className="bg-blue-50 px-2 text-xs text-gray-400">Layover</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )} */}

                    {/* Info message */}
                    <div className="mx-6 mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-blue-700">
                            <AlertCircle className="w-4 h-4" />
                            <p className="text-xs font-medium">Click on any fare to view rules and select for your return journey</p>
                        </div>
                    </div>

                    {/* Error Banner */}
                    {errorBanner && (
                        <div className="mx-6 mt-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-start gap-2 border border-red-100">
                            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span className="flex-1">{errorBanner}</span>
                            <button onClick={() => setErrorBanner(null)} className="hover:bg-red-100 p-1 rounded-full transition-colors">
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    )}

                    {/* Scrollable fare cards */}
                    <div className="overflow-y-auto flex-1 px-6 py-5">
                        <p className="text-sm font-bold text-gray-700 mb-3">
                            Select a Fare ({fareOptions.length} options)
                        </p>
                        <div className="flex gap-3 overflow-x-auto pb-2">
                            {fareOptions.map((fareOption: any, idx: number) => (
                                <FareCard key={fareOption.id || idx} fareOption={fareOption} index={idx} />
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4">
                        <div className="flex items-center justify-end gap-3">
                            <button
                                onClick={onClose}
                                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Fare Rule Card Modal */}
            {showFareRuleCard && fareRuleData && (
                <ReturnFareRuleCard
                    isOpen={showFareRuleCard}
                    onClose={handleCloseFareRule}
                    fareRuleData={fareRuleData}
                    onConfirm={handleConfirmFareRule}
                    fareType="Return Flight"
                    currency="INR"
                />
            )}
        </>
    );
}