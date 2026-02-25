import React, { useState } from 'react';
import { X, Clock, Plane, MapPin, Luggage, User, CreditCard, Shield, ChevronDown, ChevronUp } from 'lucide-react';

interface FlightDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  flightDetails: any; // The API response data
  flightType?: 'departure' | 'return'; // To indicate which flight we're viewing
}

export default function FlightDetailsModal({
  isOpen,
  onClose,
  flightDetails,
  flightType = 'departure'
}: FlightDetailsModalProps) {
  const [expandedSegments, setExpandedSegments] = useState<number[]>([]);

  if (!isOpen || !flightDetails) return null;

  console.log("Flight Details we are getting", flightDetails);

  // Extract data from the response structure
  const { data } = flightDetails;

  // Check if data exists
  if (!data) return null;

  const {
    departure,
    arrival,
    airlines,
    segments,
    totalDuration,
    totalStops,
    fareOptions,
    tripInfo,
    flightNumbers
  } = data;

  /**
   * Toggle segment expansion
   */
  const toggleSegment = (index: number) => {
    setExpandedSegments(prev =>
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  /**
   * Get fare option display name
   */
  const getFareDisplayName = (fareIdentifier: string) => {
    const fareMap: Record<string, string> = {
      'UPFRONT': 'Upfront Fare',
      'PUBLISHED': 'Published Fare',
      'SME': 'SME Fare',
      'FLEXI_PLUS': 'Flexi Plus'
    };
    return fareMap[fareIdentifier] || fareIdentifier;
  };

  /**
   * Format time from ISO string or return as is
   */
  const formatTime = (timeString: string) => {
    if (!timeString) return 'N/A';

    // Handle both "11:30 pm" format and ISO format
    if (timeString.includes('T')) {
      const date = new Date(timeString);
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    }

    // Handle "11:30 pm" format
    if (timeString.match(/\d{1,2}:\d{2}\s*(am|pm)/i)) {
      return timeString;
    }

    return timeString;
  };

  /**
   * Format date from various formats
   */
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';

    // Handle ISO format
    if (dateString.includes('T')) {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    }

    // Handle "27/2/2026" format
    if (dateString.includes('/')) {
      const [day, month, year] = dateString.split('/');
      return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
    }

    return dateString;
  };

  /**
   * Extract fare details from the complex fare structure
   */
  const extractFareDetails = (fare: any) => {
    if (!fare) return { baseFare: 0, taxesAndFees: 0, totalFare: 0, baggage: null, cabinClass: 'ECONOMY', fareBasis: 'N/A' };

    // Try to get from fd.ADULT.fC structure
    if (fare.fd?.ADULT?.fC) {
      const fC = fare.fd.ADULT.fC;
      return {
        baseFare: fC.BF || 0,
        taxesAndFees: fC.TAF || 0,
        totalFare: fC.TF || (fC.BF + fC.TAF) || 0,
        baggage: fare.fd.ADULT.bI || null,
        cabinClass: fare.fd.ADULT.cc || 'ECONOMY',
        fareBasis: fare.fd.ADULT.fB || 'N/A',
        isRefundable: fare.fd.ADULT.rT === 1,
        bookingClass: fare.fd.ADULT.cB || 'N/A'
      };
    }

    // Try alternative structures
    if (fare.fd?.ADULT) {
      return {
        baseFare: fare.fd.ADULT.baseFare || 0,
        taxesAndFees: fare.fd.ADULT.taxesAndFees || 0,
        totalFare: fare.fd.ADULT.totalFare || 0,
        baggage: fare.fd.ADULT.baggage || fare.fd.ADULT.bI || null,
        cabinClass: fare.fd.ADULT.cabinClass || fare.fd.ADULT.cc || 'ECONOMY',
        fareBasis: fare.fd.ADULT.fareBasis || fare.fd.ADULT.fB || 'N/A',
        isRefundable: fare.fd.ADULT.isRefundable || fare.fd.ADULT.rT === 1,
        bookingClass: fare.fd.ADULT.bookingClass || fare.fd.ADULT.cB || 'N/A'
      };
    }

    return { baseFare: 0, taxesAndFees: 0, totalFare: 0, baggage: null, cabinClass: 'ECONOMY', fareBasis: 'N/A', isRefundable: false, bookingClass: 'N/A' };
  };

  /**
   * Format duration from minutes to hours and minutes
   */
  const formatDuration = (minutes: number) => {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {flightType === 'departure' ? 'Departure' : 'Return'} Flight Details
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Route Summary */}
          {departure && arrival && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-gray-900">{formatTime(departure.time)}</p>
                    <p className="text-xl font-semibold text-gray-800">{departure.airportCode}</p>
                    <p className="text-sm text-gray-600">{departure.city || ''}</p>
                    <p className="text-xs text-gray-500 mt-1">{formatDate(departure.date)}</p>
                    {departure.terminal && (
                      <p className="text-xs font-medium text-blue-600 mt-1">Terminal {departure.terminal}</p>
                    )}
                  </div>

                  <div className="flex-1 px-4">
                    <div className="relative flex items-center justify-center">
                      <div className="w-full border-t-2 border-gray-300 border-dashed"></div>
                      <div className="absolute bg-blue-50 px-3 py-1 rounded-full flex items-center gap-2 text-sm font-medium text-gray-700">
                        <Clock className="w-4 h-4" />
                        <span>{formatDuration(totalDuration)}</span>
                      </div>
                    </div>
                    <p className="text-center text-sm font-medium text-gray-600 mt-3">
                      {totalStops === 0 ? '✈️ Non-stop' : `✈️ ${totalStops} Stop${totalStops > 1 ? 's' : ''}`}
                    </p>
                    {flightNumbers && flightNumbers.length > 0 && (
                      <p className="text-center text-xs text-gray-500 mt-1">
                        Flight: {flightNumbers.join(', ')}
                      </p>
                    )}
                  </div>

                  <div className="text-center">
                    <p className="text-3xl font-bold text-gray-900">{formatTime(arrival.time)}</p>
                    <p className="text-xl font-semibold text-gray-800">{arrival.airportCode}</p>
                    <p className="text-sm text-gray-600">{arrival.city || ''}</p>
                    <p className="text-xs text-gray-500 mt-1">{formatDate(arrival.date)}</p>
                    {arrival.terminal && (
                      <p className="text-xs font-medium text-green-600 mt-1">Terminal {arrival.terminal}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Airline Information */}
          {airlines && airlines.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Plane className="w-5 h-5 text-blue-600" />
                Airline Information
              </h3>
              <div className="bg-gray-50 rounded-lg p-4">
                {airlines.map((airline: any, index: number) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="font-bold text-blue-600 text-lg">{airline.code}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{airline.name}</p>
                      <p className="text-sm text-gray-500">Airline Code: {airline.code}</p>
                      {airline.isLcc && (
                        <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full mt-1 inline-block">
                          Low Cost Carrier
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Segments Details */}
          {segments && segments.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-600" />
                Flight Segments {segments.length > 1 && `(${segments.length} segments)`}
              </h3>
              <div className="space-y-3">
                {segments.map((segment: any, index: number) => {
                  const isExpanded = expandedSegments.includes(index);
                  const departureCode = segment.da?.code || segment.departure?.airportCode;
                  const arrivalCode = segment.aa?.code || segment.arrival?.airportCode;
                  const departureTime = segment.dt || segment.departure?.time;
                  const arrivalTime = segment.at || segment.arrival?.time;

                  return (
                    <div key={segment.id || index} className="border border-gray-200 rounded-lg overflow-hidden">
                      <div
                        className={`bg-gray-50 px-4 py-3 flex items-center justify-between cursor-pointer hover:bg-gray-100 transition-colors ${segments.length > 1 ? '' : 'cursor-default'}`}
                        onClick={() => segments.length > 1 && toggleSegment(index)}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium text-gray-700 bg-white px-3 py-1 rounded-full">
                            Segment {index + 1}
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {departureCode} → {arrivalCode}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatDuration(segment.duration || 0)}
                          </span>
                        </div>
                        {segments.length > 1 && (
                          <button className="text-gray-500">
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        )}
                      </div>

                      {(isExpanded || segments.length === 1) && (
                        <div className="p-4">
                          <div className="grid grid-cols-3 gap-4">
                            <div>
                              <p className="text-xs text-gray-500 mb-1">Departure</p>
                              <p className="font-semibold text-gray-900">{departureCode}</p>
                              <p className="text-sm text-gray-600">{segment.da?.city || segment.departure?.city || ''}</p>
                              <p className="text-xs text-gray-500 mt-1">{formatTime(departureTime)}</p>
                              <p className="text-xs text-gray-500">{formatDate(departureTime)}</p>
                              {segment.da?.terminal && (
                                <p className="text-xs font-medium text-blue-600 mt-1">Terminal {segment.da.terminal}</p>
                              )}
                            </div>

                            <div className="text-center">
                              <p className="text-xs text-gray-500 mb-1">Duration</p>
                              <p className="font-semibold text-gray-900">{formatDuration(segment.duration || 0)}</p>
                              <p className="text-xs text-gray-500 mt-2">
                                {segment.stops === 0 ? 'Direct' : `${segment.stops} stop${segment.stops > 1 ? 's' : ''}`}
                              </p>
                            </div>

                            <div className="text-right">
                              <p className="text-xs text-gray-500 mb-1">Arrival</p>
                              <p className="font-semibold text-gray-900">{arrivalCode}</p>
                              <p className="text-sm text-gray-600">{segment.aa?.city || segment.arrival?.city || ''}</p>
                              <p className="text-xs text-gray-500 mt-1">{formatTime(arrivalTime)}</p>
                              <p className="text-xs text-gray-500">{formatDate(arrivalTime)}</p>
                              {segment.aa?.terminal && (
                                <p className="text-xs font-medium text-green-600 mt-1">Terminal {segment.aa.terminal}</p>
                              )}
                            </div>
                          </div>

                          {/* Flight details for this segment */}
                          {segment.fD && (
                            <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500 grid grid-cols-2 gap-2">
                              <div>
                                <span className="font-medium">Aircraft:</span> {segment.fD.eT || 'N/A'}
                              </div>
                              <div>
                                <span className="font-medium">Flight Number:</span> {segment.fN || segment.fD.fN || 'N/A'}
                              </div>
                              {segment.fD.aI && (
                                <>
                                  <div>
                                    <span className="font-medium">Operated by:</span> {segment.fD.aI.name}
                                  </div>
                                  <div>
                                    <span className="font-medium">Airline Code:</span> {segment.fD.aI.code}
                                  </div>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Fare Options */}
          {fareOptions && fareOptions.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-600" />
                Available Fare Options
              </h3>
              <div className="space-y-3">
                {fareOptions.map((fare: any, index: number) => {
                  const fareDetails = extractFareDetails(fare);

                  return (
                    <div key={fare.id || index} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-sm transition-all">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-blue-600 text-lg">{getFareDisplayName(fare.fareIdentifier)}</span>
                            <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full text-gray-600">
                              {fareDetails.cabinClass}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500">Fare Basis: {fareDetails.fareBasis}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-500">Total Fare</p>
                          <p className="text-2xl font-bold text-blue-600">
                            ₹{fareDetails.totalFare?.toFixed(2) || 'N/A'}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div className="bg-gray-50 p-3 rounded-lg">
                          <p className="text-xs text-gray-500 mb-1">Base Fare</p>
                          <p className="text-lg font-semibold text-gray-900">₹{fareDetails.baseFare?.toFixed(2) || 'N/A'}</p>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg">
                          <p className="text-xs text-gray-500 mb-1">Taxes & Fees</p>
                          <p className="text-lg font-semibold text-gray-900">₹{fareDetails.taxesAndFees?.toFixed(2) || 'N/A'}</p>
                        </div>
                      </div>

                      {/* Baggage Info */}
                      {fareDetails.baggage && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <p className="text-xs font-medium text-gray-700 mb-2">Baggage Allowance</p>
                          <div className="flex flex-wrap gap-4">
                            {fareDetails.baggage.iB && (
                              <div className="flex items-center gap-2">
                                <Luggage className="w-4 h-4 text-gray-500" />
                                <div>
                                  <p className="text-xs text-gray-500">Check-in</p>
                                  <p className="text-sm font-medium">{fareDetails.baggage.iB}</p>
                                </div>
                              </div>
                            )}
                            {fareDetails.baggage.cB && (
                              <div className="flex items-center gap-2">
                                <Luggage className="w-4 h-4 text-gray-500" />
                                <div>
                                  <p className="text-xs text-gray-500">Cabin</p>
                                  <p className="text-sm font-medium">{fareDetails.baggage.cB}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Refundability Status */}
                      <div className="mt-3 flex items-center gap-2">
                        {fareDetails.isRefundable ? (
                          <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">
                            Refundable
                          </span>
                        ) : (
                          <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                            Non-refundable
                          </span>
                        )}
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                          Booking Class: {fareDetails.bookingClass}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Price Summary from tripInfo */}
          {tripInfo?.totalPriceList && tripInfo.totalPriceList.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Price Summary
              </h3>
              <div className="bg-gray-50 rounded-lg p-4">
                {tripInfo.totalPriceList.map((price: any, index: number) => {
                  const fareDetails = extractFareDetails(price);

                  return (
                    <div key={index} className="mb-3 pb-3 border-b border-gray-200 last:border-0 last:mb-0 last:pb-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-gray-800">{getFareDisplayName(price.fareIdentifier)}</span>
                        <span className="font-bold text-lg">₹{fareDetails.totalFare?.toFixed(2) || 'N/A'}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Base Fare: ₹{fareDetails.baseFare?.toFixed(2)}</span>
                        <span>Taxes & Fees: ₹{fareDetails.taxesAndFees?.toFixed(2)}</span>
                      </div>
                      {fareDetails.cabinClass && (
                        <div className="text-xs text-gray-500 mt-1">
                          Cabin Class: {fareDetails.cabinClass}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Additional Info */}
          <div className="flex items-start gap-3 text-sm text-gray-600 bg-blue-50 rounded-lg p-4">
            <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900 mb-1">Important Information</p>
              <p>All fares include taxes and fees. Baggage allowances may vary by fare type. Please check the fare rules before booking.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}