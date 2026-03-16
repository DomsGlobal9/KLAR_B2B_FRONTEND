// components/FareRuleDetails.tsx  – production-safe version
import {
    X, Clock, Calendar, CreditCard, AlertCircle, Info,
    CheckCircle, XCircle, ChevronDown, ChevronUp, Loader2,
    AlertTriangle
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
    // Production guard – selectedFare may be undefined
    if (!selectedFare) {
        return null;
    }

    const [expandedSections, setExpandedSections] = useState<string[]>([
        'cancellation',
        'date-change',
        'baggage',
        'fare-breakdown',
    ]);
    const [isConfirming, setIsConfirming] = useState(false);
    const [errorBanner, setErrorBanner] = useState<string | null>(null);
    // Inline price-change confirmation state (replaces window.confirm)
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
    const dateChangeRules   = fareRule?.structuredRules?.dateChange;
    const noShowRules       = fareRule?.structuredRules?.noShow;
    const seatCharges       = fareRule?.structuredRules?.seatCharges;

    const formatTimeWindow = (start: string, end: string) => {
        const startHours = parseInt(start);
        const endHours   = parseInt(end);
        if (endHours === 8760)  return `${startHours}+ hours before departure`;
        if (startHours === 0)   return `Within ${endHours} hours of departure`;
        return `${startHours}–${endHours} hours before departure`;
    };

    // ── Proceed after user confirms price change ────────────────────────────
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
                            // Show inline confirmation instead of window.confirm
                            setPriceChangeInfo({
                                oldPrice: resp.oldPrice ?? 0,
                                newPrice: resp.newPrice ?? 0,
                            });
                            setIsConfirming(false);
                            return; // wait for user interaction with inline banner
                        }
                    }
                } catch (apiErr: any) {
                    // Store debug info silently; show friendly inline message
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
                    // Non-blocking: let user continue, show soft warning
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
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">

                {/* ── Sticky Header ─────────────────────────────────────── */}
                <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-gray-100 px-6 py-4 flex justify-between items-center z-10 rounded-t-2xl">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Fare Rules &amp; Details</h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            {summary?.route || 'Route information'}{summary?.type ? ` · ${summary.type}` : ''}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                    >
                        <X className="w-4 h-4 text-gray-600" />
                    </button>
                </div>

                <div className="p-6 space-y-5">

                    {/* ── Error Banner ──────────────────────────────────── */}
                    {errorBanner && (
                        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm text-amber-800">{errorBanner}</p>
                            </div>
                            <button
                                onClick={() => setErrorBanner(null)}
                                className="text-amber-400 hover:text-amber-600"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {/* ── Inline Price-Change Confirmation ─────────────── */}
                    {priceChangeInfo && (
                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-3">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-sm font-semibold text-blue-800">Fare Price Updated</p>
                                    <p className="text-xs text-blue-700 mt-1">
                                        The fare changed from{' '}
                                        <span className="line-through">{formatCurrency(priceChangeInfo.oldPrice)}</span>
                                        {' to '}
                                        <span className="font-bold">{formatCurrency(priceChangeInfo.newPrice)}</span>.
                                        Would you like to continue with the updated price?
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-2 justify-end">
                                <button
                                    onClick={() => { setPriceChangeInfo(null); onClose(); }}
                                    className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => { setPriceChangeInfo(null); finishAndNavigate(); }}
                                    className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                                >
                                    Continue with new price
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── Refundability Status Banner ───────────────────── */}
                    <div className={`p-4 rounded-xl flex items-center gap-3 ${
                        summary?.isRefundable
                            ? 'bg-green-50 border border-green-200'
                            : 'bg-red-50 border border-red-200'
                    }`}>
                        {summary?.isRefundable ? (
                            <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
                        ) : (
                            <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                        )}
                        <div>
                            <p className={`font-semibold text-sm ${
                                summary?.isRefundable ? 'text-green-800' : 'text-red-800'
                            }`}>
                                {summary?.isRefundable ? 'Refundable Fare' : 'Non-Refundable Fare'}
                            </p>
                            <p className="text-xs text-gray-600">
                                {summary?.isRefundable
                                    ? 'Cancellations and date changes allowed with applicable fees'
                                    : 'This fare does not allow cancellations or date changes'}
                            </p>
                        </div>
                    </div>

                    {/* ── Cancellation Policy ───────────────────────────── */}
                    {cancellationRules && (
                        <div className="border border-gray-100 rounded-xl overflow-hidden">
                            <div
                                className="bg-gray-50 px-4 py-3.5 flex justify-between items-center cursor-pointer hover:bg-red-50 transition-colors"
                                onClick={() => toggleSection('cancellation')}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 bg-red-100 rounded-lg">
                                        <XCircle className="w-4 h-4 text-red-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-800 text-sm">Cancellation Policy</h3>
                                        <p className="text-xs text-gray-500">
                                            {cancellationRules.timeWindows?.length || 0} time slots
                                        </p>
                                    </div>
                                </div>
                                {isSectionExpanded('cancellation')
                                    ? <ChevronUp className="w-4 h-4 text-gray-400" />
                                    : <ChevronDown className="w-4 h-4 text-gray-400" />}
                            </div>

                            {isSectionExpanded('cancellation') && (
                                <div className="p-4 space-y-3">
                                    {cancellationRules.beforeDeparture && (
                                        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
                                            <p className="text-xs font-bold text-blue-700 uppercase tracking-wide mb-2">
                                                Standard Cancellation
                                            </p>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                <Stat label="Airline Fee" value={formatCurrency(cancellationRules.beforeDeparture.fcs?.ACF || 0)} />
                                                <Stat label="Platform Fee" value={formatCurrency(cancellationRules.beforeDeparture.fcs?.CCF || 0)} />
                                                <Stat
                                                    label="Total Fee"
                                                    value={formatCurrency(
                                                        (cancellationRules.beforeDeparture.fcs?.ACF || 0) +
                                                        (cancellationRules.beforeDeparture.fcs?.CCF || 0)
                                                    )}
                                                    highlight="red"
                                                />
                                                <Stat
                                                    label="Time Window"
                                                    icon={<Clock className="w-3 h-3" />}
                                                    value={formatTimeWindow(
                                                        cancellationRules.beforeDeparture.st,
                                                        cancellationRules.beforeDeparture.et
                                                    )}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {cancellationRules.timeWindows?.map((window: any, i: number) => (
                                        <TimeWindowCard
                                            key={i}
                                            window={window}
                                            feeKeys={['ACF', 'CCF']}
                                            feeLabels={['Airline Fee (ACF)', 'Platform Fee (CCF)', 'Total']}
                                            formatCurrency={formatCurrency}
                                            formatTimeWindow={formatTimeWindow}
                                            color="red"
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── Date Change Policy ────────────────────────────── */}
                    {dateChangeRules && (
                        <div className="border border-gray-100 rounded-xl overflow-hidden">
                            <div
                                className="bg-gray-50 px-4 py-3.5 flex justify-between items-center cursor-pointer hover:bg-blue-50 transition-colors"
                                onClick={() => toggleSection('date-change')}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 bg-blue-100 rounded-lg">
                                        <Calendar className="w-4 h-4 text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-800 text-sm">Date Change Policy</h3>
                                        <p className="text-xs text-gray-500">
                                            {dateChangeRules.timeWindows?.length || 0} time slots
                                        </p>
                                    </div>
                                </div>
                                {isSectionExpanded('date-change')
                                    ? <ChevronUp className="w-4 h-4 text-gray-400" />
                                    : <ChevronDown className="w-4 h-4 text-gray-400" />}
                            </div>

                            {isSectionExpanded('date-change') && (
                                <div className="p-4 space-y-3">
                                    {dateChangeRules.beforeDeparture && (
                                        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
                                            <p className="text-xs font-bold text-blue-700 uppercase tracking-wide mb-2">
                                                Standard Date Change
                                            </p>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                <Stat label="Airline Fee" value={formatCurrency(dateChangeRules.beforeDeparture.fcs?.ARF || 0)} />
                                                <Stat label="Platform Fee" value={formatCurrency(dateChangeRules.beforeDeparture.fcs?.CRF || 0)} />
                                                <Stat
                                                    label="Total Fee"
                                                    value={formatCurrency(
                                                        (dateChangeRules.beforeDeparture.fcs?.ARF || 0) +
                                                        (dateChangeRules.beforeDeparture.fcs?.CRF || 0)
                                                    )}
                                                    highlight="blue"
                                                />
                                                <Stat
                                                    label="Time Window"
                                                    icon={<Clock className="w-3 h-3" />}
                                                    value={formatTimeWindow(
                                                        dateChangeRules.beforeDeparture.st,
                                                        dateChangeRules.beforeDeparture.et
                                                    )}
                                                />
                                            </div>
                                            {dateChangeRules.beforeDeparture.policyInfo && (
                                                <p className="text-xs text-blue-700 mt-2 font-medium">
                                                    {dateChangeRules.beforeDeparture.policyInfo}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {dateChangeRules.timeWindows?.map((window: any, i: number) => (
                                        <TimeWindowCard
                                            key={i}
                                            window={window}
                                            feeKeys={['ARF', 'CRF']}
                                            feeLabels={['Airline Fee (ARF)', 'Platform Fee (CRF)', 'Total']}
                                            formatCurrency={formatCurrency}
                                            formatTimeWindow={formatTimeWindow}
                                            color="blue"
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── No-Show Policy ────────────────────────────────── */}
                    {noShowRules && (noShowRules.timeWindows?.length ?? 0) > 0 && (
                        <div className="border border-gray-100 rounded-xl overflow-hidden">
                            <div
                                className="bg-gray-50 px-4 py-3.5 flex justify-between items-center cursor-pointer hover:bg-orange-50 transition-colors"
                                onClick={() => toggleSection('no-show')}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 bg-orange-100 rounded-lg">
                                        <AlertCircle className="w-4 h-4 text-orange-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-800 text-sm">No-Show Policy</h3>
                                        <p className="text-xs text-gray-500">Last-minute cancellation rules</p>
                                    </div>
                                </div>
                                {isSectionExpanded('no-show')
                                    ? <ChevronUp className="w-4 h-4 text-gray-400" />
                                    : <ChevronDown className="w-4 h-4 text-gray-400" />}
                            </div>

                            {isSectionExpanded('no-show') && (
                                <div className="p-4 space-y-3">
                                    {noShowRules.timeWindows.map((window: any, i: number) => (
                                        <div key={i} className="bg-orange-50 border border-orange-100 p-4 rounded-xl">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Clock className="w-4 h-4 text-orange-500" />
                                                <span className="text-sm font-medium text-orange-800">
                                                    {formatTimeWindow(window.st, window.et)}
                                                </span>
                                            </div>
                                            {window.policyInfo && (
                                                <p className="text-xs text-orange-700">{window.policyInfo}</p>
                                            )}
                                            <p className="text-xs text-gray-500 mt-1">Only statutory taxes will be refunded</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── Additional Services ───────────────────────────── */}
                    <div className="border border-gray-100 rounded-xl overflow-hidden">
                        <div
                            className="bg-gray-50 px-4 py-3.5 flex justify-between items-center cursor-pointer hover:bg-purple-50 transition-colors"
                            onClick={() => toggleSection('additional')}
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-1.5 bg-purple-100 rounded-lg">
                                    <CreditCard className="w-4 h-4 text-purple-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-800 text-sm">Additional Services</h3>
                                    <p className="text-xs text-gray-500">Seat selection & other charges</p>
                                </div>
                            </div>
                            {isSectionExpanded('additional')
                                ? <ChevronUp className="w-4 h-4 text-gray-400" />
                                : <ChevronDown className="w-4 h-4 text-gray-400" />}
                        </div>

                        {isSectionExpanded('additional') && (
                            <div className="p-4 space-y-3">
                                {(seatCharges?.length ?? 0) > 0 && (
                                    <div>
                                        <p className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">Seat Selection</p>
                                        {seatCharges.map((charge: any, i: number) => (
                                            <div key={i} className="bg-gray-50 p-3 rounded-lg text-sm">
                                                <p>{charge.policyInfo || 'Paid seat selection available'}</p>
                                                <p className="text-xs text-gray-400 mt-0.5">
                                                    Available {formatTimeWindow('0', charge.et)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {(fareRule?.structuredRules?.baggageCharges?.length ?? 0) > 0 && (
                                    <div>
                                        <p className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">Baggage Charges</p>
                                        {fareRule.structuredRules.baggageCharges.map((charge: any, i: number) => (
                                            <div key={i} className="bg-gray-50 p-3 rounded-lg text-sm">
                                                {charge.policyInfo || 'Additional baggage charges apply'}
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {!(seatCharges?.length) && !(fareRule?.structuredRules?.baggageCharges?.length) && (
                                    <p className="text-sm text-gray-400">No additional service information available</p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* ── Fare Breakdown ────────────────────────────────── */}
                    {selectedFare && (
                        <div className="border border-gray-100 rounded-xl overflow-hidden">
                            <div
                                className="bg-gray-50 px-4 py-3.5 flex justify-between items-center cursor-pointer hover:bg-green-50 transition-colors"
                                onClick={() => toggleSection('fare-breakdown')}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 bg-green-100 rounded-lg">
                                        <Info className="w-4 h-4 text-green-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-800 text-sm">Fare Breakdown</h3>
                                        <p className="text-xs text-gray-500">Detailed price components</p>
                                    </div>
                                </div>
                                {isSectionExpanded('fare-breakdown')
                                    ? <ChevronUp className="w-4 h-4 text-gray-400" />
                                    : <ChevronDown className="w-4 h-4 text-gray-400" />}
                            </div>

                            {isSectionExpanded('fare-breakdown') && selectedFare.fd?.ADULT?.fC && (
                                <div className="p-4">
                                    <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                                        {[
                                            { label: 'Base Fare (BF)',        value: selectedFare.fd.ADULT.fC.BF  || 0 },
                                            { label: 'Taxes & Fees (TAF)',    value: selectedFare.fd.ADULT.fC.TAF || 0 },
                                            { label: 'Management Fee (MF)',   value: selectedFare.fd.ADULT.fC.MF  || 0 },
                                        ].map(({ label, value }) => (
                                            <div key={label} className="flex justify-between text-sm">
                                                <span className="text-gray-600">{label}</span>
                                                <span className="font-medium">{formatCurrency(value)}</span>
                                            </div>
                                        ))}
                                        <div className="border-t border-gray-200 pt-2 flex justify-between font-bold">
                                            <span>Total Fare (TF)</span>
                                            <span className="text-green-600">
                                                {formatCurrency(selectedFare.fd.ADULT.fC.TF || 0)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── Summary Pills ─────────────────────────────────── */}
                    {summary && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {[
                                { label: 'Cancellation',  val: summary.hasCancellation ? 'Available'   : 'Not Available',  ok: summary.hasCancellation  },
                                { label: 'Date Change',   val: summary.hasDateChange    ? 'Available'   : 'Not Available',  ok: summary.hasDateChange    },
                                { label: 'No Show',       val: summary.hasNoShow        ? 'Applicable'  : 'Not Applicable', ok: !summary.hasNoShow       },
                                { label: 'Seat Charges',  val: summary.hasSeatCharges   ? 'Applicable'  : 'Free',          ok: !summary.hasSeatCharges  },
                            ].map(({ label, val, ok }) => (
                                <div key={label} className={`p-3 rounded-xl border ${ok ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}>
                                    <p className="text-[10px] text-gray-500 uppercase tracking-wide">{label}</p>
                                    <p className={`font-semibold text-sm mt-0.5 ${ok ? 'text-green-700' : 'text-red-700'}`}>{val}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* ── Action Buttons ────────────────────────────────── */}
                    <div className="flex gap-3 pt-2 border-t border-gray-100">
                        <button
                            onClick={onClose}
                            disabled={isConfirming}
                            className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
                        >
                            Close
                        </button>
                        <button
                            onClick={handleConfirmAndContinue}
                            disabled={isConfirming || !!priceChangeInfo}
                            className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md shadow-blue-200 hover:shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
                        >
                            {isConfirming ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Verifying fare…
                                </>
                            ) : (
                                'Confirm & Continue'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ── Small helpers ──────────────────────────────────────────────────────────
function Stat({
    label,
    value,
    icon,
    highlight,
}: {
    label: string;
    value: string;
    icon?: React.ReactNode;
    highlight?: 'red' | 'blue';
}) {
    const color = highlight === 'red'
        ? 'text-red-600'
        : highlight === 'blue'
            ? 'text-blue-600'
            : 'text-gray-900';

    return (
        <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-wide">{label}</p>
            <p className={`font-semibold text-sm flex items-center gap-1 mt-0.5 ${color}`}>
                {icon}
                {value}
            </p>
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
    feeLabels?: string[];
    formatCurrency: (n: number) => string;
    formatTimeWindow: (s: string, e: string) => string;
    color: 'red' | 'blue';
}) {
    const ringColor = color === 'red' ? 'border-red-100' : 'border-blue-100';
    const key1 = feeKeys[0] as string;
    const key2 = feeKeys[1] as string;
    const fee1 = window.fcs?.[key1] ?? 0;
    const fee2 = window.fcs?.[key2] ?? 0;

    return (
        <div className={`border ${ringColor} rounded-xl p-4`}>
            <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">
                    {formatTimeWindow(window.st, window.et)}
                </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
                <div>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wide">Airline Fee</p>
                    <p className="font-semibold text-sm">{formatCurrency(fee1)}</p>
                </div>
                <div>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wide">Platform Fee</p>
                    <p className="font-semibold text-sm">{formatCurrency(fee2)}</p>
                </div>
                <div>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wide">Total</p>
                    <p className={`font-semibold text-sm ${color === 'red' ? 'text-red-600' : 'text-blue-600'}`}>
                        {formatCurrency(fee1 + fee2)}
                    </p>
                </div>
            </div>
            {window.policyInfo && (
                <p className="text-xs text-gray-400 mt-2 italic">{window.policyInfo}</p>
            )}
        </div>
    );
}