import { useLocation, useNavigate } from 'react-router-dom';
import { Plane, Clock, Calendar, ArrowLeft, Download, Printer, X, AlertCircle, CreditCard, Luggage, User, Info } from 'lucide-react';
import { useState } from 'react';
import { getReviewDetails } from '@/api/flightService.api';

interface FareRulesPageProps {
    onConfirm?: () => void;
}

export default function FareRulesPage({ onConfirm }: FareRulesPageProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const { fareRuleData, flightDetails, selectedFare, fareId } = location.state || {};
    const [activeTab, setActiveTab] = useState<'cancellation' | 'datechange' | 'noshow' | 'seat' | 'summary'>('summary');

    if (!fareRuleData) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center max-w-md mx-auto p-6">
                    <div className="bg-yellow-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="w-8 h-8 text-yellow-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">No Fare Data Available</h2>
                    <p className="text-gray-600 mb-6">Please select a fare first to view the rules.</p>
                    <button
                        onClick={() => navigate(-1)}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Go Back to Fares
                    </button>
                </div>
            </div>
        );
    }

    const { fareRule, status } = fareRuleData;
    const routeKey = Object.keys(fareRule)[0];
    const ruleData = routeKey && fareRule[routeKey] ? fareRule[routeKey] : undefined;
    const { tfr } = ruleData;

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    const getTimeRangeText = (st: string, et: string) => {
        const startHour = parseInt(st);
        const endHour = parseInt(et);

        if (endHour >= 8760) return `${startHour}+ hours before departure`;
        if (endHour >= 168) return `${startHour} hours to ${Math.floor(endHour / 24)} days before departure`;
        if (endHour >= 24) return `${startHour} to ${Math.floor(endHour / 24)} days before departure`;
        return `${startHour} to ${endHour} hours before departure`;
    };

    const handleConfirm = async () => {
        try {
            // Prepare the payload with fareId(s)
            const payload = {
                priceIds: [fareId] // or [selectedFare?.FareId] depending on your data structure
            };

            // Call the review API
            const reviewData = await getReviewDetails(payload);

            if (reviewData.data.mappedData.status.success === false) {
                console.log("ERROR: Not get review data");
                alert("ERROR: Not get review data");
                return;
            }
            const keysToCheck = ['bookingId', 'onewayReviewData', 'ancillarySessionId'];
            keysToCheck.forEach(key => {
                if (sessionStorage.getItem(key)) {
                    console.log(`Clearing existing ${key} from session storage`);
                    sessionStorage.removeItem(key);
                }
            });
            sessionStorage.setItem("onewayReviewData", JSON.stringify(reviewData.data));
            sessionStorage.setItem("ancillarySessionId", reviewData.data.sessionId);
            sessionStorage.setItem("bookingId", reviewData.data.mappedData.bookingId);
            // Store the review data if needed for next page
            // You can pass it via navigate state or store in context
            if (onConfirm) {
                onConfirm();
            }

            // Navigate to confirmation page with review data
            navigate('/booking/traveller-info', {
                state: {
                    reviewData,
                    fareRuleData,
                    flightDetails,
                    selectedFare,
                    fareId
                }
            });
        } catch (error) {
            console.error("Error calling review API:", error);
            // Handle error - show error message to user
            alert("Failed to get review details. Please try again.");
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const handleDownload = () => {
        const dataStr = JSON.stringify(fareRuleData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
        const exportFileDefaultName = `fare_rules_${routeKey}_${Date.now()}.json`;
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    };

    // Extract flight details
    const flightData = flightDetails?.data;
    const segments = flightData?.segments || [];
    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];
    const totalStops = segments.length > 0 ? segments.length - 1 : 0;

    const tabs = [
        { id: 'summary', label: 'Summary', icon: Info },
        { id: 'cancellation', label: 'Cancellation', icon: X, hasData: tfr?.CANCELLATION?.length > 0 },
        { id: 'datechange', label: 'Date Change', icon: Calendar, hasData: tfr?.DATECHANGE?.length > 0 },
        { id: 'noshow', label: 'No Show', icon: Clock, hasData: tfr?.NO_SHOW?.length > 0 },
        { id: 'seat', label: 'Seat Policy', icon: Luggage, hasData: tfr?.SEAT_CHARGEABLE?.length > 0 },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm print:shadow-none">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => navigate(-1)}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors print:hidden"
                            >
                                <ArrowLeft className="w-5 h-5 text-gray-600" />
                            </button>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Fare Rules & Policies</h1>
                                <p className="text-sm text-gray-500 mt-1">
                                    Review the fare rules before confirming your booking
                                </p>
                            </div>
                        </div>
                        {/* <div className="flex items-center gap-2 print:hidden">
                            <button
                                onClick={handlePrint}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                title="Print"
                            >
                                <Printer className="w-5 h-5 text-gray-600" />
                            </button>
                            <button
                                onClick={handleDownload}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                title="Download"
                            >
                                <Download className="w-5 h-5 text-gray-600" />
                            </button>
                        </div> */}
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* Flight Summary Card */}
                {/* <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6 print:shadow-none print:border print:mb-4">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Plane className="w-5 h-5 text-blue-600" />
                        Flight Details
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Route</p>
                            <p className="text-lg font-semibold text-gray-900">
                                {firstSegment?.DepartureAirport?.cityCode || 'N/A'} → {lastSegment?.ArrivalAirport?.cityCode || 'N/A'}
                            </p>
                            <p className="text-sm text-gray-600">
                                {firstSegment?.DepartureAirport?.city || 'N/A'} to {lastSegment?.ArrivalAirport?.city || 'N/A'}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Duration & Stops</p>
                            <p className="text-lg font-semibold text-gray-900">
                                {formatDuration(segments.reduce((sum: number, seg: any) => sum + (seg.Duration || 0), 0))}
                            </p>
                            <p className="text-sm text-gray-600">
                                {totalStops === 0 ? 'Non-stop' : `${totalStops} stop${totalStops > 1 ? 's' : ''}`}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Airline & Flight</p>
                            <p className="text-lg font-semibold text-gray-900">
                                {flightData?.airlines?.[0]?.name || 'Airline'}
                            </p>
                            <p className="text-sm text-gray-600">
                                Flight {flightData?.flightNumbers?.join(', ') || 'N/A'}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Selected Fare</p>
                            <p className="text-lg font-semibold text-gray-900">
                                {formatCurrency(selectedFare?.priceSummary?.AdultFare?.total || 0)}
                            </p>
                            <p className="text-sm text-gray-600">
                                {selectedFare?.FareIdentifierType || 'Standard'} • {selectedFare?.FareDetails?.AdultFare?.CabinClass || 'Economy'}
                            </p>
                        </div>
                    </div>
                </div> */}

                {/* Tabs Navigation */}
                <div className="bg-white rounded-t-xl shadow-sm border border-gray-200 border-b-0 overflow-x-auto print:hidden">
                    <div className="flex">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => tab.hasData !== false && setActiveTab(tab.id as any)}
                                    disabled={tab.hasData === false}
                                    className={`
                                        px-6 py-3 text-sm font-medium transition-all relative
                                        ${activeTab === tab.id
                                            ? 'text-blue-600 border-b-2 border-blue-600'
                                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                        }
                                        ${tab.hasData === false ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                                    `}
                                >
                                    <div className="flex items-center gap-2">
                                        <Icon className="w-4 h-4" />
                                        <span>{tab.label}</span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Tab Content */}
                <div className="bg-white rounded-b-xl shadow-sm border border-gray-200 p-6 print:shadow-none print:border">
                    {/* Summary Tab */}
                    {activeTab === 'summary' && (
                        <div className="space-y-6">
                            {/* Selected Fare Information */}
                            {selectedFare && (
                                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <CreditCard className="w-5 h-5 text-blue-600" />
                                        Selected Fare Summary
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                        <div>
                                            <p className="text-xs text-gray-600">Fare Type</p>
                                            <p className="text-base font-semibold text-gray-900">{selectedFare.FareIdentifierType || 'Standard'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-600">Total Amount</p>
                                            <p className="text-2xl font-bold text-blue-600">{formatCurrency(selectedFare.priceSummary?.AdultFare?.total || 0)}</p>
                                            <p className="text-xs text-gray-500">
                                                Base: {formatCurrency(selectedFare.priceSummary?.AdultFare?.baseFare || 0)} +
                                                Tax: {formatCurrency(selectedFare.priceSummary?.AdultFare?.tax || 0)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-600">Cabin Class</p>
                                            <p className="text-base font-semibold text-gray-900">{selectedFare.FareDetails?.AdultFare?.CabinClass || 'Economy'}</p>
                                            <p className="text-xs text-gray-500">Class {selectedFare.FareDetails?.AdultFare?.cB || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-600">Refundable</p>
                                            <p className={`text-base font-semibold ${selectedFare.FareDetails?.AdultFare?.RefundableType === 1 ? 'text-green-600' : 'text-red-600'}`}>
                                                {selectedFare.FareDetails?.AdultFare?.RefundableType === 1 ? 'Yes' : 'No'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Baggage Information */}
                            {selectedFare?.FareDetails?.AdultFare?.BaggageInfo && (
                                <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <Luggage className="w-5 h-5 text-purple-600" />
                                        Baggage Information
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="bg-white rounded-lg p-3">
                                            <p className="text-sm text-gray-500">Cabin Baggage</p>
                                            <p className="text-xl font-semibold text-gray-900">
                                                {selectedFare.FareDetails.AdultFare.BaggageInfo.ClassCode || 'N/A'}
                                            </p>
                                        </div>
                                        <div className="bg-white rounded-lg p-3">
                                            <p className="text-sm text-gray-500">Check-in Baggage</p>
                                            <p className="text-xl font-semibold text-gray-900">
                                                {selectedFare.FareDetails.AdultFare.BaggageInfo.CheckInBaggage || 'N/A'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Available Policies Summary */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <Info className="w-5 h-5 text-blue-600" />
                                    Available Policies
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                                        <X className="w-6 h-6 text-red-600 mb-2" />
                                        <p className="font-semibold text-gray-900">Cancellation</p>
                                        <p className="text-sm text-gray-600">
                                            {tfr?.CANCELLATION?.length > 0 ? `${tfr.CANCELLATION.length} policy(s) available` : 'Not available'}
                                        </p>
                                    </div>
                                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                                        <Calendar className="w-6 h-6 text-blue-600 mb-2" />
                                        <p className="font-semibold text-gray-900">Date Change</p>
                                        <p className="text-sm text-gray-600">
                                            {tfr?.DATECHANGE?.length > 0 ? `${tfr.DATECHANGE.length} policy(s) available` : 'Not available'}
                                        </p>
                                    </div>
                                    <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                                        <Clock className="w-6 h-6 text-orange-600 mb-2" />
                                        <p className="font-semibold text-gray-900">No Show</p>
                                        <p className="text-sm text-gray-600">
                                            {tfr?.NO_SHOW?.length > 0 ? `${tfr.NO_SHOW.length} policy(s) available` : 'Not available'}
                                        </p>
                                    </div>
                                    <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                                        <Luggage className="w-6 h-6 text-purple-600 mb-2" />
                                        <p className="font-semibold text-gray-900">Seat Policy</p>
                                        <p className="text-sm text-gray-600">
                                            {tfr?.SEAT_CHARGEABLE?.length > 0 ? `${tfr.SEAT_CHARGEABLE.length} policy(s) available` : 'Not available'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Status */}
                            {status && (
                                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                                    <p className="text-sm text-green-800">
                                        <span className="font-semibold">✓ Status:</span> {status.success ? 'Fare rules loaded successfully' : 'Failed to load fare rules'}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Cancellation Tab */}
                    {activeTab === 'cancellation' && tfr?.CANCELLATION && tfr.CANCELLATION.length > 0 && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                                    <X className="w-5 h-5 text-red-600" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">Cancellation Policy</h3>
                                    <p className="text-sm text-gray-500">Review cancellation charges based on time period</p>
                                </div>
                            </div>
                            {tfr.CANCELLATION.map((rule: any, index: number) => (
                                <div key={index} className="bg-gray-50 rounded-lg p-5 border border-gray-200 hover:shadow-md transition-shadow">
                                    <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                                        <div className="flex-1">
                                            <div className="inline-flex items-center gap-2 bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-semibold mb-3">
                                                <Clock className="w-3 h-3" />
                                                Policy {index + 1}
                                            </div>
                                            <p className="text-sm font-semibold text-gray-700 mb-1">Time Period</p>
                                            <p className="text-lg font-medium text-gray-900">
                                                {getTimeRangeText(rule.st, rule.et)}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-semibold text-gray-700 mb-1">Cancellation Fee</p>
                                            <p className="text-2xl font-bold text-red-600">
                                                {formatCurrency(rule.amount + (rule.additionalFee || 0))}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Airline: {formatCurrency(rule.amount)}<br />
                                                Fee: {formatCurrency(rule.additionalFee || 0)}
                                            </p>
                                        </div>
                                    </div>
                                    {rule.policyInfo && (
                                        <div className="mt-3 pt-3 border-t border-gray-200">
                                            <p className="text-sm text-gray-600 flex items-start gap-2">
                                                <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                                                {rule.policyInfo}
                                            </p>
                                        </div>
                                    )}
                                    {rule.FareComponentsSummary && (
                                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div className="bg-white rounded-lg p-3">
                                                <p className="text-xs text-gray-500">Airline Cancellation Fee</p>
                                                <p className="text-base font-semibold text-gray-900">
                                                    {formatCurrency(rule.FareComponentsSummary.AirlineCancellationFee)}
                                                </p>
                                            </div>
                                            <div className="bg-white rounded-lg p-3">
                                                <p className="text-xs text-gray-500">Tripjack Cancellation Fee</p>
                                                <p className="text-base font-semibold text-gray-900">
                                                    {formatCurrency(rule.FareComponentsSummary.TripjackCancellationFee)}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Date Change Tab */}
                    {activeTab === 'datechange' && tfr?.DATECHANGE && tfr.DATECHANGE.length > 0 && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <Calendar className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">Date Change Policy</h3>
                                    <p className="text-sm text-gray-500">Review rescheduling charges based on time period</p>
                                </div>
                            </div>
                            {tfr.DATECHANGE.map((rule: any, index: number) => (
                                <div key={index} className="bg-gray-50 rounded-lg p-5 border border-gray-200 hover:shadow-md transition-shadow">
                                    <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                                        <div className="flex-1">
                                            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold mb-3">
                                                <Clock className="w-3 h-3" />
                                                Policy {index + 1}
                                            </div>
                                            <p className="text-sm font-semibold text-gray-700 mb-1">Time Period</p>
                                            <p className="text-lg font-medium text-gray-900">
                                                {getTimeRangeText(rule.st, rule.et)}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-semibold text-gray-700 mb-1">Reschedule Fee</p>
                                            <p className="text-2xl font-bold text-blue-600">
                                                {formatCurrency(rule.amount + (rule.additionalFee || 0))}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Airline: {formatCurrency(rule.amount)}<br />
                                                Fee: {formatCurrency(rule.additionalFee || 0)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-2">
                                        <p className="text-sm text-amber-600 font-medium flex items-center gap-2">
                                            <AlertCircle className="w-4 h-4" />
                                            {rule.policyInfo}
                                        </p>
                                    </div>
                                    {rule.FareComponentsSummary && (
                                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div className="bg-white rounded-lg p-3">
                                                <p className="text-xs text-gray-500">Airline Reschedule Fee</p>
                                                <p className="text-base font-semibold text-gray-900">
                                                    {formatCurrency(rule.FareComponentsSummary.AirlineRescheduleFee)}
                                                </p>
                                            </div>
                                            <div className="bg-white rounded-lg p-3">
                                                <p className="text-xs text-gray-500">Tripjack Reschedule Fee</p>
                                                <p className="text-base font-semibold text-gray-900">
                                                    {formatCurrency(rule.FareComponentsSummary.TripjackRescheduleFee)}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* No Show Tab */}
                    {activeTab === 'noshow' && tfr?.NO_SHOW && tfr.NO_SHOW.length > 0 && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                    <Clock className="w-5 h-5 text-orange-600" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">No Show Policy</h3>
                                    <p className="text-sm text-gray-500">Review penalties for no-show cases</p>
                                </div>
                            </div>
                            {tfr.NO_SHOW.map((rule: any, index: number) => (
                                <div key={index} className="bg-orange-50 rounded-lg p-5 border border-orange-200">
                                    <div className="flex items-start gap-3">
                                        <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                                        <div className="flex-1">
                                            <p className="text-sm font-semibold text-orange-800 mb-2">Policy Information</p>
                                            <p className="text-base text-orange-800">{rule.policyInfo}</p>
                                            {rule.st && rule.et && (
                                                <div className="mt-3 pt-2 border-t border-orange-200">
                                                    <p className="text-xs text-orange-600">
                                                        Applicable: {getTimeRangeText(rule.st, rule.et)}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Seat Policy Tab */}
                    {activeTab === 'seat' && tfr?.SEAT_CHARGEABLE && tfr.SEAT_CHARGEABLE.length > 0 && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                    <Luggage className="w-5 h-5 text-purple-600" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">Seat Selection Policy</h3>
                                    <p className="text-sm text-gray-500">View seat selection charges and availability</p>
                                </div>
                            </div>
                            {tfr.SEAT_CHARGEABLE.map((rule: any, index: number) => (
                                <div key={index} className="bg-purple-50 rounded-lg p-5 border border-purple-200">
                                    <div className="flex items-start gap-3">
                                        <User className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                                        <div className="flex-1">
                                            <p className="text-sm font-semibold text-purple-800 mb-2">Policy {index + 1}</p>
                                            <p className="text-base font-medium text-purple-800">{rule.policyInfo}</p>
                                            {rule.st && rule.et && (
                                                <div className="mt-3 pt-2 border-t border-purple-200">
                                                    <p className="text-xs text-purple-600">
                                                        Available: {getTimeRangeText(rule.st, rule.et)}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Empty State for Tabs with No Data */}
                    {activeTab !== 'summary' && (!tfr?.[activeTab.toUpperCase()] || tfr[activeTab.toUpperCase()].length === 0) && (
                        <div className="text-center py-12">
                            <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                                <Info className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Information Available</h3>
                            <p className="text-gray-500">No policy information is available for this section.</p>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-end pb-8 print:hidden">
                    <button
                        onClick={() => navigate(-1)}
                        className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                    >
                        Back to Fares
                    </button>
                    <button
                        onClick={handleConfirm}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
                    >
                        Confirm & Proceed to Booking
                    </button>
                </div>
            </div>
        </div>
    );
}