// components/FareRuleDetails.tsx
import { X, Clock, Calendar, CreditCard, AlertCircle, Info, CheckCircle, XCircle, ChevronDown, ChevronUp, Plane, Luggage, Utensils, Briefcase, Wifi, Coffee, Users } from 'lucide-react';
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

export default function FareRuleDetails({ fullFlightDetails, fareRuleData, onClose, onConfirm, selectedFare }: FareRuleDetailsProps) {
    console.log('############5', selectedFare);
    console.log('%%%%%%%%%%%%%%%%%%%', selectedFare?.id);

    const [expandedSections, setExpandedSections] = useState<string[]>([
        'cancellation',
        'date-change',
        'baggage',
        'fare-breakdown'
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const navigate = useNavigate();

    if (!fareRuleData?.data) return null;

    const { data } = fareRuleData;
    const fareRule = data.fareRules?.[0];
    const summary = data.summary?.summaries?.[0];
    const rawResponse = data.rawResponse?.fareRule;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const toggleSection = (sectionId: string) => {
        setExpandedSections(prev =>
            prev.includes(sectionId)
                ? prev.filter(id => id !== sectionId)
                : [...prev, sectionId]
        );
    };

    const isSectionExpanded = (sectionId: string) => expandedSections.includes(sectionId);

    // Extract cancellation rules
    const cancellationRules = fareRule?.structuredRules?.cancellation;
    const dateChangeRules = fareRule?.structuredRules?.dateChange;
    const noShowRules = fareRule?.structuredRules?.noShow;
    const seatCharges = fareRule?.structuredRules?.seatCharges;

    // Get time window display
    const formatTimeWindow = (start: string, end: string) => {
        const startHours = parseInt(start);
        const endHours = parseInt(end);

        if (endHours === 8760) return `${startHours}+ hours before departure`;
        if (startHours === 0) return `Within ${endHours} hours of departure`;
        return `${startHours}-${endHours} hours before departure`;
    };

    const clearError = () => {
        setErrorMessage(null);
    };

    const handleConfirmAndContinue = async () => {
        // Clear any previous errors
        clearError();
        setIsLoading(true);
        
        try {
            console.log('Confirm button clicked');
            console.log('Selected Fare:', selectedFare);
            console.log('Selected Fare ID:', selectedFare?.id);
            console.log('Selected Fare priceIds:', selectedFare?.priceIds);

            // Check if we have valid price IDs
            const priceIdsToCheck = selectedFare?.priceIds || (selectedFare?.id ? [selectedFare.id] : []);
            
            let priceAvailabilityResponse = null;
            
            if (!priceIdsToCheck || priceIdsToCheck.length === 0) {
                console.error('No price IDs available to check');
                console.log('No price IDs available, proceeding without price check');
            } else {
                console.log('Calling checkPriceAvailability with priceIds:', priceIdsToCheck);
                
                try {
                    priceAvailabilityResponse = await checkPriceAvailability(priceIdsToCheck);
                    console.log('Price Availability Response:', priceAvailabilityResponse);

                    // Store the price availability response in sessionStorage
                    if (priceAvailabilityResponse) {
                        sessionStorage.setItem('priceAvailabilityResponse', JSON.stringify(priceAvailabilityResponse));
                    }

                    // Check the actual response structure from your API
                    if (priceAvailabilityResponse) {
                        // Check if fare is unavailable
                        if (priceAvailabilityResponse.data?.unavailable === true || 
                            priceAvailabilityResponse.status === 'UNAVAILABLE' ||
                            priceAvailabilityResponse.message?.includes('not available')) {
                            
                            setErrorMessage('Selected fare is no longer available. Please choose another flight.');
                            setIsLoading(false);
                            return; // Don't proceed, stay on current page
                        }

                        // Check if price changed
                        if (priceAvailabilityResponse.data?.priceChanged === true ||
                            priceAvailabilityResponse.priceChanged === true ||
                            priceAvailabilityResponse.status === 'PRICE_CHANGED') {
                            
                            const confirmProceed = window.confirm(
                                `The fare price has changed from ${formatCurrency(priceAvailabilityResponse.oldPrice || 0)} to ${formatCurrency(priceAvailabilityResponse.newPrice || 0)}. Do you still want to proceed?`
                            );
                            
                            if (!confirmProceed) {
                                setIsLoading(false);
                                return; // Don't proceed, stay on current page
                            }
                        }
                    }
                } catch (apiError: any) {
                    console.error('API call failed:', apiError);
                    console.error('API Error response:', apiError.response?.data);
                    console.error('API Error status:', apiError.response?.status);
                    
                    // Store error response if available
                    if (apiError.response?.data) {
                        sessionStorage.setItem('priceAvailabilityError', JSON.stringify({
                            status: apiError.response.status,
                            data: apiError.response.data,
                            timestamp: new Date().toISOString()
                        }));
                    }
                    
                    // Set user-friendly error message based on error status
                    if (apiError.response?.status === 400) {
                        setErrorMessage('Unable to verify fare availability. Please try again.');
                    } else if (apiError.response?.status === 404) {
                        setErrorMessage('Fare information not found. Please try again.');
                    } else if (apiError.code === 'ECONNABORTED' || apiError.message?.includes('timeout')) {
                        setErrorMessage('Request timed out. Please check your connection and try again.');
                    } else if (!apiError.response && apiError.request) {
                        setErrorMessage('Network error. Please check your internet connection and try again.');
                    } else {
                        setErrorMessage('Failed to verify fare availability. Please try again.');
                    }
                    
                    setIsLoading(false);
                    return; // Don't proceed, stay on current page due to API error
                }
            }

            // Store flight details, fare rule data, and review response in sessionStorage
            sessionStorage.setItem('fullFlightDetails', JSON.stringify(fullFlightDetails));
            sessionStorage.setItem('fareRuleData', JSON.stringify(fareRuleData));
            
            // Store the review API response (this is the response that comes through review API)
            if (fareRuleData) {
                sessionStorage.setItem('reviewApiResponse', JSON.stringify(fareRuleData));
            }
            
            if (selectedFare) {
                sessionStorage.setItem('selectedFare', JSON.stringify(selectedFare));
            }

            // Store timestamp for tracking
            sessionStorage.setItem('bookingDataTimestamp', new Date().toISOString());

            // Call the original onConfirm prop if provided
            if (onConfirm) {
                onConfirm();
            }

            // Navigate to traveller info page only if we've successfully completed all steps
            navigate('/booking/traveller-info');
        } catch (error: any) {
            console.error('Price availability check failed:', error);
            
            // Store error in sessionStorage for debugging
            sessionStorage.setItem('bookingError', JSON.stringify({
                message: error.message,
                timestamp: new Date().toISOString()
            }));
            
            setErrorMessage('An unexpected error occurred. Please try again.');
            setIsLoading(false);
            // Don't navigate - stay on current page
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Fare Rules & Details</h2>
                        <p className="text-sm text-gray-500 mt-1">
                            {summary?.route || 'Route information'} • {summary?.type}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        disabled={isLoading}
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Error Message Display */}
                    {errorMessage && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-red-800 font-medium">{errorMessage}</p>
                                <button 
                                    onClick={clearError}
                                    className="text-sm text-red-600 hover:text-red-800 mt-1 underline"
                                >
                                    Dismiss
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Refundability Status Banner */}
                    <div className={`p-4 rounded-lg flex items-center gap-3 ${summary?.isRefundable
                        ? 'bg-green-50 border border-green-200'
                        : 'bg-red-50 border border-red-200'
                        }`}>
                        {summary?.isRefundable ? (
                            <CheckCircle className="w-6 h-6 text-green-600" />
                        ) : (
                            <XCircle className="w-6 h-6 text-red-600" />
                        )}
                        <div>
                            <p className={`font-semibold ${summary?.isRefundable ? 'text-green-800' : 'text-red-800'
                                }`}>
                                {summary?.isRefundable ? 'Refundable Fare' : 'Non-Refundable Fare'}
                            </p>
                            <p className="text-sm text-gray-600">
                                {summary?.isRefundable
                                    ? 'This fare allows cancellations and date changes with applicable fees'
                                    : 'This fare does not allow cancellations or date changes'}
                            </p>
                        </div>
                    </div>

                    {/* Cancellation Policy Section */}
                    {cancellationRules && (
                        <div className="border rounded-lg overflow-hidden">
                            <div
                                className="bg-gray-50 p-4 flex justify-between items-center cursor-pointer hover:bg-gray-100"
                                onClick={() => toggleSection('cancellation')}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-red-100 rounded-lg">
                                        <XCircle className="w-5 h-5 text-red-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-800">Cancellation Policy</h3>
                                        <p className="text-sm text-gray-500">
                                            {cancellationRules.timeWindows?.length || 0} time slots available
                                        </p>
                                    </div>
                                </div>
                                {isSectionExpanded('cancellation') ?
                                    <ChevronUp className="w-5 h-5 text-gray-500" /> :
                                    <ChevronDown className="w-5 h-5 text-gray-500" />
                                }
                            </div>

                            {isSectionExpanded('cancellation') && (
                                <div className="p-4 space-y-4">
                                    {/* Before Departure Summary */}
                                    {cancellationRules.beforeDeparture && (
                                        <div className="bg-blue-50 p-4 rounded-lg">
                                            <p className="text-sm font-medium text-blue-800 mb-2">Standard Cancellation</p>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <p className="text-xs text-gray-500">Airline Fee</p>
                                                    <p className="font-semibold">
                                                        {formatCurrency(cancellationRules.beforeDeparture.fcs?.ACF || 0)}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Platform Fee</p>
                                                    <p className="font-semibold">
                                                        {formatCurrency(cancellationRules.beforeDeparture.fcs?.CCF || 0)}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Total Fee</p>
                                                    <p className="font-semibold text-red-600">
                                                        {formatCurrency(
                                                            (cancellationRules.beforeDeparture.fcs?.ACF || 0) +
                                                            (cancellationRules.beforeDeparture.fcs?.CCF || 0)
                                                        )}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Time Window</p>
                                                    <p className="font-semibold flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {formatTimeWindow(
                                                            cancellationRules.beforeDeparture.st,
                                                            cancellationRules.beforeDeparture.et
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Time-based Windows */}
                                    {cancellationRules.timeWindows?.map((window: any, index: number) => (
                                        <div key={index} className="border rounded-lg p-4">
                                            <div className="flex items-center gap-2 mb-3">
                                                <Clock className="w-4 h-4 text-gray-500" />
                                                <span className="text-sm font-medium">
                                                    {formatTimeWindow(window.st, window.et)}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div>
                                                    <p className="text-xs text-gray-500">Airline Fee (ACF)</p>
                                                    <p className="font-semibold">{formatCurrency(window.fcs?.ACF || 0)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Platform Fee (CCF)</p>
                                                    <p className="font-semibold">{formatCurrency(window.fcs?.CCF || 0)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Total</p>
                                                    <p className="font-semibold text-red-600">
                                                        {formatCurrency((window.fcs?.ACF || 0) + (window.fcs?.CCF || 0))}
                                                    </p>
                                                </div>
                                            </div>
                                            {window.policyInfo && (
                                                <p className="text-xs text-gray-500 mt-2 italic">{window.policyInfo}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Date Change Policy Section */}
                    {dateChangeRules && (
                        <div className="border rounded-lg overflow-hidden">
                            <div
                                className="bg-gray-50 p-4 flex justify-between items-center cursor-pointer hover:bg-gray-100"
                                onClick={() => toggleSection('date-change')}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-100 rounded-lg">
                                        <Calendar className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-800">Date Change Policy</h3>
                                        <p className="text-sm text-gray-500">
                                            {dateChangeRules.timeWindows?.length || 0} time slots available
                                        </p>
                                    </div>
                                </div>
                                {isSectionExpanded('date-change') ?
                                    <ChevronUp className="w-5 h-5 text-gray-500" /> :
                                    <ChevronDown className="w-5 h-5 text-gray-500" />
                                }
                            </div>

                            {isSectionExpanded('date-change') && (
                                <div className="p-4 space-y-4">
                                    {/* Before Departure Summary */}
                                    {dateChangeRules.beforeDeparture && (
                                        <div className="bg-blue-50 p-4 rounded-lg">
                                            <p className="text-sm font-medium text-blue-800 mb-2">Standard Date Change</p>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <p className="text-xs text-gray-500">Airline Fee</p>
                                                    <p className="font-semibold">
                                                        {formatCurrency(dateChangeRules.beforeDeparture.fcs?.ARF || 0)}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Platform Fee</p>
                                                    <p className="font-semibold">
                                                        {formatCurrency(dateChangeRules.beforeDeparture.fcs?.CRF || 0)}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Total Fee</p>
                                                    <p className="font-semibold text-blue-600">
                                                        {formatCurrency(
                                                            (dateChangeRules.beforeDeparture.fcs?.ARF || 0) +
                                                            (dateChangeRules.beforeDeparture.fcs?.CRF || 0)
                                                        )}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Time Window</p>
                                                    <p className="font-semibold flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {formatTimeWindow(
                                                            dateChangeRules.beforeDeparture.st,
                                                            dateChangeRules.beforeDeparture.et
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                            {dateChangeRules.beforeDeparture.policyInfo && (
                                                <p className="text-xs text-gray-600 mt-2 font-medium">
                                                    {dateChangeRules.beforeDeparture.policyInfo}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {/* Time-based Windows */}
                                    {dateChangeRules.timeWindows?.map((window: any, index: number) => (
                                        <div key={index} className="border rounded-lg p-4">
                                            <div className="flex items-center gap-2 mb-3">
                                                <Clock className="w-4 h-4 text-gray-500" />
                                                <span className="text-sm font-medium">
                                                    {formatTimeWindow(window.st, window.et)}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div>
                                                    <p className="text-xs text-gray-500">Airline Fee (ARF)</p>
                                                    <p className="font-semibold">{formatCurrency(window.fcs?.ARF || 0)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Platform Fee (CRF)</p>
                                                    <p className="font-semibold">{formatCurrency(window.fcs?.CRF || 0)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Total</p>
                                                    <p className="font-semibold text-blue-600">
                                                        {formatCurrency((window.fcs?.ARF || 0) + (window.fcs?.CRF || 0))}
                                                    </p>
                                                </div>
                                            </div>
                                            {window.policyInfo && (
                                                <p className="text-xs text-gray-500 mt-2 italic">{window.policyInfo}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* No-Show Policy Section */}
                    {noShowRules && noShowRules.timeWindows?.length > 0 && (
                        <div className="border rounded-lg overflow-hidden">
                            <div
                                className="bg-gray-50 p-4 flex justify-between items-center cursor-pointer hover:bg-gray-100"
                                onClick={() => toggleSection('no-show')}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-orange-100 rounded-lg">
                                        <AlertCircle className="w-5 h-5 text-orange-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-800">No-Show Policy</h3>
                                        <p className="text-sm text-gray-500">Last minute cancellation rules</p>
                                    </div>
                                </div>
                                {isSectionExpanded('no-show') ?
                                    <ChevronUp className="w-5 h-5 text-gray-500" /> :
                                    <ChevronDown className="w-5 h-5 text-gray-500" />
                                }
                            </div>

                            {isSectionExpanded('no-show') && noShowRules.timeWindows.map((window: any, index: number) => (
                                <div key={index} className="p-4 border-t">
                                    <div className="bg-orange-50 p-4 rounded-lg">
                                        <div className="flex items-center gap-2 mb-3">
                                            <Clock className="w-4 h-4 text-orange-600" />
                                            <span className="font-medium">
                                                {formatTimeWindow(window.st, window.et)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-700">{window.policyInfo}</p>
                                        <p className="text-xs text-gray-500 mt-2">
                                            Only statutory taxes will be refunded
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Additional Charges Section */}
                    <div className="border rounded-lg overflow-hidden">
                        <div
                            className="bg-gray-50 p-4 flex justify-between items-center cursor-pointer hover:bg-gray-100"
                            onClick={() => toggleSection('additional')}
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-100 rounded-lg">
                                    <CreditCard className="w-5 h-5 text-purple-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-800">Additional Services</h3>
                                    <p className="text-sm text-gray-500">Seat selection and other charges</p>
                                </div>
                            </div>
                            {isSectionExpanded('additional') ?
                                <ChevronUp className="w-5 h-5 text-gray-500" /> :
                                <ChevronDown className="w-5 h-5 text-gray-500" />
                            }
                        </div>

                        {isSectionExpanded('additional') && (
                            <div className="p-4">
                                {/* Seat Charges */}
                                {seatCharges?.length > 0 && (
                                    <div className="mb-4">
                                        <h4 className="text-sm font-medium text-gray-700 mb-2">Seat Selection</h4>
                                        {seatCharges.map((charge: any, index: number) => (
                                            <div key={index} className="bg-gray-50 p-3 rounded-lg">
                                                <p className="text-sm">{charge.policyInfo || 'Paid seat selection available'}</p>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Available {formatTimeWindow('0', charge.et)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Baggage Charges if any */}
                                {fareRule?.structuredRules?.baggageCharges?.length > 0 && (
                                    <div>
                                        <h4 className="text-sm font-medium text-gray-700 mb-2">Baggage Charges</h4>
                                        {fareRule.structuredRules.baggageCharges.map((charge: any, index: number) => (
                                            <div key={index} className="bg-gray-50 p-3 rounded-lg">
                                                <p className="text-sm">{charge.policyInfo || 'Additional baggage charges apply'}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Fare Breakdown Section */}
                    {selectedFare && (
                        <div className="border rounded-lg overflow-hidden">
                            <div
                                className="bg-gray-50 p-4 flex justify-between items-center cursor-pointer hover:bg-gray-100"
                                onClick={() => toggleSection('fare-breakdown')}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-green-100 rounded-lg">
                                        <Info className="w-5 h-5 text-green-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-800">Fare Breakdown</h3>
                                        <p className="text-sm text-gray-500">Detailed price components</p>
                                    </div>
                                </div>
                                {isSectionExpanded('fare-breakdown') ?
                                    <ChevronUp className="w-5 h-5 text-gray-500" /> :
                                    <ChevronDown className="w-5 h-5 text-gray-500" />
                                }
                            </div>

                            {isSectionExpanded('fare-breakdown') && selectedFare.fd?.ADULT?.fC && (
                                <div className="p-4">
                                    <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Base Fare (BF)</span>
                                            <span className="font-medium">{formatCurrency(selectedFare.fd.ADULT.fC.BF || 0)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Taxes & Fees (TAF)</span>
                                            <span className="font-medium">{formatCurrency(selectedFare.fd.ADULT.fC.TAF || 0)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Management Fee (MF)</span>
                                            <span className="font-medium">{formatCurrency(selectedFare.fd.ADULT.fC.MF || 0)}</span>
                                        </div>
                                        <div className="border-t pt-2 mt-2">
                                            <div className="flex justify-between font-bold">
                                                <span>Total Fare (TF)</span>
                                                <span className="text-green-600">{formatCurrency(selectedFare.fd.ADULT.fC.TF || 0)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Summary Cards */}
                    {summary && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <div className="bg-gray-50 p-3 rounded-lg">
                                <p className="text-xs text-gray-500">Cancellation</p>
                                <p className="font-semibold text-sm">{summary.hasCancellation ? 'Available' : 'Not Available'}</p>
                            </div>
                            <div className="bg-gray-50 p-3 rounded-lg">
                                <p className="text-xs text-gray-500">Date Change</p>
                                <p className="font-semibold text-sm">{summary.hasDateChange ? 'Available' : 'Not Available'}</p>
                            </div>
                            <div className="bg-gray-50 p-3 rounded-lg">
                                <p className="text-xs text-gray-500">No Show</p>
                                <p className="font-semibold text-sm">{summary.hasNoShow ? 'Applicable' : 'Not Applicable'}</p>
                            </div>
                            <div className="bg-gray-50 p-3 rounded-lg">
                                <p className="text-xs text-gray-500">Seat Charges</p>
                                <p className="font-semibold text-sm">{summary.hasSeatCharges ? 'Applicable' : 'Free Selection'}</p>
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4 border-t">
                        <button
                            onClick={onClose}
                            disabled={isLoading}
                            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Close
                        </button>
                        <button
                            onClick={handleConfirmAndContinue}
                            disabled={isLoading}
                            className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span>Verifying...</span>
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