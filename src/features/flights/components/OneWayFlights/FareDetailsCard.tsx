
import { X, BaggageClaim, Briefcase, Clock, Check, Coffee, Users, CreditCard, Info, ChevronDown, ChevronUp, Wifi, Utensils, Luggage, Plane } from 'lucide-react';
import { useState } from 'react';
import { getFareRule } from '../../../../api/flights.api';
import FareRuleDetails from '../../components/OneWayFlights/FareRuleDetails';

interface FareDetailsCardProps {
    fare: any;
    onClose: () => void;
    onConfirm: (selectedFareId: string) => void;
}

export default function FareDetailsCard({ fare, onClose, onConfirm }: FareDetailsCardProps) {

    const [expandedSections, setExpandedSections] = useState<string[]>(['flight-summary']);
    const [selectedFareId, setSelectedFareId] = useState<string | null>(null);

    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    const formatTime = (datetime: string) => {
        return new Date(datetime).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        });
    };

    const formatDate = (datetime: string) => {
        return new Date(datetime).toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'short',
            weekday: 'short',
        });
    };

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

    const handleFareSelect = async (fareId: string) => {
        console.log("!!!!!!!!!!!!!!", fareId);
        setSelectedFareId(fareId);
        console.log("2. Selected Fare ID set to:", fareId);
        try {
            setLoadingFareId(fareId);
            // setSelectedFareId(fareId);
            const response = await getFareRule(fareId);
            console.log("***********************Getting one way flight fare details*******************", response)
            setFareRuleData(response);
            setShowFareRule(true);
            console.log("4. SelectedFareId in state:", selectedFareId);

            // onConfirm(fareId);

        } catch (error) {
            console.error('Error fetching fare rule:', error);

            alert('Failed to fetch fare rules. Please try again.');
        } finally {
            setLoadingFareId(null);
        }
    };

    if (!fare?.data) return null;

    const { data } = fare;
    const fareOptions = data.fareOptions || [];
    const tripBaggageInfo = data.tai?.tbi;
    const [loadingFareId, setLoadingFareId] = useState<string | null>(null);
    const [fareRuleData, setFareRuleData] = useState<any>(null);
    const [showFareRule, setShowFareRule] = useState(false);


    // Get fare badge color based on type
    const getFareBadgeColor = (fareIdentifier: string) => {
        switch (fareIdentifier) {
            case 'UPFRONT': return 'bg-purple-100 text-purple-800';
            case 'PUBLISHED': return 'bg-blue-100 text-blue-800';
            case 'SME': return 'bg-green-100 text-green-800';
            case 'FLEXI_PLUS': return 'bg-orange-100 text-orange-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-2xl font-bold">Select Your Fare</h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {fareOptions.length} fare options available
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Flight Summary - Always visible */}
                    <div
                        className="bg-blue-50 p-4 rounded-lg mb-6 cursor-pointer"
                        onClick={() => toggleSection('flight-summary')}
                    >
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <Plane className="w-5 h-5 text-blue-600" />
                                <h3 className="font-semibold">Flight Summary</h3>
                                {isSectionExpanded('flight-summary') ?
                                    <ChevronUp className="w-4 h-4" /> :
                                    <ChevronDown className="w-4 h-4" />
                                }
                            </div>
                            <div className="text-sm text-gray-600">
                                {data.airlines?.[0]?.name} • {data.flightNumbers?.join(', ')}
                            </div>
                        </div>

                        {isSectionExpanded('flight-summary') && (
                            <div className="mt-4">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <span className="text-sm text-gray-600">Flight</span>
                                        <p className="font-semibold">{data.airlines?.[0]?.name} - {data.flightNumbers?.join(', ')}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-sm text-gray-600">Duration</span>
                                        <p className="font-semibold">{formatDuration(data.totalDuration)}</p>
                                    </div>
                                </div>
                                <div className="flex justify-between mt-3">
                                    <div>
                                        <p className="text-lg font-bold">{data.departure?.airportCode}</p>
                                        <p className="text-sm text-gray-600">{data.departure?.city}</p>
                                        <p className="text-xs text-gray-500">Terminal {data.departure?.terminal}</p>
                                    </div>
                                    <div className="text-center">
                                        <Clock className="w-4 h-4 text-gray-400 mx-auto" />
                                        <p className="text-xs text-gray-500">{getStopText(data.totalStops)}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg font-bold">{data.arrival?.airportCode}</p>
                                        <p className="text-sm text-gray-600">{data.arrival?.city}</p>
                                        <p className="text-xs text-gray-500">Terminal {data.arrival?.terminal}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Fare Options Cards - 2 in a row for better readability */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {fareOptions.map((fareOption, index) => {
                            const fd = fareOption?.fd?.ADULT;
                            const fareComponent = fd?.fC;
                            const baggageInfo = fd?.bI;
                            const badgeColor = getFareBadgeColor(fareOption.fareIdentifier);

                            return (
                                <div
                                    key={fareOption.id || index}
                                    className={`border rounded-lg overflow-hidden transition-all cursor-pointer transform hover:scale-[1.02] hover:shadow-lg ${loadingFareId === fareOption.id ? 'opacity-50 pointer-events-none' : 'hover:border-blue-300'
                                        }`}
                                    onClick={() => handleFareSelect(fareOption.id)}
                                >
                                    {/* Fare Card Content */}
                                    <div className="p-4">
                                        {/* Fare Type Badge */}
                                        <div className="flex items-center justify-between mb-3">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${badgeColor}`}>
                                                {fareOption.fareIdentifier || 'STANDARD'}
                                            </span>
                                            {fd?.rT === 1 && (
                                                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full flex items-center gap-1">
                                                    <Check className="w-3 h-3" /> Refundable
                                                </span>
                                            )}
                                        </div>
                                        {/* Loading indicator */}
                                        {loadingFareId === fareOption.id && (
                                            <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center">
                                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                            </div>
                                        )}
                                        {/* Click to select indicator */}
                                        <div className="mt-3 text-center text-xs text-blue-600 font-medium">
                                            {loadingFareId === fareOption.id ? 'Loading fare rules...' : 'Click to select this fare'}
                                        </div>

                                        {/* Price */}
                                        <div className="text-center mb-4">
                                            <p className="text-sm text-gray-500">Total Price</p>
                                            <p className="text-3xl font-bold text-green-600">
                                                {formatCurrency(fareComponent?.TF || 0)}
                                            </p>
                                            {fareComponent?.BF && (
                                                <p className="text-xs text-gray-500">
                                                    +{formatCurrency(fareComponent.TAF || 0)} taxes & fees
                                                </p>
                                            )}
                                        </div>

                                        {/* Key Features */}
                                        <div className="space-y-3 mb-4">
                                            {/* Cabin Class */}
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-gray-500 flex items-center gap-1">
                                                    <Plane className="w-4 h-4" /> Cabin
                                                </span>
                                                <span className="font-medium">{fd?.cc || 'Economy'}</span>
                                            </div>

                                            {/* Baggage */}
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-gray-500 flex items-center gap-1">
                                                    <Luggage className="w-4 h-4" /> Check-in
                                                </span>
                                                <span className="font-medium">{baggageInfo?.iB || 'Not included'}</span>
                                            </div>

                                            {/* Cabin Baggage */}
                                            {baggageInfo?.cB && (
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-gray-500 flex items-center gap-1">
                                                        <Briefcase className="w-4 h-4" /> Cabin
                                                    </span>
                                                    <span className="font-medium">{baggageInfo.cB}</span>
                                                </div>
                                            )}

                                            {/* Meal */}
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-gray-500 flex items-center gap-1">
                                                    <Utensils className="w-4 h-4" /> Meal
                                                </span>
                                                <span className="font-medium">{fd?.mI ? 'Included' : 'Not included'}</span>
                                            </div>

                                            {/* Seats Available */}
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-gray-500 flex items-center gap-1">
                                                    <Users className="w-4 h-4" /> Seats left
                                                </span>
                                                <span className="font-medium">{fd?.sR || 0}</span>
                                            </div>
                                        </div>

                                        {/* Fare Details Summary */}
                                        <div className="border-t pt-3 mt-2">
                                            <div className="flex justify-between text-xs text-gray-500">
                                                <span>Booking Class: {fd?.cB || 'N/A'}</span>
                                                <span>Fare Basis: {fd?.fB || 'N/A'}</span>
                                            </div>
                                        </div>

                                        {/* Click to select indicator */}
                                        <div className="mt-3 text-center text-xs text-blue-600 font-medium">
                                            Click to select this fare
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    {/* Fare Rule Details Modal */}
                    {showFareRule && fareRuleData && (
                        <FareRuleDetails
                            fullFlightDetails={fare}
                            fareRuleData={fareRuleData}
                            onClose={() => {
                                setShowFareRule(false);
                                setFareRuleData(null);
                            }}
                            onConfirm={() => {
                                if (selectedFareId) {
                                    console.log("Confirming with fareId:", selectedFareId); // Add log to verify
                                    onConfirm(selectedFareId);
                                    setShowFareRule(false);
                                    setFareRuleData(null);
                                    setSelectedFareId(null);
                                } else {
                                    console.error("No fare selected!");
                                    alert("Please select a fare first.");
                                }
                            }}
                            selectedFare={fareOptions.find((f: { id: string | null; }) => f.id === selectedFareId)}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

// Helper function
function getStopText(stops: number) {
    if (stops === 0) return 'Non-stop';
    if (stops === 1) return '1 Stop';
    return `${stops} Stops`;
}