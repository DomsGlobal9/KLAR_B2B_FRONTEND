import { X, Check, AlertCircle } from 'lucide-react';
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

const getFareCardClasses = (index: number, isSelected: boolean) => {
    if (isSelected) {
        return {
            card: 'border-2 border-blue-500 shadow-lg shadow-blue-100',
            gradient: 'bg-gradient-to-br from-blue-50 via-indigo-50 to-white',
            badge: 'bg-blue-100 text-blue-800 border border-blue-200',
            body: 'bg-blue-50/30',
        };
    }
    return fareStyles[index % fareStyles.length] || fareStyles[0];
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

const FeatureRow = ({ ok, label }: { ok: boolean; label: string }) => (
    <div className="flex items-start gap-1.5 mb-1.5 text-xs text-gray-700 leading-snug">
        {ok ? <GreenCheck /> : <RedCross />}
        <span>{label}</span>
    </div>
);

const SectionLabel = ({ label }: { label: string }) => (
    <p className="text-[10px] font-bold text-gray-800 uppercase tracking-wide mt-3 mb-1.5">{label}</p>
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

    if (!isOpen) return null;

    const fareOptions = transformFareData(fareData);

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
                <div className={`${gradient} px-4 pt-4 pb-3`}>
                    {isSelected && !isLoading && (
                        <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-400 rounded-full mb-3"
                            style={{ marginLeft: '-16px', marginRight: '-16px', marginTop: '-16px', width: 'calc(100% + 32px)' }} />
                    )}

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
                                <Check className="w-3 h-3 text-white" />
                            </div>
                        )}
                        {isLoading && (
                            <div className="w-5 h-5 animate-spin rounded-full border-2 border-blue-400 border-t-transparent shrink-0" />
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <span className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full ${badge}`}>
                            {fareOption.fareIdentifier || 'STANDARD'}
                        </span>
                        <span className={`text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full border ${lowSeat ? 'bg-red-50 text-red-600 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                            {fd?.sR || 0} seats left
                        </span>
                    </div>
                </div>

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
                    <div className="px-6 pt-5 pb-4 border-b border-gray-100 flex items-start justify-between sticky top-0 bg-white z-10">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">
                                Select Fare for Round Trip
                            </h2>
                            <p className="text-xs text-gray-500 mt-0.5">
                                {fromLocation?.city} ({fromLocation?.code}) → {toLocation?.city} ({toLocation?.code})
                                {travelDate && ` • ${new Date(travelDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}`}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                        >
                            <X size={18} className="text-gray-600" />
                        </button>
                    </div>

                    <div className="mx-6 mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-blue-700">
                            <AlertCircle className="w-4 h-4" />
                            <p className="text-xs font-medium">Click on any fare to view rules and select for your round trip journey</p>
                        </div>
                    </div>

                    {errorBanner && (
                        <div className="mx-6 mt-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-start gap-2 border border-red-100">
                            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span className="flex-1">{errorBanner}</span>
                            <button onClick={() => setErrorBanner(null)} className="hover:bg-red-100 p-1 rounded-full transition-colors">
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    )}

                    <div className="overflow-y-auto flex-1 px-6 py-5">
                        <p className="text-sm font-bold text-gray-700 mb-3">
                            Available Fare Options ({fareOptions.length})
                        </p>
                        <div className="flex gap-3 overflow-x-auto pb-2">
                            {fareOptions.map((fareOption: any, idx: number) => (
                                <FareCard key={fareOption.id || idx} fareOption={fareOption} index={idx} />
                            ))}
                        </div>
                    </div>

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