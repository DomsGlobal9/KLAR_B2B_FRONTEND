import React, { useState } from 'react';
import { getFlightBookingsByBookingIdFromTripjack, searchReissueInit } from '@/api/flightService.api';
import LocationAutocomplete from '../Common/LocationAutocomplete';

const formatDate = (dateString: string | number | Date) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });
};

const formatDateTime = (dateTimeString: string) => {
    if (!dateTimeString) return 'N/A';
    return new Date(dateTimeString).toLocaleString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const formatDuration = (minutes: number) => {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
};

const formatCurrency = (amount: number) => {
    return `₹ ${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const getStatusColor = (status: any) => {
    const statusString = typeof status === 'string' ? status : '';
    const colors = {
        confirmed: 'bg-green-100 text-green-800',
        pending: 'bg-yellow-100 text-yellow-800',
        completed: 'bg-blue-100 text-blue-800',
        cancelled: 'bg-red-100 text-red-800',
        success: 'bg-green-100 text-green-800',
        initiated: 'bg-yellow-100 text-yellow-800',
        SUCCESS: 'bg-green-100 text-green-800'
    };
    return colors[statusString?.toLowerCase()] || 'bg-gray-100 text-gray-800';
};

const BookingModificationModal = ({ booking, onClose, onModificationSubmit }) => {
    const [selectedSegment, setSelectedSegment] = useState(null);
    const [modificationType, setModificationType] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedSegments, setSelectedSegments] = useState([]);
    const [modificationData, setModificationData] = useState({
        newDate: '',
        departureAirport: '',
        arrivalAirport: '',
        newRouteDate: '',
        passengerName: '',
        baggageType: '',
        mealType: '',
        seatNumber: ''
    });

    if (!booking) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-xl max-w-4xl w-full p-12 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-gray-600">Loading modification details...</p>
                </div>
            </div>
        );
    }

    // Extract data from response
    const order = booking?.data?.order || booking?.order;
    const itemInfos = booking?.data?.itemInfos || booking?.itemInfos;
    const airInfo = itemInfos?.AIR;
    const tripInfos = airInfo?.TripInformation || [];
    const travellerInfos = airInfo?.TravellerInformation || [];
    const totalPriceInfo = airInfo?.totalPriceInfo;
    const gstInfo = booking?.data?.GSTInformation || booking?.GSTInformation;
    const isSotoBooking = booking?.data?.isSotoBooking || booking?.isSotoBooking || false;

    // Replace the handleModificationSubmit function with this updated version:

    const handleModificationSubmit = async () => {
        setLoading(true);
        try {
            // Extract airport code from LocationAutocomplete value (format: "City Name (CODE)")
            const extractCode = (loc: string) => {
                if (!loc) return '';
                const match = loc.match(/\(([A-Z]{3})\)/);
                return match ? match[1] : loc.trim();
            };

            // Prepare routeInfos based on selected segments and modification type
            let routeInfos = [];
            const selectedIndices = selectedSegments?.length > 0 ? selectedSegments : (selectedSegment !== null ? [selectedSegment] : []);

            if (selectedIndices.length === 0) {
                alert('Please select at least one segment to modify');
                setLoading(false);
                return;
            }

            if (modificationType === 'date_change') {
                // For date change, keep existing airports but use new dates
                for (const segIdx of selectedIndices) {
                    const originalTrip = tripInfos[segIdx];
                    const originalSegment = originalTrip?.SegmentInformation?.[0];

                    if (!originalSegment) {
                        console.error(`Segment ${segIdx} not found`);
                        continue;
                    }

                    // Get new date (either bulk or individual)
                    let newDate = modificationData.newDate;
                    if (selectedSegments?.length > 1 && modificationData[`newDate_${segIdx}`]) {
                        newDate = modificationData[`newDate_${segIdx}`];
                    }

                    if (!newDate) {
                        alert(`Please select a new date for segment ${segIdx + 1}`);
                        setLoading(false);
                        return;
                    }

                    const departureCode = originalSegment?.DepartureAirport?.SSRCode ||
                        originalSegment?.DepartureAirport?.cityCode;
                    const arrivalCode = originalSegment?.ArrivalAirport?.SSRCode ||
                        originalSegment?.ArrivalAirport?.cityCode;

                    routeInfos.push({
                        fromCityOrAirport: { code: departureCode },
                        toCityOrAirport: { code: arrivalCode },
                        travelDate: newDate,
                    });
                }
            }
            else if (modificationType === 'route_change') {
                // For route change, use new airports (either bulk or individual)
                for (const segIdx of selectedIndices) {
                    // Get departure airport (bulk or individual)
                    let departureAirport = modificationData.departureAirport;
                    let arrivalAirport = modificationData.arrivalAirport;

                    if (selectedSegments?.length > 1) {
                        departureAirport = modificationData[`departureAirport_${segIdx}`] || departureAirport;
                        arrivalAirport = modificationData[`arrivalAirport_${segIdx}`] || arrivalAirport;
                    }

                    // Validate that new airports are provided for route change
                    if (!departureAirport || !arrivalAirport) {
                        alert(`Please provide both departure and arrival airports for segment ${segIdx + 1}`);
                        setLoading(false);
                        return;
                    }

                    // Get travel date (use newRouteDate if provided, otherwise use original date)
                    let travelDate = modificationData.newRouteDate;
                    if (!travelDate && selectedSegments?.length > 1 && modificationData[`newRouteDate_${segIdx}`]) {
                        travelDate = modificationData[`newRouteDate_${segIdx}`];
                    }

                    const originalTrip = tripInfos[segIdx];
                    const originalSegment = originalTrip?.SegmentInformation?.[0];

                    const departureCode = extractCode(departureAirport);
                    const arrivalCode = extractCode(arrivalAirport);

                    // If extraction failed, try to use as is (might be just the code)
                    const finalDepartureCode = departureCode || departureAirport;
                    const finalArrivalCode = arrivalCode || arrivalAirport;

                    routeInfos.push({
                        fromCityOrAirport: { code: finalDepartureCode },
                        toCityOrAirport: { code: finalArrivalCode },
                        travelDate: travelDate || (originalSegment?.DepartureTime?.split('T')[0]) || '',
                    });
                }
            }

            if (routeInfos.length === 0) {
                alert('No valid route information found for modification');
                setLoading(false);
                return;
            }

            // Get passenger IDs (all passengers)
            const paxIds = travellerInfos.map((_, index) => index);

            // Calculate passenger counts
            const adultCount = travellerInfos.filter(p => p.PaxType === 'ADULT').length;
            const childCount = travellerInfos.filter(p => p.PaxType === 'CHILD').length;
            const infantCount = travellerInfos.filter(p => p.PaxType === 'INFANT').length;

            // Prepare payload for searchReissueInit
            const payload = {
                searchQuery: {
                    pnr: order?.BookingId || '',
                    oldBookingId: order?.BookingId || '',
                    paxIds: paxIds,
                    routeInfos: routeInfos,
                    paxInfo: {
                        ADULT: adultCount,
                        ...(childCount > 0 && { CHILD: childCount }),
                        ...(infantCount > 0 && { INFANT: infantCount })
                    }
                }
            };

            console.log('Calling searchReissueInit with payload:', JSON.stringify(payload, null, 2));

            // Call the API
            const response = await searchReissueInit(payload);

            console.log('Search reissue init response:', response);

            // Show success message
            alert('Modification request submitted successfully! Check the response for reissue options.');

            // Call the callback if provided
            if (onModificationSubmit) {
                onModificationSubmit(response);
            }

            onClose();
        } catch (error: any) {
            console.error('Modification failed - Full error:', error);

            // Try to get more detailed error message
            let errorMessage = 'Modification failed. Please try again.';

            if (error?.response?.data) {
                if (typeof error.response.data === 'object') {
                    if (error.response.data.message) {
                        if (typeof error.response.data.message === 'object') {
                            errorMessage = JSON.stringify(error.response.data.message);
                        } else {
                            errorMessage = error.response.data.message;
                        }
                    } else if (error.response.data.error) {
                        errorMessage = error.response.data.error;
                    } else {
                        errorMessage = JSON.stringify(error.response.data);
                    }
                } else {
                    errorMessage = error.response.data;
                }
            } else if (error?.message) {
                errorMessage = error.message;
            }

            alert(`Modification failed: ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    };

    // Add this function after getStatusColor and before BookingModificationModal
    const getBookingType = (tripInfos) => {
        if (!tripInfos || tripInfos.length === 0) return 'unknown';

        // Check if it's round trip (2 trips)
        if (tripInfos.length === 2) {
            const firstDeparture = tripInfos[0]?.SegmentInformation?.[0]?.DepartureAirport?.cityCode;
            const firstArrival = tripInfos[0]?.SegmentInformation?.[0]?.ArrivalAirport?.cityCode;
            const secondDeparture = tripInfos[1]?.SegmentInformation?.[0]?.DepartureAirport?.cityCode;
            const secondArrival = tripInfos[1]?.SegmentInformation?.[0]?.ArrivalAirport?.cityCode;

            // Check if return flight goes back to origin
            if (firstDeparture === secondArrival && firstArrival === secondDeparture) {
                return 'round_trip';
            }
            return 'multi_city';
        }

        // More than 2 trips is multi-city
        if (tripInfos.length > 2) {
            return 'multi_city';
        }

        return 'one_way';
    };

    const getModificationOptions = () => {
        if (!tripInfos || tripInfos.length === 0) {
            return (
                <div className="bg-blue-50 p-6 rounded-lg mb-6">
                    <p className="text-gray-600">No flight information available for modification.</p>
                </div>
            );
        }
        const bookingType = getBookingType(tripInfos);
        const isMultiSegment = bookingType === 'round_trip' || bookingType === 'multi_city';

        return (
            <div className="bg-blue-50 p-6 rounded-lg mb-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Modification Options</h3>

                {/* Modification Type Selection */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Modification Type
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {[
                            { value: 'date_change', label: '📅 Change Date' },
                            { value: 'route_change', label: '🛣️ Change Route' }
                        ].map(option => (
                            <button
                                key={option.value}
                                onClick={() => {
                                    setModificationType(option.value);
                                    setSelectedSegment(null);
                                    setSelectedSegments([]);
                                }}
                                className={`px-4 py-3 rounded-lg font-medium transition-colors ${modificationType === option.value
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white text-gray-700 hover:bg-gray-100'
                                    }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Segment Selection - Single or Multiple */}
                {(modificationType === 'date_change' || modificationType === 'route_change') && (
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Segments to Modify
                        </label>

                        {/* Selection Mode Toggle for Multi-segment bookings */}
                        {isMultiSegment && (
                            <div className="flex gap-2 mb-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedSegments([]);
                                        setSelectedSegment(null);
                                    }}
                                    className={`px-3 py-1 text-sm rounded-md transition-colors ${!selectedSegments?.length && !selectedSegment
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                >
                                    Single Segment
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        // Select all segments
                                        const allIndices = tripInfos.map((_, idx) => idx);
                                        setSelectedSegments(allIndices);
                                        setSelectedSegment(null);
                                    }}
                                    className={`px-3 py-1 text-sm rounded-md transition-colors ${selectedSegments?.length === tripInfos.length
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                >
                                    All Segments
                                </button>
                                {bookingType === 'round_trip' && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedSegments([0]);
                                                setSelectedSegment(null);
                                            }}
                                            className={`px-3 py-1 text-sm rounded-md transition-colors ${selectedSegments?.length === 1 && selectedSegments[0] === 0
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                                }`}
                                        >
                                            Outbound Only
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedSegments([1]);
                                                setSelectedSegment(null);
                                            }}
                                            className={`px-3 py-1 text-sm rounded-md transition-colors ${selectedSegments?.length === 1 && selectedSegments[0] === 1
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                                }`}
                                        >
                                            Return Only
                                        </button>
                                    </>
                                )}
                            </div>
                        )}

                        {/* Segment List with Checkboxes for Multi-selection */}
                        <div className="space-y-2 max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-3 bg-white">
                            {tripInfos.map((trip: any, idx: number) => {
                                const departure = trip.SegmentInformation?.[0]?.DepartureAirport?.cityCode;
                                const arrival = trip.SegmentInformation?.[0]?.ArrivalAirport?.cityCode;
                                const date = formatDate(trip.SegmentInformation?.[0]?.DepartureTime);
                                const airline = trip.SegmentInformation?.[0]?.FlightDetails?.AirlineInfo?.AirlineName;

                                let segmentLabel = `${departure} → ${arrival}`;
                                let segmentDetail = `${airline} • ${date}`;

                                if (bookingType === 'round_trip') {
                                    segmentLabel = idx === 0 ? `🛫 Outbound: ${segmentLabel}` : `🛬 Return: ${segmentLabel}`;
                                } else if (bookingType === 'multi_city') {
                                    segmentLabel = `📍 Leg ${idx + 1}: ${segmentLabel}`;
                                } else {
                                    segmentLabel = `✈️ Flight: ${segmentLabel}`;
                                }

                                const isSelected = selectedSegments?.includes(idx) || selectedSegment === idx;

                                return (
                                    <label
                                        key={idx}
                                        className={`flex items-start p-3 rounded-lg cursor-pointer transition-colors ${isSelected
                                            ? 'bg-blue-50 border-2 border-blue-500'
                                            : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                                            }`}
                                    >
                                        <input
                                            type={isMultiSegment ? "checkbox" : "radio"}
                                            name="segment"
                                            checked={isSelected}
                                            onChange={() => {
                                                if (isMultiSegment) {
                                                    if (selectedSegments?.includes(idx)) {
                                                        setSelectedSegments(selectedSegments.filter(i => i !== idx));
                                                    } else {
                                                        setSelectedSegments([...(selectedSegments || []), idx]);
                                                    }
                                                    setSelectedSegment(null);
                                                } else {
                                                    setSelectedSegment(idx);
                                                    setSelectedSegments([]);
                                                }
                                            }}
                                            className="mt-1 mr-3"
                                        />
                                        <div className="flex-1">
                                            <div className="font-semibold text-gray-900">{segmentLabel}</div>
                                            <div className="text-sm text-gray-600">{segmentDetail}</div>
                                            <div className="text-xs text-gray-500 mt-1">
                                                Duration: {formatDuration(trip.SegmentInformation?.[0]?.Duration)}
                                            </div>
                                        </div>
                                    </label>
                                );
                            })}
                        </div>

                        {/* Selection Summary */}
                        {selectedSegments?.length > 0 && (
                            <div className="mt-2 text-sm text-blue-600">
                                ✅ {selectedSegments.length} segment(s) selected for modification
                            </div>
                        )}
                    </div>
                )}

                {/* Date Change Form - Supports Multiple Segments */}
                {modificationType === 'date_change' && (selectedSegment !== null || selectedSegments?.length > 0) && (
                    <div className="space-y-4">
                        {selectedSegments?.length > 1 ? (
                            // Bulk date change for multiple segments
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Apply Same New Date to All Selected Segments
                                </label>
                                <input
                                    type="date"
                                    value={modificationData.newDate}
                                    onChange={(e) => setModificationData({ ...modificationData, newDate: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    min={new Date().toISOString().split('T')[0]}
                                />

                                {/* Option for different dates per segment */}
                                <div className="mt-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Or Set Different Dates for Each Segment
                                    </label>
                                    <div className="space-y-3">
                                        {selectedSegments.map(segIdx => {
                                            const trip = tripInfos[segIdx];
                                            const currentDate = trip.SegmentInformation?.[0]?.DepartureTime;
                                            return (
                                                <div key={segIdx} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                                                    <span className="text-sm font-medium w-32">
                                                        Segment {segIdx + 1}:
                                                    </span>
                                                    <input
                                                        type="date"
                                                        value={modificationData[`newDate_${segIdx}`] || ''}
                                                        onChange={(e) => setModificationData({
                                                            ...modificationData,
                                                            [`newDate_${segIdx}`]: e.target.value
                                                        })}
                                                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                        min={new Date(currentDate).toISOString().split('T')[0]}
                                                    />
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            // Single segment date change
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Select New Date
                                </label>
                                <input
                                    type="date"
                                    value={modificationData.newDate}
                                    onChange={(e) => setModificationData({ ...modificationData, newDate: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    min={new Date().toISOString().split('T')[0]}
                                />
                            </div>
                        )}

                        {/* Warning for date sequence in multi-city */}
                        {bookingType === 'multi_city' && selectedSegments?.length > 0 && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                <p className="text-sm text-yellow-800">
                                    ⚠️ Ensure dates maintain chronological order: Leg 1 → Leg 2 → Leg 3
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Route Change Form - Supports Multiple Segments */}
                {modificationType === 'route_change' && (selectedSegment !== null || selectedSegments?.length > 0) && (
                    <div className="space-y-4">
                        {selectedSegments?.length > 1 ? (
                            // Bulk route change for multiple segments (same route for all)
                            <div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            New Departure Airport (Apply to all)
                                        </label>
                                        <LocationAutocomplete
                                            value={modificationData.departureAirport || ''}
                                            onChange={(value) => setModificationData({ ...modificationData, departureAirport: value })}
                                            placeholder="Where from?"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            New Arrival Airport (Apply to all)
                                        </label>
                                        <LocationAutocomplete
                                            value={modificationData.arrivalAirport || ''}
                                            onChange={(value) => setModificationData({ ...modificationData, arrivalAirport: value })}
                                            placeholder="Where to?"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>

                                {/* Option for different routes per segment */}
                                <div className="mt-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Or Set Different Routes for Each Segment
                                    </label>
                                    <div className="space-y-4">
                                        {selectedSegments.map(segIdx => {
                                            const trip = tripInfos[segIdx];
                                            const currentDeparture = trip.SegmentInformation?.[0]?.DepartureAirport?.cityCode;
                                            const currentArrival = trip.SegmentInformation?.[0]?.ArrivalAirport?.cityCode;
                                            return (
                                                <div key={segIdx} className="p-3 bg-gray-50 rounded-lg">
                                                    <div className="font-medium text-sm mb-2 text-gray-700">
                                                        Segment {segIdx + 1}: Current Route {currentDeparture} → {currentArrival}
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                        <LocationAutocomplete
                                                            value={modificationData[`departureAirport_${segIdx}`] || ''}
                                                            onChange={(value) => setModificationData({
                                                                ...modificationData,
                                                                [`departureAirport_${segIdx}`]: value
                                                            })}
                                                            placeholder="New Departure Airport"
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                        />
                                                        <LocationAutocomplete
                                                            value={modificationData[`arrivalAirport_${segIdx}`] || ''}
                                                            onChange={(value) => setModificationData({
                                                                ...modificationData,
                                                                [`arrivalAirport_${segIdx}`]: value
                                                            })}
                                                            placeholder="New Arrival Airport"
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        New Travel Date (Optional - Apply to all)
                                    </label>
                                    <input
                                        type="date"
                                        value={modificationData.newRouteDate || ''}
                                        onChange={(e) => setModificationData({ ...modificationData, newRouteDate: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                </div>
                            </div>
                        ) : (
                            // Single segment route change
                            <div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            New Departure Airport
                                        </label>
                                        <LocationAutocomplete
                                            value={modificationData.departureAirport || ''}
                                            onChange={(value) => setModificationData({ ...modificationData, departureAirport: value })}
                                            placeholder="Where from?"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            New Arrival Airport
                                        </label>
                                        <LocationAutocomplete
                                            value={modificationData.arrivalAirport || ''}
                                            onChange={(value) => setModificationData({ ...modificationData, arrivalAirport: value })}
                                            placeholder="Where to?"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        New Travel Date (Optional)
                                    </label>
                                    <input
                                        type="date"
                                        value={modificationData.newRouteDate || ''}
                                        onChange={(e) => setModificationData({ ...modificationData, newRouteDate: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
                    <h2 className="text-xl font-bold text-gray-900">Modify Booking - {order?.BookingId}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-6">
                    {/* Current Booking Summary */}
                    <div className="mb-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Current Booking Details</h3>

                        {/* Flight Summary Card */}
                        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-lg mb-4">
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-sm opacity-90">Flight {tripInfos[0]?.SegmentInformation?.[0]?.FlightDetails?.AirlineInfo?.AirlineName}</p>
                                    <p className="text-2xl font-bold">
                                        {tripInfos[0]?.SegmentInformation?.[0]?.DepartureAirport?.cityCode} → {tripInfos[0]?.SegmentInformation?.[0]?.ArrivalAirport?.cityCode}
                                    </p>
                                    <p className="text-sm opacity-90">
                                        {formatDateTime(tripInfos[0]?.SegmentInformation?.[0]?.DepartureTime)}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm opacity-90">Total Amount</p>
                                    <p className="text-2xl font-bold">{formatCurrency(order?.Amount)}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Modification Options */}
                    {getModificationOptions()}

                    {/* Complete Booking Details */}
                    <div className="mb-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Complete Booking Information</h3>

                        {/* Flight Segments */}
                        {tripInfos.map((trip: any, tripIndex: number) => (
                            <div key={tripIndex} className="mb-6">
                                <h4 className="font-semibold text-gray-900 mb-3">Flight {tripIndex + 1}</h4>
                                {trip.SegmentInformation?.map((segment: any, segIndex: number) => {
                                    const flightDetails = segment.FlightDetails;
                                    const airlineInfo = flightDetails?.AirlineInfo;
                                    const departureAirport = segment.DepartureAirport;
                                    const arrivalAirport = segment.ArrivalAirport;

                                    return (
                                        <div key={segIndex} className="bg-gray-50 p-4 rounded-lg mb-3">
                                            <div className="flex items-center justify-between mb-3">
                                                <div>
                                                    <span className="font-bold text-lg">{airlineInfo?.SSRCode} {flightDetails?.FirstName}</span>
                                                    <span className="text-sm text-gray-600 ml-2">({airlineInfo?.AirlineName})</span>
                                                </div>
                                                <span className="text-sm bg-white px-2 py-1 rounded">
                                                    {flightDetails?.EquipmentType}
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div>
                                                    <p className="text-xs text-gray-500">Departure</p>
                                                    <p className="font-semibold">{formatDateTime(segment.DepartureTime)}</p>
                                                    <p className="text-sm">{departureAirport?.city} ({departureAirport?.SSRCode})</p>
                                                    <p className="text-xs text-gray-600">Terminal: {departureAirport?.terminal || 'N/A'}</p>
                                                </div>
                                                <div className="text-center">
                                                    <p className="text-xs text-gray-500">Duration</p>
                                                    <p className="font-semibold text-blue-600">{formatDuration(segment.Duration)}</p>
                                                    <p className="text-xs text-gray-500">Stops: {segment.NumberOfStops || 0}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Arrival</p>
                                                    <p className="font-semibold">{formatDateTime(segment.ArrivalTime)}</p>
                                                    <p className="text-sm">{arrivalAirport?.city} ({arrivalAirport?.SSRCode})</p>
                                                    <p className="text-xs text-gray-600">Terminal: {arrivalAirport?.terminal || 'N/A'}</p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ))}

                        {/* Passenger Details */}
                        {travellerInfos.length > 0 && (
                            <div className="mb-6">
                                <h4 className="font-semibold text-gray-900 mb-3">Passenger Details</h4>
                                <div className="space-y-3">
                                    {travellerInfos.map((passenger: any, index: number) => (
                                        <div key={index} className="bg-gray-50 p-3 rounded-lg">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="font-semibold">{passenger.Title} {passenger.FirstName} {passenger.LastName}</p>
                                                    <p className="text-sm text-gray-600">Type: {passenger.PaxType}</p>
                                                    <p className="text-sm text-gray-600">DOB: {formatDate(passenger.DateOfBirth)}</p>
                                                </div>
                                                <div className="text-right">
                                                    {passenger.pnrDetails && (
                                                        <p className="text-sm text-gray-600">PNR: {Object.values(passenger.pnrDetails).join(', ')}</p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Current Add-ons */}
                                            <div className="mt-3 pt-3 border-t border-gray-200">
                                                <p className="text-sm font-semibold text-gray-700 mb-2">Current Add-ons:</p>
                                                <div className="grid grid-cols-2 gap-2 text-sm">
                                                    {passenger.SSR_Baggage_Information && (
                                                        <div className="bg-white p-2 rounded">
                                                            <span className="text-gray-600">Baggage:</span>
                                                            <span className="text-gray-900 ml-2">
                                                                {Object.values(passenger.SSR_Baggage_Information).map((b: any) => b.Description).join(', ')}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {passenger.SSR_Meal_Information && (
                                                        <div className="bg-white p-2 rounded">
                                                            <span className="text-gray-600">Meal:</span>
                                                            <span className="text-gray-900 ml-2">
                                                                {Object.values(passenger.SSR_Meal_Information).map((m: any) => m.Description).join(', ')}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {passenger.SSR_Seat_Information && (
                                                        <div className="bg-white p-2 rounded">
                                                            <span className="text-gray-600">Seat:</span>
                                                            <span className="text-gray-900 ml-2">
                                                                {Object.values(passenger.SSR_Seat_Information).map((s: any) => s.seatNo).join(', ')}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Price Breakdown */}
                        <div className="mb-6">
                            <h4 className="font-semibold text-gray-900 mb-3">Price Summary</h4>
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Base Fare</span>
                                        <span className="font-semibold">{formatCurrency(totalPriceInfo?.totalFareDetail?.FareComponents?.BaseFare || 0)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Taxes & Fees</span>
                                        <span className="font-semibold">{formatCurrency(totalPriceInfo?.totalFareDetail?.FareComponents?.TotalAdditionalFare || 0)}</span>
                                    </div>
                                    {order?.markup > 0 && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Markup</span>
                                            <span className="font-semibold text-orange-600">{formatCurrency(order.markup)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between pt-2 border-t border-gray-200">
                                        <span className="text-lg font-semibold">Total Amount</span>
                                        <span className="text-lg font-bold text-green-600">{formatCurrency(order?.Amount || 0)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Contact Information */}
                        <div className="mb-6">
                            <h4 className="font-semibold text-gray-900 mb-3">Contact Information</h4>
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <p className="text-sm">Email: <span className="font-semibold">{order?.DeliveryInformation?.Emails?.[0]}</span></p>
                                <p className="text-sm mt-1">Phone: <span className="font-semibold">{order?.DeliveryInformation?.Contacts?.[0]}</span></p>
                                {order?.EmergencyContactInformation?.EmergencyContactName && (
                                    <p className="text-sm mt-1">Emergency Contact: <span className="font-semibold">{order.EmergencyContactInformation.EmergencyContactName}</span></p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 border-t border-gray-200 pt-6">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleModificationSubmit}
                            disabled={loading || !modificationType || (
                                modificationType === 'date_change' &&
                                (selectedSegment === null && selectedSegments?.length === 0)
                            ) || (
                                    modificationType === 'route_change' &&
                                    (selectedSegment === null && selectedSegments?.length === 0)
                                )}
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    Processing...
                                </span>
                            ) : (
                                'Submit Modification Request'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookingModificationModal;