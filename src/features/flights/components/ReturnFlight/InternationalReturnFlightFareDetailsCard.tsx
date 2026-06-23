import { X, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { getFareRule } from '@/api/flightService.api';
import InternationalReturnFlightFareRuleCard from './InternationalReturnFlightFareRuleCard';

interface InternationalReturnFlightFareDetailsCardProps {
    isOpen: boolean;
    onClose: () => void;
    fareData: any;
    flightType: 'departure' | 'return' | 'roundtrip';
    fromLocation?: { code: string; city: string };
    toLocation?: { code: string; city: string };
    travelDate?: string;
    onConfirm: (selectedFareId: string, selectedFareDetails: any) => void;
}

const getCabinDisplayName = (cabinClass: string): string => {
    if (!cabinClass) return 'Economy';
    const lower = cabinClass.toLowerCase();
    if (lower.includes('first')) return 'First Class';
    if (lower.includes('business')) return 'Business Class';
    if (lower.includes('premium') || lower.includes('premium economy')) return 'Premium Economy';
    if (lower.includes('economy')) return 'Economy';
    return cabinClass;
};

const getCabinOrder = (cabinClass: string): number => {
    const lower = cabinClass?.toLowerCase() || '';
    if (lower.includes('first')) return 0;
    if (lower.includes('business')) return 1;
    if (lower.includes('premium')) return 2;
    if (lower.includes('economy')) return 3;
    return 4;
};

const getCabinColor = (cabinClass: string): string => {
    const lower = cabinClass?.toLowerCase() || '';
    if (lower.includes('first')) return 'amber';
    if (lower.includes('business')) return 'purple';
    if (lower.includes('premium')) return 'blue';
    if (lower.includes('economy')) return 'green';
    return 'gray';
};

const getCabinDescription = (cabinClass: string): string => {
    const lower = cabinClass?.toLowerCase() || '';
    if (lower.includes('first')) return 'Ultimate luxury with exclusive services';
    if (lower.includes('business')) return 'Luxury experience with premium services';
    if (lower.includes('premium')) return 'Comfortable seating & priority check-in';
    if (lower.includes('economy')) return 'Affordable fares & value for money';
    return '';
};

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

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

const transformFareData = (fare: any) => {
    if (!fare?.data?.fares) return [];

    return fare.data.fares.map((fareItem: any, index: number) => {
        const adultFare = fareItem.FareDetails?.AdultFare || fareItem.passengerBreakup?.AdultFare || {};
        const fareComponents = adultFare.FareComponents || {};
        const baggageInfo = adultFare.BaggageInfo || {};
        const additionalFare = adultFare.AdditionalFareComponents?.TotalAdditionalFare || {};

        const totalFare = fareComponents.TotalFare || fareComponents.NetFare || fareItem.priceSummary?.AdultFare?.total || 0;
        const baseFare = fareComponents.BaseFare || fareItem.priceSummary?.AdultFare?.baseFare || 0;

        let taxFare = fareComponents.TotalAdditionalFare || fareItem.priceSummary?.AdultFare?.tax || 0;
        if (taxFare === 0 && Object.keys(additionalFare).length > 0) {
            taxFare = Object.values(additionalFare).reduce((sum: number, val: any) => sum + (typeof val === 'number' ? val : 0), 0);
        }

        let cabinBaggage = "7 Kg";
        let checkInBaggage = "15 kg";

        if (baggageInfo.ClassCode) {
            cabinBaggage = baggageInfo.ClassCode;
        }
        if (baggageInfo.CheckInBaggage) {
            checkInBaggage = baggageInfo.CheckInBaggage;
        }

        const fareIdentifier = fareItem.FareIdentifierType || (fareItem.meta?.fareType) || `FARE ${index + 1}`;
        const seatsRemaining = adultFare.SeatsRemaining || 9;
        const isRefundable = adultFare.RefundableType === 1;
        const cabinClass = adultFare.CabinClass || "ECONOMY";
        const classCode = adultFare.ClassCode || "N/A";
        const fareBasis = adultFare.FareBasis || "N/A";
        const mealIncluded = fareItem.mealIncluded || false;

        return {
            id: fareItem.fareId || fareItem.SegmentID || `fare_${index}`,
            fareIdentifier: fareIdentifier,
            cabinClass: cabinClass,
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

export default function InternationalReturnFlightFareDetailsCard({
    isOpen,
    onClose,
    fareData,
    flightType,
    fromLocation,
    toLocation,
    travelDate,
    onConfirm
}: InternationalReturnFlightFareDetailsCardProps) {
    const [selectedFareId, setSelectedFareId] = useState<string | null>(null);
    const [selectedFareDetails, setSelectedFareDetails] = useState<any>(null);
    const [showFareRuleCard, setShowFareRuleCard] = useState(false);
    const [fareRuleData, setFareRuleData] = useState<any>(null);
    const [loadingFareId, setLoadingFareId] = useState<string | null>(null);
    const [errorBanner, setErrorBanner] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<string>('');

    if (!isOpen) return null;

    const fareOptions = transformFareData(fareData);

    // Group fares by cabin class
    const groupedFares: { [key: string]: any[] } = {};
    fareOptions.forEach((fareOption: any) => {
        const cabinClass = fareOption.cabinClass || 'ECONOMY';
        const displayName = getCabinDisplayName(cabinClass);
        if (!groupedFares[displayName]) {
            groupedFares[displayName] = [];
        }
        groupedFares[displayName].push(fareOption);
    });

    const sortedCabinNames = Object.keys(groupedFares).sort((a, b) => {
        return getCabinOrder(a) - getCabinOrder(b);
    });

    if (sortedCabinNames.length > 0 && !activeTab) {
        setActiveTab(sortedCabinNames[0] as string);
    }

    const handleFareSelect = async (fareOption: any) => {
        setSelectedFareId(fareOption.id);
        setSelectedFareDetails(fareOption);
        setErrorBanner(null);

        try {
            setLoadingFareId(fareOption.id);
            const response = await getFareRule({
                flowType: "SEARCH",
                id: fareOption.id
            });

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
            const fareDataToStore = {
                fareId: selectedFareId,
                fareDetails: selectedFareDetails,
                flightType: flightType,
                timestamp: new Date().toISOString()
            };

            sessionStorage.setItem('selectedRoundTripFareId', selectedFareId);
            sessionStorage.setItem('selectedRoundTripFareData', JSON.stringify(fareDataToStore));
            sessionStorage.setItem('selectedDepartureFareId', selectedFareId);
            sessionStorage.setItem('selectedReturnFareId', selectedFareId);

            onConfirm(selectedFareId, selectedFareDetails);
            setShowFareRuleCard(false);
            onClose();
        }
    };

    const handleCloseFareRule = () => {
        setShowFareRuleCard(false);
        setFareRuleData(null);
    };

    const FareOptionRow = ({ fareOption, isSelected }: { fareOption: any; cabinColor: string; isSelected: boolean }) => {
        const fd = fareOption?.fd?.ADULT;
        const fC = fd?.fC;
        const bI = fd?.bI;
        const isLoading = loadingFareId === fareOption.id;
        const lowSeat = (fd?.sR || 0) <= 4;

        const totalFare = fC?.TF || 0;
        const baseFare = fC?.BF || 0;
        const taxFare = fC?.TAF || 0;
        const isRefundable = fd?.rT === 1;
        const isMealIncluded = fd?.mI || false;
        const cabinClass = fd?.cc || 'ECONOMY';
        const classCode = fd?.cB || 'N/A';
        const fareIdentifier = fareOption.fareIdentifier || 'STANDARD';
        const seatsRemaining = fd?.sR || 0;

        const cabinBaggage = bI?.cB || '7 Kgs';
        const checkInBaggage = bI?.iB || '15 Kgs';

        return (
            <div
                className={`border border-[#272E7CD9] rounded-lg p-8 mb-4 transition-all duration-200 min-h-[400px] flex flex-col ${isSelected ? 'border-2 border-blue-500 shadow-lg shadow-blue-100' : 'hover:border-gray-300'
                    } ${isLoading ? 'opacity-60 pointer-events-none' : 'cursor-pointer'}`}
                onClick={() => !isLoading && handleFareSelect(fareOption)}
            >
                {/* Price and Fare Name */}
                <div className="flex flex-col items-start gap-2 mb-4 pb-4 border-b border-gray-200">
                    <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-2xl font-bold text-gray-900">
                            {formatCurrency(totalFare)}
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
                    <span className={`text-sm font-bold text-gray-700`}>
                        {fareIdentifier}
                    </span>
                </div>

                {/* Details Grid - Row layout with items stacked vertically */}
                <div className="flex flex-col gap-3 flex-1">
                    {/* Baggage - Row 1 */}
                    <div>
                        <p className="text-xs font-bold text-gray-800 uppercase tracking-wide">Baggage</p>
                        <div className="mt-1 text-xs text-gray-600 space-y-1">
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

                    {/* Flexibility - Row 2 */}
                    <div>
                        <p className="text-xs font-bold text-gray-800 uppercase tracking-wide">Flexibility</p>
                        <div className="mt-1 text-xs text-gray-600">
                            <div className="flex items-start gap-1.5">
                                {isRefundable ? <GreenCheck /> : <RedCross />}
                                <span>{isRefundable ? 'Refundable' : 'Non-Refundable'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Seats, Meals & More - Row 3 */}
                    <div>
                        <p className="text-xs font-bold text-gray-800 uppercase tracking-wide">Seats, Meals & More</p>
                        <div className="mt-1 text-xs text-gray-600 space-y-1">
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
                <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-xs font-bold text-gray-600">{seatsRemaining} seats left</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            className="text-xs text-white bg-[#FF0004] hover:bg-blue-700 font-medium px-6 py-2 rounded-full transition-colors"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleFareSelect(fareOption);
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
        <>
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[100vh] overflow-y-auto flex flex-col scrollbar-hide">
                    {/* ── Header ───────────────────────────────────────────── */}
                    <div className="px-6 pt-5 pb-4 border-b border-gray-100 flex items-start justify-between sticky top-0 bg-white z-10">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">
                                Flight Details and Fare Options available for you!
                            </h2>
                            <p className="text-sm font-bold text-gray-600 mt-1">
                                {fromLocation?.city || 'New Delhi'} ({fromLocation?.code || 'DEL'}) → {toLocation?.city || 'Dubai'} ({toLocation?.code || 'DXB'})
                                <span className="text-xs text-gray-400 ml-2">
                                    {travelDate ? new Date(travelDate).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: '2-digit' }) : ''}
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

                    {/* ── Cabin Class Tabs ─────────────────────────────────────── */}
                    <div className="px-6 pt-4">
                        <div className="flex gap-1 overflow-x-auto border-b-2 border-[#27407C]">
                            {sortedCabinNames.map((cabinName) => {
                                const fares = groupedFares[cabinName] || [];
                                const minFare = fares.length > 0
                                    ? Math.min(...fares.map((f: any) => f?.fd?.ADULT?.fC?.TF || 0))
                                    : 0;
                                const isActive = activeTab === cabinName;

                                return (
                                    <button
                                        key={cabinName}
                                        onClick={() => setActiveTab(cabinName)}
                                        className={`px-4 py-3 text-left transition-all ${isActive
                                            ? 'border-[#27407C] bg-white text-gray-900'
                                            : 'border-transparent bg-white text-gray-500 hover:text-gray-700'
                                            }`}
                                        style={{
                                            borderWidth: isActive ? '3px 2px 0px 2px' : '0px',
                                            borderStyle: 'solid',
                                            borderColor: isActive ? '#27407C' : 'transparent',
                                            borderRadius: '8px 8px 0px 0px'
                                        }}
                                    >
                                        <div className={`font-semibold text-sm ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>
                                            {cabinName}
                                        </div>
                                        <div className={`text-xs ${isActive ? 'text-[#001289]' : 'text-gray-400'}`}>
                                            Starting at {formatCurrency(minFare)}
                                        </div>
                                        <div className={`text-xs ${isActive ? 'text-gray-500' : 'text-gray-400'}`}>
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
                                        <div key={fareOption.id} className="min-w-[240px] max-w-[280px] flex-shrink-0">
                                            <FareOptionRow
                                                fareOption={fareOption}
                                                cabinColor={getCabinColor(activeTab)}
                                                isSelected={selectedFareId === fareOption.id}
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

            {showFareRuleCard && fareRuleData && (
                <InternationalReturnFlightFareRuleCard
                    isOpen={showFareRuleCard}
                    onClose={handleCloseFareRule}
                    fareRuleData={fareRuleData}
                    fareType="Round Trip"
                    currency="INR"
                    onConfirm={handleConfirmFareRule}
                    selectedFareId={selectedFareId}
                />
            )}
        </>
    );
}