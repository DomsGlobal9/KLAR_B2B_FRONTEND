// components/FareRuleDetails.tsx – Enhanced UI Design
import {
    X, Clock, Calendar, CreditCard, AlertCircle, Info,
    CheckCircle, XCircle, ChevronDown, ChevronUp, Loader2,
    AlertTriangle, Shield, Luggage, RefreshCw, Ban, Plane,
    ArrowRight, Wallet
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { checkPriceAvailability } from '../../../../api/flights.api';

interface FareRuleDetailsProps {
    fullFlightDetails: any;
    fareRuleData: any;
    onClose: () => void;
    onConfirm: () => void;
    selectedFare?: any;
}

export default function FareRuleDetails({
    fullFlightDetails,
    fareRuleData,
    onClose,
    onConfirm,
    selectedFare,
}: FareRuleDetailsProps) {
    if (!selectedFare) return null;

    const [expandedSections, setExpandedSections] = useState<string[]>([
        'cancellation',
        'date-change',
        'baggage',
        'fare-breakdown',
    ]);
    const [isConfirming, setIsConfirming] = useState(false);
    const [errorBanner, setErrorBanner] = useState<string | null>(null);
    const [priceChangeInfo, setPriceChangeInfo] = useState<{
        oldPrice: number;
        newPrice: number;
    } | null>(null);

    const navigate = useNavigate();

    if (!fareRuleData?.data) return null;

    const { data } = fareRuleData;
    const fareRule = data.fareRules?.[0];
    const summary = data.summary?.summaries?.[0];

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);

    const toggleSection = (sectionId: string) => {
        setExpandedSections(prev =>
            prev.includes(sectionId)
                ? prev.filter(id => id !== sectionId)
                : [...prev, sectionId]
        );
    };

    const isSectionExpanded = (sectionId: string) => expandedSections.includes(sectionId);

    const cancellationRules = fareRule?.structuredRules?.cancellation;
    const dateChangeRules = fareRule?.structuredRules?.dateChange;
    const noShowRules = fareRule?.structuredRules?.noShow;
    const seatCharges = fareRule?.structuredRules?.seatCharges;

    const formatTimeWindow = (start: string, end: string) => {
        const startHours = parseInt(start);
        const endHours = parseInt(end);
        if (endHours === 8760) return `${startHours}+ hours before departure`;
        if (startHours === 0) return `Within ${endHours} hours of departure`;
        return `${startHours}–${endHours} hours before departure`;
    };

    const finishAndNavigate = () => {
        sessionStorage.setItem('fullFlightDetails', JSON.stringify(fullFlightDetails));
        sessionStorage.setItem('fareRuleData', JSON.stringify(fareRuleData));
        sessionStorage.setItem('reviewApiResponse', JSON.stringify(fareRuleData));
        if (selectedFare) {
            sessionStorage.setItem('selectedFare', JSON.stringify(selectedFare));
        }
        sessionStorage.setItem('bookingDataTimestamp', new Date().toISOString());
        if (onConfirm) onConfirm();
        navigate('/booking/traveller-info');
    };

    const handleConfirmAndContinue = async () => {
        setErrorBanner(null);
        setIsConfirming(true);

        try {
            const priceIdsToCheck: string[] =
                selectedFare?.priceIds ?? (selectedFare?.id ? [selectedFare.id as string] : []);

            if (priceIdsToCheck.length > 0) {
                try {
                    const resp = await checkPriceAvailability(priceIdsToCheck);

                    if (resp) {
                        sessionStorage.setItem('priceAvailabilityResponse', JSON.stringify(resp));

                        const unavailable =
                            resp.data?.unavailable === true ||
                            resp.status === 'UNAVAILABLE' ||
                            resp.message?.includes('not available');

                        if (unavailable) {
                            setErrorBanner(
                                'This fare is no longer available. Please go back and choose another flight.'
                            );
                            setIsConfirming(false);
                            return;
                        }

                        const priceChanged =
                            resp.data?.priceChanged === true ||
                            resp.priceChanged === true ||
                            resp.status === 'PRICE_CHANGED';

                        if (priceChanged) {
                            setPriceChangeInfo({
                                oldPrice: resp.oldPrice ?? 0,
                                newPrice: resp.newPrice ?? 0,
                            });
                            setIsConfirming(false);
                            return;
                        }
                    }
                } catch (apiErr: any) {
                    if (apiErr.response?.data) {
                        sessionStorage.setItem(
                            'priceAvailabilityError',
                            JSON.stringify({
                                status: apiErr.response.status,
                                data: apiErr.response.data,
                                timestamp: new Date().toISOString(),
                            })
                        );
                    }
                    setErrorBanner(
                        'Unable to verify real-time fare availability — you can still proceed.'
                    );
                }
            }

            finishAndNavigate();
        } catch (err: any) {
            sessionStorage.setItem(
                'bookingError',
                JSON.stringify({ message: err?.message, timestamp: new Date().toISOString() })
            );
            setErrorBanner('Something went wrong. Please try again.');
        } finally {
            setIsConfirming(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/10 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                
                {/* Header */}
                <div className="sticky top-0 bg-white px-6 py-5 z-10">
                    <div className="flex justify-between items-start">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-1">
                               
                                <h2 className="text-2xl font-bold ">
                                    Fare Rules & Details
                                </h2>
                            </div>
                            <p className="text-sm text-gray-500">
                                {summary?.route || 'Route information'}
                                {/* {summary?.type && (
                                    <span className="ml-2 px-2 py-0.5 bg-gray-100 rounded-full text-xs">
                                        {summary.type}
                                    </span>
                                )} */}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
                        >
                            <X className="w-5 h-5 text-gray-600" />
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    
                    {/* Error Banner */}
                    {errorBanner && (
                        <div className="flex items-start gap-3 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-xl animate-in slide-in-from-top-2">
                            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm font-medium text-amber-800">{errorBanner}</p>
                            </div>
                            <button
                                onClick={() => setErrorBanner(null)}
                                className="text-amber-400 hover:text-amber-600 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {/* Price Change Confirmation */}
                    {priceChangeInfo && (
                        <div className="p-5 bg-blue-50 border border-blue-200 rounded-xl animate-in slide-in-from-top-2">
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <RefreshCw className="w-5 h-5 text-blue-600" />
                                </div>
                                <div className="flex-1">
                                    <p className="font-semibold text-blue-900">Fare Price Updated</p>
                                    <p className="text-sm text-blue-800 mt-1">
                                        The fare changed from{' '}
                                        <span className="line-through text-gray-500">
                                            {formatCurrency(priceChangeInfo.oldPrice)}
                                        </span>
                                        {' '}to{' '}
                                        <span className="text-xl font-bold text-blue-700">
                                            {formatCurrency(priceChangeInfo.newPrice)}
                                        </span>
                                    </p>
                                    <p className="text-xs text-blue-600 mt-2">
                                        Would you like to continue with the updated price?
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-3 mt-4 justify-end">
                                <button
                                    onClick={() => { setPriceChangeInfo(null); onClose(); }}
                                    className="px-5 py-2.5 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-all font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => { setPriceChangeInfo(null); finishAndNavigate(); }}
                                    className="px-5 py-2.5 text-sm bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg transition-all font-medium"
                                >
                                    Continue with new price
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Refundability Status Card */}
                    <div className={`relative overflow-hidden rounded-xl ${
                        summary?.isRefundable
                            ? 'bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200'
                            : 'bg-gradient-to-r from-red-50 to-rose-50 border border-red-200'
                    }`}>
                        <div className="absolute top-0 right-0 w-32 h-32 opacity-10">
                            {summary?.isRefundable ? (
                                <CheckCircle className="w-32 h-32 text-green-600" />
                            ) : (
                                <XCircle className="w-32 h-32 text-red-600" />
                            )}
                        </div>
                        <div className="relative p-5 flex items-center gap-4">
                            <div className={`p-3 rounded-xl ${
                                summary?.isRefundable ? 'bg-green-100' : 'bg-red-100'
                            }`}>
                                {summary?.isRefundable ? (
                                    <CheckCircle className="w-6 h-6 text-green-600" />
                                ) : (
                                    <XCircle className="w-6 h-6 text-red-600" />
                                )}
                            </div>
                            <div>
                                <h3 className={`text-lg font-bold ${
                                    summary?.isRefundable ? 'text-green-800' : 'text-red-800'
                                }`}>
                                    {summary?.isRefundable ? 'Refundable Fare' : 'Non-Refundable Fare'}
                                </h3>
                                <p className="text-sm text-gray-600 mt-1">
                                    {summary?.isRefundable
                                        ? 'Flexible booking with cancellation and date change options available'
                                        : 'Fixed booking with limited flexibility. Please review rules carefully.'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Cancellation Policy Section */}
                    {cancellationRules && (
                        <Section
                            title="Cancellation Policy"
                            icon={XCircle}
                            iconColor="red"
                            expanded={isSectionExpanded('cancellation')}
                            onToggle={() => toggleSection('cancellation')}
                            badge={`${cancellationRules.timeWindows?.length || 0} time slots`}
                        >
                            <div className="space-y-4">
                                {cancellationRules.beforeDeparture && (
                                    <FeeCard
                                        title="Standard Cancellation"
                                        fees={[
                                            { label: 'Airline Fee', value: cancellationRules.beforeDeparture.fcs?.ACF || 0 },
                                            { label: 'Platform Fee', value: cancellationRules.beforeDeparture.fcs?.CCF || 0 },
                                        ]}
                                        timeWindow={formatTimeWindow(
                                            cancellationRules.beforeDeparture.st,
                                            cancellationRules.beforeDeparture.et
                                        )}
                                        formatCurrency={formatCurrency}
                                        color="red"
                                    />
                                )}
                                {cancellationRules.timeWindows?.map((window: any, i: number) => (
                                    <TimeWindowCard
                                        key={i}
                                        window={window}
                                        feeKeys={['ACF', 'CCF']}
                                        formatCurrency={formatCurrency}
                                        formatTimeWindow={formatTimeWindow}
                                        color="red"
                                    />
                                ))}
                            </div>
                        </Section>
                    )}

                    {/* Date Change Policy Section */}
                    {dateChangeRules && (
                        <Section
                            title="Date Change Policy"
                            icon={Calendar}
                            iconColor="blue"
                            expanded={isSectionExpanded('date-change')}
                            onToggle={() => toggleSection('date-change')}
                            badge={`${dateChangeRules.timeWindows?.length || 0} time slots`}
                        >
                            <div className="space-y-4">
                                {dateChangeRules.beforeDeparture && (
                                    <FeeCard
                                        title="Standard Date Change"
                                        fees={[
                                            { label: 'Airline Fee', value: dateChangeRules.beforeDeparture.fcs?.ARF || 0 },
                                            { label: 'Platform Fee', value: dateChangeRules.beforeDeparture.fcs?.CRF || 0 },
                                        ]}
                                        timeWindow={formatTimeWindow(
                                            dateChangeRules.beforeDeparture.st,
                                            dateChangeRules.beforeDeparture.et
                                        )}
                                        formatCurrency={formatCurrency}
                                        color="blue"
                                        policyInfo={dateChangeRules.beforeDeparture.policyInfo}
                                    />
                                )}
                                {dateChangeRules.timeWindows?.map((window: any, i: number) => (
                                    <TimeWindowCard
                                        key={i}
                                        window={window}
                                        feeKeys={['ARF', 'CRF']}
                                        formatCurrency={formatCurrency}
                                        formatTimeWindow={formatTimeWindow}
                                        color="blue"
                                    />
                                ))}
                            </div>
                        </Section>
                    )}

                    {/* No-Show Policy Section */}
                    {noShowRules && (noShowRules.timeWindows?.length ?? 0) > 0 && (
                        <Section
                            title="No-Show Policy"
                            icon={AlertCircle}
                            iconColor="orange"
                            expanded={isSectionExpanded('no-show')}
                            onToggle={() => toggleSection('no-show')}
                            badge="Last-minute rules"
                        >
                            <div className="space-y-3">
                                {noShowRules.timeWindows.map((window: any, i: number) => (
                                    <div key={i} className="p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-200">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Clock className="w-4 h-4 text-orange-500" />
                                            <span className="text-sm font-semibold text-orange-800">
                                                {formatTimeWindow(window.st, window.et)}
                                            </span>
                                        </div>
                                        {window.policyInfo && (
                                            <p className="text-sm text-orange-700 mb-2">{window.policyInfo}</p>
                                        )}
                                        <p className="text-xs text-gray-600 flex items-center gap-1">
                                            <Ban className="w-3 h-3" />
                                            Only statutory taxes will be refunded
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </Section>
                    )}

                    {/* Additional Services Section */}
                    <Section
                        title="Additional Services"
                        icon={Luggage}
                        iconColor="purple"
                        expanded={isSectionExpanded('additional')}
                        onToggle={() => toggleSection('additional')}
                        badge="Seat & baggage"
                    >
                        <div className="space-y-4">
                            {(seatCharges?.length ?? 0) > 0 && (
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                        <Plane className="w-3 h-3" />
                                        Seat Selection
                                    </p>
                                    <div className="grid gap-2">
                                        {seatCharges.map((charge: any, i: number) => (
                                            <div key={i} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                                                <p className="text-sm font-medium text-gray-700">
                                                    {charge.policyInfo || 'Paid seat selection available'}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-1">
                                                    Available {formatTimeWindow('0', charge.et)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {(fareRule?.structuredRules?.baggageCharges?.length ?? 0) > 0 && (
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                                        <Luggage className="w-3 h-3" />
                                        Baggage Charges
                                    </p>
                                    <div className="grid gap-2">
                                        {fareRule.structuredRules.baggageCharges.map((charge: any, i: number) => (
                                            <div key={i} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                                                <p className="text-sm text-gray-700">{charge.policyInfo || 'Additional baggage charges apply'}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {!(seatCharges?.length) && !(fareRule?.structuredRules?.baggageCharges?.length) && (
                                <div className="text-center py-8">
                                    <p className="text-sm text-gray-400">No additional service information available</p>
                                </div>
                            )}
                        </div>
                    </Section>

                    {/* Fare Breakdown Section */}
                    {selectedFare && (
                        <Section
                            title="Fare Breakdown"
                            icon={Wallet}
                            iconColor="green"
                            expanded={isSectionExpanded('fare-breakdown')}
                            onToggle={() => toggleSection('fare-breakdown')}
                            badge="Price details"
                        >
                            {selectedFare.fd?.ADULT?.fC && (
                                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-2">
                                    <div className="space-y-3">
                                        {[
                                            { label: 'Base Fare', key: 'BF', icon: CreditCard },
                                            { label: 'Taxes & Fees', key: 'TAF', icon: AlertCircle },
                                            { label: 'Management Fee', key: 'MF', icon: Info },
                                        ].map(({ label, key, icon: Icon }) => (
                                            <div key={key} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-0">
                                                <div className="flex items-center gap-2">
                                                    <Icon className="w-4 h-4 text-gray-400" />
                                                    <span className="text-gray-600">{label}</span>
                                                </div>
                                                <span className="font-semibold text-gray-900">
                                                    {formatCurrency(selectedFare.fd.ADULT.fC[key] || 0)}
                                                </span>
                                            </div>
                                        ))}
                                        <div className="flex justify-between items-center pt-2">
                                            <span className="font-bold text-gray-900">Total Fare</span>
                                            <span className="text-2xl font-bold text-green-600">
                                                {formatCurrency(selectedFare.fd.ADULT.fC.TF || 0)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </Section>
                    )}

                    {/* Summary Stats Grid */}
                    {summary && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {[
                                { label: 'Cancellation', val: summary.hasCancellation ? 'Available' : 'Not Available', icon: XCircle, positive: summary.hasCancellation },
                                { label: 'Date Change', val: summary.hasDateChange ? 'Available' : 'Not Available', icon: Calendar, positive: summary.hasDateChange },
                                { label: 'No Show', val: summary.hasNoShow ? 'Applicable' : 'Not Applicable', icon: AlertCircle, positive: !summary.hasNoShow },
                                { label: 'Seat Charges', val: summary.hasSeatCharges ? 'Applicable' : 'Free', icon: Luggage, positive: !summary.hasSeatCharges },
                            ].map(({ label, val, icon: Icon, positive }) => (
                                <div key={label} className={`p-3 rounded-xl border-2 transition-all hover:shadow-md ${
                                    positive 
                                        ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200' 
                                        : 'bg-gradient-to-br from-red-50 to-rose-50 border-red-200'
                                }`}>
                                    <div className="flex items-center gap-2 mb-2">
                                        <Icon className={`w-4 h-4 ${positive ? 'text-green-600' : 'text-red-600'}`} />
                                        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">{label}</p>
                                    </div>
                                    <p className={`font-bold text-sm ${positive ? 'text-green-700' : 'text-red-700'}`}>{val}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4 border-t border-gray-200">
                        <button
                            onClick={onClose}
                            disabled={isConfirming}
                            className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-xl text-gray-700 font-semibold hover:bg-gray-50 hover:border-gray-400 transition-all disabled:opacity-50"
                        >
                            Close
                        </button>
                        <button
                            onClick={handleConfirmAndContinue}
                            disabled={isConfirming || !!priceChangeInfo}
                            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-200 hover:shadow-xl disabled:opacity-60 flex items-center justify-center gap-2 group"
                        >
                            {isConfirming ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Verifying fare...
                                </>
                            ) : (
                                <>
                                    Confirm & Continue
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Helper Components

interface SectionProps {
    title: string;
    icon: React.ElementType;
    iconColor: string;
    expanded: boolean;
    onToggle: () => void;
    children: React.ReactNode;
    badge?: string;
}

function Section({ title, icon: Icon, iconColor, expanded, onToggle, children, badge }: SectionProps) {
    const colorClasses = {
        red: 'from-red-50 to-red-100 border-red-200 text-red-600',
        blue: 'from-blue-50 to-blue-100 border-blue-200 text-blue-600',
        green: 'from-green-50 to-green-100 border-green-200 text-green-600',
        purple: 'from-purple-50 to-purple-100 border-purple-200 text-purple-600',
        orange: 'from-orange-50 to-orange-100 border-orange-200 text-orange-600',
    };

    return (
        <div className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
            <button
                onClick={onToggle}
                className="w-full bg-white px-5 py-4 flex justify-between items-center hover:bg-gray-50 transition-colors group"
            >
                <div className="flex items-center gap-3">
                    <div className={`p-2 bg-gradient-to-br ${colorClasses[iconColor as keyof typeof colorClasses]} rounded-lg`}>
                        <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-gray-900">{title}</h3>
                        {badge && <p className="text-xs text-gray-500 mt-0.5">{badge}</p>}
                    </div>
                </div>
                <div className="text-gray-400 group-hover:text-gray-600 transition-colors">
                    {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
            </button>
            {expanded && (
                <div className="p-5 bg-gray-50 border-t border-gray-200 animate-in slide-in-from-top-2 duration-200">
                    {children}
                </div>
            )}
        </div>
    );
}

interface FeeCardProps {
    title: string;
    fees: Array<{ label: string; value: number }>;
    timeWindow: string;
    formatCurrency: (n: number) => string;
    color: 'red' | 'blue';
    policyInfo?: string;
}

function FeeCard({ title, fees, timeWindow, formatCurrency, color, policyInfo }: FeeCardProps) {
    const total = fees.reduce((sum, fee) => sum + fee.value, 0);
    const colorClasses = color === 'red' ? 'border-red-200 bg-red-50' : 'border-blue-200 bg-blue-50';
    const textColor = color === 'red' ? 'text-red-600' : 'text-blue-600';

    return (
        <div className={`border ${colorClasses} rounded-xl p-4`}>
            <p className="text-xs font-bold uppercase tracking-wide mb-3">{title}</p>
            <div className="grid grid-cols-3 gap-3 mb-3">
                {fees.map((fee, i) => (
                    <div key={i}>
                        <p className="text-xs text-gray-500">{fee.label}</p>
                        <p className="font-semibold text-gray-900">{formatCurrency(fee.value)}</p>
                    </div>
                ))}
                <div>
                    <p className="text-xs text-gray-500">Total</p>
                    <p className={`font-bold ${textColor}`}>{formatCurrency(total)}</p>
                </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 pt-2 border-t border-gray-200">
                <Clock className="w-3 h-3" />
                <span>{timeWindow}</span>
            </div>
            {policyInfo && (
                <p className="text-xs text-gray-600 mt-2 italic">{policyInfo}</p>
            )}
        </div>
    );
}

function TimeWindowCard({
    window,
    feeKeys,
    formatCurrency,
    formatTimeWindow,
    color,
}: {
    window: any;
    feeKeys: string[];
    formatCurrency: (n: number) => string;
    formatTimeWindow: (s: string, e: string) => string;
    color: 'red' | 'blue';
}) {
    const key1 = feeKeys[0] as string;
    const key2 = feeKeys[1] as string;
    const fee1 = window.fcs?.[key1] ?? 0;
    const fee2 = window.fcs?.[key2] ?? 0;
    const colorClasses = color === 'red' 
        ? 'border-red-200 bg-gradient-to-r from-red-50 to-rose-50' 
        : 'border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50';
    const textColor = color === 'red' ? 'text-red-600' : 'text-blue-600';

    return (
        <div className={`border ${colorClasses} rounded-xl p-4`}>
            <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-semibold text-gray-800">
                    {formatTimeWindow(window.st, window.et)}
                </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Airline Fee</p>
                    <p className="font-semibold text-gray-900">{formatCurrency(fee1)}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Platform Fee</p>
                    <p className="font-semibold text-gray-900">{formatCurrency(fee2)}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Total</p>
                    <p className={`font-bold ${textColor}`}>{formatCurrency(fee1 + fee2)}</p>
                </div>
            </div>
            {window.policyInfo && (
                <p className="text-xs text-gray-500 mt-3 pt-2 border-t border-gray-200">{window.policyInfo}</p>
            )}
        </div>
    );
}