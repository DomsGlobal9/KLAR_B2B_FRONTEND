import { useState } from 'react';
import {
    X, Clock, Calendar, DollarSign,
    AlertCircle, Check, Info, Shield, Edit3,
    Ban, ArrowRight, Package, Armchair,
    CalendarX, Clock4, RefreshCw, XCircle
} from 'lucide-react';

interface MultiFareRuleCardProps {
    isOpen: boolean;
    onClose: () => void;
    fareRuleData: any;
    fareType: string;
    totalFare?: number;
    currency?: string;
    onSelect: () => void;
    onCancel: () => void;
    fromLocation?: { code: string; city: string } | undefined;
    toLocation?: { code: string; city: string } | undefined;
    selectedFareId?: string;
}

interface TimeWindow {
    et: string;
    st: string;
    amount?: number;
    additionalFee?: number;
    policyInfo?: string;
    fcs?: any;
}

export default function MultiFareRuleCard({
    isOpen,
    onClose,
    fareRuleData,
    fareType,
    totalFare,
    currency = 'INR',
    onSelect,
    onCancel,
    fromLocation,
    toLocation,
    selectedFareId,
}: MultiFareRuleCardProps) {

    console.log("!!!!!!!!!!!!!!!!!!", { fromLocation, toLocation });
    console.log("@@@@@@@@@@@@@@@@@@", selectedFareId);


    const [activeTab, setActiveTab] = useState<'cancellation' | 'dateChange' | 'noShow' | 'seat'>('cancellation');

    if (!isOpen) return null;
    if (!fareRuleData?.data) return null;

    const ruleData = fareRuleData.data;
    const fareRules = ruleData.fareRules?.[0]?.structuredRules;
    const summary = ruleData.summary?.summaries?.[0];

    /**
     * Format currency
     */
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    /**
     * Format time window (convert hours to readable format)
     */
    const formatTimeWindow = (st: string, et: string) => {
        const start = parseInt(st);
        const end = parseInt(et);

        if (start === 0 && end === 5) return "Within 5 hours of departure";
        if (start === 5 && end === 74) return "5 hours to 74 hours before departure";
        if (start === 74 && end === 8760) return "More than 74 hours before departure";
        if (start === 0 && end === 8760) return "Anytime";

        return `${start} - ${end} hours before departure`;
    };

    /**
     * Get tax description from code
     */
    const getTaxDescription = (code: string): string => {
        const taxMap: Record<string, string> = {
            'CCF': 'TripJack Cancellation Fee',
            'CCFT': 'TripJack Cancellation Fee Tax',
            'ACF': 'Airline Cancellation Fee',
            'ACFT': 'Airline Cancellation Fee Tax',
            'ARF': 'Airline Reschedule Fee',
            'ARFT': 'Airline Reschedule Fee Tax',
            'CRF': 'Carrier Reschedule Fee',
            'CRFT': 'Carrier Reschedule Fee Tax',
            'BF': 'Base Fare',
            'TAF': 'Taxes And Fees',
            'TF': 'Total Fare',
            'MF': 'Management Fee',
            'MFT': 'Management Fee Tax',
            'OT': 'Other Tax',
            'YQ': 'Fuel Surcharge',
            'WO': 'Airport Tax',
            'PSF': 'Passenger Service Fee',
            'WC': 'Airport Arrival Tax',
            'YM': 'Development Fee'
        };
        return taxMap[code] || code;
    };

    // Render Cancellation Rules
    const renderCancellationRules = () => {
        const cancellation = fareRules?.cancellation;
        if (!cancellation) return <p className="text-gray-500">No cancellation rules available</p>;

        return (
            <div className="space-y-4">
                {/* Summary Card */}
                {summary && (
                    <div className="bg-red-50 border border-red-100 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-red-700 mb-1">
                            <Ban className="w-4 h-4" />
                            <span className="font-medium">Cancellation Summary</span>
                        </div>
                        <p className="text-sm">
                            Cancellation Fee: {formatCurrency(summary.cancellationFee)} + {formatCurrency(summary.cancellationAdditionalFee)} additional fee
                        </p>
                        <p className="text-xs text-gray-600 mt-1">Time Window: {summary.cancellationTimeWindow}</p>
                    </div>
                )}

                {/* Time Windows */}
                {cancellation.timeWindows?.map((window: TimeWindow, index: number) => (
                    <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-2 mb-3">
                            <Clock className="w-4 h-4 text-gray-500" />
                            <span className="text-sm font-medium text-gray-700">
                                {formatTimeWindow(window.st, window.et)}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="bg-gray-50 p-2 rounded">
                                <p className="text-xs text-gray-500">Airline Fee</p>
                                <p className="font-semibold">{formatCurrency(window.amount || 0)}</p>
                            </div>
                            <div className="bg-gray-50 p-2 rounded">
                                <p className="text-xs text-gray-500">Additional Fee</p>
                                <p className="font-semibold">{formatCurrency(window.additionalFee || 0)}</p>
                            </div>
                        </div>

                        {/* Fee Breakdown */}
                        {window.fcs && Object.entries(window.fcs).filter(([_, value]) => value && Number(value) > 0).length > 0 && (
                            <div className="mt-3 pt-2 border-t border-gray-100">
                                <p className="text-xs font-medium text-gray-600 mb-2">Fee Breakdown</p>
                                <div className="grid grid-cols-2 gap-2">
                                    {Object.entries(window.fcs).map(([code, amount]: [string, any]) => (
                                        amount && Number(amount) > 0 && (
                                            <div key={code} className="text-xs">
                                                <span className="text-gray-500">{getTaxDescription(code)}:</span>
                                                <span className="font-medium ml-1">{formatCurrency(amount)}</span>
                                            </div>
                                        )
                                    ))}
                                </div>
                            </div>
                        )}

                        {window.policyInfo && (
                            <p className="text-xs text-gray-500 mt-2 italic">{window.policyInfo}</p>
                        )}
                    </div>
                ))}
            </div>
        );
    };

    // Render Date Change Rules
    const renderDateChangeRules = () => {
        const dateChange = fareRules?.dateChange;
        if (!dateChange) return <p className="text-gray-500">No date change rules available</p>;

        return (
            <div className="space-y-4">
                {/* Summary Card */}
                {summary && (
                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-blue-700 mb-1">
                            <CalendarX className="w-4 h-4" />
                            <span className="font-medium">Date Change Summary</span>
                        </div>
                        <p className="text-sm">
                            Date Change Fee: {formatCurrency(summary.dateChangeFee)} + {formatCurrency(summary.dateChangeAdditionalFee)} additional fee
                        </p>
                        <p className="text-xs text-gray-600 mt-1">Time Window: {summary.dateChangeTimeWindow}</p>
                        {summary.dateChangePolicy && (
                            <p className="text-xs text-blue-600 mt-1">{summary.dateChangePolicy}</p>
                        )}
                    </div>
                )}

                {/* Time Windows */}
                {dateChange.timeWindows?.map((window: TimeWindow, index: number) => (
                    <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-2 mb-3">
                            <Clock4 className="w-4 h-4 text-gray-500" />
                            <span className="text-sm font-medium text-gray-700">
                                {formatTimeWindow(window.st, window.et)}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="bg-gray-50 p-2 rounded">
                                <p className="text-xs text-gray-500">Airline Fee</p>
                                <p className="font-semibold">{formatCurrency(window.amount || 0)}</p>
                            </div>
                            <div className="bg-gray-50 p-2 rounded">
                                <p className="text-xs text-gray-500">Additional Fee</p>
                                <p className="font-semibold">{formatCurrency(window.additionalFee || 0)}</p>
                            </div>
                        </div>

                        {/* Fee Breakdown */}
                        {window.fcs && Object.entries(window.fcs).filter(([_, value]) => value && Number(value) > 0).length > 0 && (
                            <div className="mt-3 pt-2 border-t border-gray-100">
                                <p className="text-xs font-medium text-gray-600 mb-2">Fee Breakdown</p>
                                <div className="grid grid-cols-2 gap-2">
                                    {Object.entries(window.fcs).map(([code, amount]: [string, any]) => (
                                        amount && Number(amount) > 0 && (
                                            <div key={code} className="text-xs">
                                                <span className="text-gray-500">{getTaxDescription(code)}:</span>
                                                <span className="font-medium ml-1">{formatCurrency(amount)}</span>
                                            </div>
                                        )
                                    ))}
                                </div>
                            </div>
                        )}

                        {window.policyInfo && (
                            <p className="text-xs text-gray-500 mt-2 italic">{window.policyInfo}</p>
                        )}
                    </div>
                ))}
            </div>
        );
    };

    // Render No Show Rules
    const renderNoShowRules = () => {
        const noShow = fareRules?.noShow;
        if (!noShow) return <p className="text-gray-500">No show rules available</p>;

        return (
            <div className="space-y-4">
                {/* Summary Card */}
                {summary && (
                    <div className="bg-orange-50 border border-orange-100 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-orange-700 mb-1">
                            <AlertCircle className="w-4 h-4" />
                            <span className="font-medium">No Show Policy</span>
                        </div>
                        <p className="text-sm">{summary.noShowPolicy}</p>
                        <p className="text-xs text-gray-600 mt-1">Time Window: {summary.noShowTimeWindow}</p>
                    </div>
                )}

                {/* Time Windows */}
                {noShow.timeWindows?.map((window: TimeWindow, index: number) => (
                    <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-2 mb-3">
                            <Clock className="w-4 h-4 text-gray-500" />
                            <span className="text-sm font-medium text-gray-700">
                                {formatTimeWindow(window.st, window.et)}
                            </span>
                        </div>

                        {window.policyInfo && (
                            <div className="bg-amber-50 border border-amber-100 rounded p-3">
                                <p className="text-sm text-amber-800">{window.policyInfo}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        );
    };

    // Render Seat Charges
    const renderSeatCharges = () => {
        const seatCharges = fareRules?.seatCharges;
        if (!seatCharges || seatCharges.length === 0) return <p className="text-gray-500">No seat charge information available</p>;

        return (
            <div className="space-y-4">
                {seatCharges.map((charge: TimeWindow, index: number) => (
                    <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-2 mb-3">
                            <Armchair className="w-4 h-4 text-gray-500" />
                            <span className="text-sm font-medium text-gray-700">
                                {formatTimeWindow(charge.st, charge.et)}
                            </span>
                        </div>

                        {charge.policyInfo && (
                            <div className="bg-purple-50 border border-purple-100 rounded p-3">
                                <p className="text-sm text-purple-800">{charge.policyInfo}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <RefreshCw className="w-5 h-5 text-blue-600" />
                            <h2 className="text-xl font-bold text-gray-900">
                                {fareType} Fare Rules
                            </h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Route Summary */}
                    {fromLocation && toLocation && (
                        <div className="mt-2 flex items-center gap-2 text-xs bg-gray-50 p-2 rounded-lg">
                            <Shield className="w-3 h-3 text-gray-500" />
                            <span className="font-medium">{fromLocation.city}</span>
                            <span className="text-gray-400">({fromLocation.code})</span>
                            <ArrowRight className="w-2 h-2 text-gray-400" />
                            <span className="font-medium">{toLocation.city}</span>
                            <span className="text-gray-400">({toLocation.code})</span>
                            {summary?.route && (
                                <span className="ml-1 text-xs bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded-full">
                                    {summary.route}
                                </span>
                            )}
                        </div>
                    )}

                    {/* Tabs */}
                    <div className="flex gap-2 mt-4">
                        <button
                            onClick={() => setActiveTab('cancellation')}
                            className={`
                                flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                                ${activeTab === 'cancellation'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }
                            `}
                        >
                            <Ban className="w-3 h-3" />
                            Cancellation
                        </button>
                        <button
                            onClick={() => setActiveTab('dateChange')}
                            className={`
                                flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                                ${activeTab === 'dateChange'
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }
                            `}
                        >
                            <CalendarX className="w-3 h-3" />
                            Date Change
                        </button>
                        <button
                            onClick={() => setActiveTab('noShow')}
                            className={`
                                flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                                ${activeTab === 'noShow'
                                    ? 'bg-orange-100 text-orange-700'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }
                            `}
                        >
                            <AlertCircle className="w-3 h-3" />
                            No Show
                        </button>
                        <button
                            onClick={() => setActiveTab('seat')}
                            className={`
                                flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                                ${activeTab === 'seat'
                                    ? 'bg-purple-100 text-purple-700'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }
                            `}
                        >
                            <Armchair className="w-3 h-3" />
                            Seat
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="overflow-y-auto p-6" style={{ maxHeight: 'calc(80vh - 200px)' }}>
                    {/* Refundable Status */}
                    {summary && (
                        <div className={`mb-4 p-3 rounded-lg ${summary.isRefundable ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                            <div className="flex items-center gap-2">
                                {summary.isRefundable ? (
                                    <>
                                        <Check className="w-4 h-4 text-green-600" />
                                        <span className="text-sm font-medium text-green-700">Refundable Fare</span>
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="w-4 h-4 text-red-600" />
                                        <span className="text-sm font-medium text-red-700">Non-Refundable Fare</span>
                                    </>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Tab Content */}
                    {activeTab === 'cancellation' && renderCancellationRules()}
                    {activeTab === 'dateChange' && renderDateChangeRules()}
                    {activeTab === 'noShow' && renderNoShowRules()}
                    {activeTab === 'seat' && renderSeatCharges()}
                </div>

                {/* Fare Amount Summary (if provided) */}
                {totalFare && totalFare > 0 && (
                    <div className="px-6 py-2 bg-blue-50 border-t border-blue-100">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-blue-800">Total Fare:</span>
                            <span className="text-lg font-bold text-blue-600">{formatCurrency(totalFare)}</span>
                        </div>
                    </div>
                )}

                {/* Footer with Actions */}
                <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-2">
                    <div className="flex items-center justify-end gap-3">
                        {/* <button
                            onClick={() => {
                                onCancel();
                                onClose();
                            }}
                            className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                        >
                            Cancel1234
                        </button> */}
                        {/* Footer with Actions */}
                        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-2">
                            <div className="flex items-center justify-end gap-3">
                                <button
                                    onClick={() => {
                                        onCancel();
                                        onClose();
                                    }}
                                    className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                

                                <button
                                    onClick={() => {
                                        const newSelection = {
                                            fromLocation,
                                            toLocation,
                                            selectedFareId,
                                            fareType,
                                            totalFare,
                                            currency
                                        };

                                        const existingSelections = sessionStorage.getItem('selectedMultiCityFares');
                                        let selections = [];

                                        if (existingSelections) {
                                            selections = JSON.parse(existingSelections);
                                        }

                                        selections.push(newSelection);
                                        sessionStorage.setItem('selectedMultiCityFares', JSON.stringify(selections));

                                        
                                        window.dispatchEvent(new Event('selectedFaresUpdated'));

                                        console.log("All Selected Fares:", selections);
                                        onSelect();
                                        onClose();
                                    }}
                                    className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
                                >
                                    Select This Fare
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}