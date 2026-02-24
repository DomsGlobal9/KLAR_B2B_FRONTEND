import { X, Clock, Plane, MapPin, Luggage, User, CreditCard, Shield } from 'lucide-react';

interface FlightDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  flightDetails: any; 
}

export default function FlightDetailsModal({ isOpen, onClose, flightDetails }: FlightDetailsModalProps) {
  if (!isOpen || !flightDetails) return null;

  const { data } = flightDetails;
  const { departure, arrival, airlines, segments, totalDuration, totalStops, fareOptions, tripInfo } = data;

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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Flight Details</h2>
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
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{departure.time}</p>
                  <p className="font-medium text-gray-700">{departure.airportCode}</p>
                  <p className="text-xs text-gray-500">{departure.date}</p>
                </div>
                
                <div className="flex-1 px-4">
                  <div className="relative flex items-center justify-center">
                    <div className="w-full border-t-2 border-gray-300 border-dashed"></div>
                    <div className="absolute bg-blue-50 px-2 flex items-center gap-1 text-sm text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span>{Math.floor(totalDuration / 60)}h {totalDuration % 60}m</span>
                    </div>
                  </div>
                  <p className="text-center text-sm text-gray-500 mt-2">
                    {totalStops === 0 ? 'Non-stop' : `${totalStops} Stop${totalStops > 1 ? 's' : ''}`}
                  </p>
                </div>

                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{arrival.time}</p>
                  <p className="font-medium text-gray-700">{arrival.airportCode}</p>
                  <p className="text-xs text-gray-500">{arrival.date}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Airport Details */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600" />
                Departure Airport
              </h3>
              <p className="font-semibold">{departure.airportName}</p>
              <p className="text-sm text-gray-600">{departure.city} ({departure.airportCode})</p>
              {departure.terminal && (
                <p className="text-sm text-gray-600 mt-1">Terminal: {departure.terminal}</p>
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-green-600" />
                Arrival Airport
              </h3>
              <p className="font-semibold">{arrival.airportName}</p>
              <p className="text-sm text-gray-600">{arrival.city} ({arrival.airportCode})</p>
              {arrival.terminal && (
                <p className="text-sm text-gray-600 mt-1">Terminal: {arrival.terminal}</p>
              )}
            </div>
          </div>

          {/* Airline Information */}
          <div className="mb-6">
            <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <Plane className="w-4 h-4 text-blue-600" />
              Airline Information
            </h3>
            <div className="bg-gray-50 rounded-lg p-4">
              {airlines.map((airline: any, index: number) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="font-bold text-blue-600">{airline.code}</span>
                  </div>
                  <div>
                    <p className="font-semibold">{airline.name}</p>
                    <p className="text-sm text-gray-500">Code: {airline.code}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Segments Details */}
          {segments && segments.length > 0 && (
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                Flight Segments
              </h3>
              <div className="space-y-3">
                {segments.map((segment: any, index: number) => (
                  <div key={segment.id || index} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Segment {index + 1}</span>
                      <span className="text-sm text-gray-500">Duration: {Math.floor(segment.duration / 60)}h {segment.duration % 60}m</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div>
                        <p className="font-medium">{segment.departure?.airportCode}</p>
                        <p className="text-gray-500">{segment.departure?.time}</p>
                      </div>
                      <Plane className="w-4 h-4 text-gray-400" />
                      <div className="text-right">
                        <p className="font-medium">{segment.arrival?.airportCode}</p>
                        <p className="text-gray-500">{segment.arrival?.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Fare Options */}
          <div className="mb-6">
            <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-blue-600" />
              Fare Options
            </h3>
            <div className="space-y-3">
              {fareOptions.map((fare: any, index: number) => (
                <div key={fare.id || index} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-blue-600">{getFareDisplayName(fare.fareIdentifier)}</span>
                    <span className="text-lg font-bold">₹{fare.fd?.ADULT?.totalFare?.toFixed(2) || 'N/A'}</span>
                  </div>
                  
                  {fare.fd?.ADULT && (
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Base Fare</p>
                        <p className="font-medium">₹{fare.fd.ADULT.baseFare?.toFixed(2) || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Taxes & Fees</p>
                        <p className="font-medium">₹{fare.fd.ADULT.taxesAndFees?.toFixed(2) || 'N/A'}</p>
                      </div>
                    </div>
                  )}

                  {/* Baggage Info - if available */}
                  {fare.fd?.ADULT?.baggage && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center gap-4 text-sm">
                        <span className="flex items-center gap-1">
                          <Luggage className="w-4 h-4" />
                          Check-in: {fare.fd.ADULT.baggage.checked || 'N/A'}
                        </span>
                        <span className="flex items-center gap-1">
                          <Luggage className="w-4 h-4" />
                          Cabin: {fare.fd.ADULT.baggage.cabin || 'N/A'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Price Summary from tripInfo */}
          {tripInfo?.totalPriceList && tripInfo.totalPriceList.length > 0 && (
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600" />
                Price Summary
              </h3>
              <div className="bg-gray-50 rounded-lg p-4">
                {tripInfo.totalPriceList.map((price: any, index: number) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-gray-200 last:border-0">
                    <span className="text-gray-600 capitalize">{price.passengerType}</span>
                    <span className="font-medium">₹{price.totalFare?.toFixed(2) || 'N/A'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Additional Info */}
          <div className="flex items-center gap-4 text-sm text-gray-600 bg-gray-50 rounded-lg p-4">
            <Shield className="w-5 h-5 text-green-600" />
            <span>All fares include taxes and fees. Baggage allowances may vary by fare type.</span>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex gap-3">
            <button className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
              Continue to Book
            </button>
            <button
              onClick={onClose}
              className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}