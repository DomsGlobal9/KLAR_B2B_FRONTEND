import React, { useState } from 'react';
import {
  X, Plane, Clock, MapPin, Calendar,
  Luggage, Wifi, Coffee, Briefcase,
  CreditCard, Info, ChevronRight
} from 'lucide-react';
import { Flight } from '../../types/types.returnFlight';

interface FlightDetailsModalProps {
  flight: Flight;
  onClose: () => void;
}

interface Segment {
  id: string;
  fD: {
    aI: { code: string; name: string; isLcc: boolean };
    fN: string;
    eT: string;
  };
  stops: number;
  duration: number;
  da: {
    code: string;
    name: string;
    city: string;
    terminal: string;
  };
  aa: {
    code: string;
    name: string;
    city: string;
    terminal: string;
  };
  dt: string;
  at: string;
}

interface FareOption {
  id: string;
  fareIdentifier: string;
  fd: {
    ADULT: {
      fC: {
        NF: number;
        TAF: number;
        BF: number;
        TF: number;
      };
      afC: {
        TAF: {
          OT: number;
          MF: number;
          MFT: number;
        };
      };
      bI: {
        iB: string;
        cB: string;
      };
      rT: number;
      cc: string;
      cB: string;
      fB: string;
    };
  };
}

export default function FlightDetailsModal({ flight, onClose }: FlightDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'fare-details' | 'baggage'>('overview');

  // Parse the flight data from the API response
  const flightData = (flight as any).data || flight;
  const segments = flightData?.segments || [];
  const fareOptions = flightData?.fareOptions || [];
  const tripInfo = flightData?.tripInfo || {};

  // Format time function
  const formatTime = (timeString: string) => {
    try {
      const date = new Date(timeString);
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch {
      return timeString;
    }
  };

  // Format date function
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  // Format duration
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center">
              <Plane className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Flight Details</h2>
              <p className="text-sm text-gray-500">
                {flight.airline} • {flight.flightNumber}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b px-6">
          {[
            { id: 'overview', label: 'Overview', icon: Info },
            { id: 'fare-details', label: 'Fare Details', icon: CreditCard },
            { id: 'baggage', label: 'Baggage', icon: Luggage },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6" style={{ maxHeight: 'calc(90vh - 180px)' }}>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Flight Route Overview */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl">
                <div className="flex items-center justify-between">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">
                      {formatTime(flight.departure.time)}
                    </p>
                    <p className="text-lg font-medium text-gray-900">{flight.departure.airport}</p>
                    <p className="text-sm text-gray-500">{flight.departure.city || ''}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(flight.departure.date)}</p>
                  </div>

                  <div className="flex-1 mx-8">
                    <div className="relative">
                      <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-blue-200 -translate-y-1/2"></div>
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-blue-600 rounded-full"></div>
                    </div>
                    <p className="text-center text-sm text-gray-500 mt-2">
                      {formatDuration(flight.duration)} • {flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`}
                    </p>
                  </div>

                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">
                      {formatTime(flight.arrival.time)}
                    </p>
                    <p className="text-lg font-medium text-gray-900">{flight.arrival.airport}</p>
                    <p className="text-sm text-gray-500">{flight.arrival.city || ''}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(flight.arrival.date)}</p>
                  </div>
                </div>
              </div>

              {/* Segments (for connecting flights) */}
              {segments.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <Plane className="w-4 h-4" />
                    Flight Segments
                  </h3>
                  {segments.map((segment: Segment, idx: number) => (
                    <div key={segment.id} className="border rounded-lg p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-xs font-medium bg-blue-100 text-blue-600 px-2 py-1 rounded">
                          Segment {idx + 1}
                        </span>
                        <span className="text-sm text-gray-600">
                          {segment.fD.aI.name} • {segment.fD.fN}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Departure</p>
                          <p className="font-medium">{formatTime(segment.dt)}</p>
                          <p className="text-sm">{segment.da.code}</p>
                          <p className="text-xs text-gray-500">Terminal {segment.da.terminal}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-500">Duration</p>
                          <p className="font-medium">{formatDuration(segment.duration)}</p>
                          <p className="text-xs text-gray-500">{segment.stops === 0 ? 'Direct' : `${segment.stops} stop`}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Arrival</p>
                          <p className="font-medium">{formatTime(segment.at)}</p>
                          <p className="text-sm">{segment.aa.code}</p>
                          <p className="text-xs text-gray-500">Terminal {segment.aa.terminal}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Fare Details Tab */}
          {activeTab === 'fare-details' && (
            <div className="space-y-6">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                Available Fare Options
              </h3>

              {fareOptions.length > 0 ? (
                <div className="space-y-4">
                  {fareOptions.map((fare: FareOption) => {
                    // Add null check for fd and ADULT
                    if (!fare?.fd?.ADULT) {
                      console.warn('Invalid fare option structure:', fare);
                      return null;
                    }

                    const adultFare = fare.fd.ADULT;

                    return (
                      <div key={fare.id} className="border rounded-lg p-5 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-semibold text-lg">{fare.fareIdentifier || 'N/A'}</span>
                              <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                                {adultFare.cc || 'ECONOMY'}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600">Fare Basis: {adultFare.fB || 'N/A'}</p>
                            <p className="text-sm text-gray-600">Booking Class: {adultFare.cB || 'N/A'}</p>

                            <div className="mt-3 grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-xs text-gray-500">Base Fare</p>
                                <p className="font-medium">₹ {adultFare.fC?.BF?.toLocaleString() || '0'}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">Taxes & Fees</p>
                                <p className="font-medium">₹ {adultFare.fC?.TAF?.toLocaleString() || '0'}</p>
                              </div>
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="text-xs text-gray-500">Total Fare</p>
                            <p className="text-2xl font-bold text-blue-600">
                              ₹ {adultFare.fC?.TF?.toLocaleString() || '0'}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">per adult</p>

                            {adultFare.rT === 1 ? (
                              <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full mt-2 inline-block">
                                Refundable
                              </span>
                            ) : (
                              <span className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full mt-2 inline-block">
                                Non-refundable
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-gray-500">No fare options available</p>
              )}
            </div>
          )}

          {/* Baggage Tab */}
          {activeTab === 'baggage' && (
            <div className="space-y-6">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Luggage className="w-4 h-4" />
                Baggage Information
              </h3>

              {fareOptions.length > 0 && (
                <div className="space-y-4">
                  {fareOptions.map((fare: FareOption) => {
                    // Add null check for fd and ADULT
                    if (!fare?.fd?.ADULT) {
                      console.warn('Invalid fare option structure:', fare);
                      return null;
                    }

                    const adultFare = fare.fd.ADULT;

                    return (
                      <div key={fare.id} className="border rounded-lg p-5">
                        <div className="flex items-center gap-3 mb-4">
                          <span className="font-medium">{fare.fareIdentifier || 'N/A'}</span>
                          <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {adultFare.cc || 'ECONOMY'}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Briefcase className="w-4 h-4 text-gray-600" />
                              <span className="font-medium">Check-in Baggage</span>
                            </div>
                            <p className="text-lg font-semibold">{adultFare.bI?.iB || 'Not specified'}</p>
                            <p className="text-xs text-gray-500 mt-1">Per adult</p>
                          </div>

                          <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Briefcase className="w-4 h-4 text-gray-600" />
                              <span className="font-medium">Cabin Baggage</span>
                            </div>
                            <p className="text-lg font-semibold">{adultFare.bI?.cB || 'Not specified'}</p>
                            <p className="text-xs text-gray-500 mt-1">Per adult</p>
                          </div>
                        </div>

                        {/* Tax Breakdown - Add null check for afC */}
                        {adultFare.afC?.TAF && (
                          <div className="mt-4 pt-4 border-t">
                            <p className="text-sm font-medium mb-2">Tax Breakdown</p>
                            <div className="grid grid-cols-3 gap-2 text-sm">
                              <div>
                                <p className="text-xs text-gray-500">Other Taxes</p>
                                <p>₹ {adultFare.afC.TAF.OT?.toLocaleString() || '0'}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">Misc Fees</p>
                                <p>₹ {adultFare.afC.TAF.MF?.toLocaleString() || '0'}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">MFT</p>
                                <p>₹ {adultFare.afC.TAF.MFT?.toLocaleString() || '0'}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// import React from 'react';
// import { Plane } from 'lucide-react';
// import { Flight } from '../../types/types.returnFlight';

// interface FlightDetailsModalProps {
//   modalFlight: Flight;
//   activeModalTab: string;
//   setActiveModalTab: (tab: string) => void;
//   setShowFlightDetailsModal: (show: boolean) => void;
// }

// export default function FlightDetailsModal({
//   modalFlight,
//   activeModalTab,
//   setActiveModalTab,
//   setShowFlightDetailsModal,
// }: FlightDetailsModalProps) {
//   const tabs = [
//     { id: 'flight-details', label: 'FLIGHT DETAILS' },
//     { id: 'fare-summary', label: 'FARE SUMMARY' },
//     { id: 'cancellation', label: 'CANCELLATION' },
//     { id: 'date-change', label: 'DATE CHANGE' },
//   ];

//   const renderFlightDetails = () => (
//     <div>
//       <h3 className="text-lg font-semibold text-gray-900 mb-6">
//         {modalFlight.departure.airport} → {modalFlight.arrival.airport}
//         {modalFlight.stops > 0 &&
//           ` via ${modalFlight.segments?.[0]?.arrivalAirport || 'connecting city'}`}
//       </h3>

//       <div className="flex items-center gap-4 mb-6 pb-6 border-b">
//         <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
//           <Plane className="w-6 h-6 text-blue-600" />
//         </div>
//         <div>
//           <div className="font-semibold text-gray-900">{modalFlight.airline}</div>
//           <div className="text-sm text-gray-600">
//             {modalFlight.flightNumber} • {modalFlight.segments?.[0]?.aircraft || 'Aircraft'}
//           </div>
//         </div>
//       </div>

//       <div className="mb-6">
//         <div className="flex items-start justify-between mb-8">
//           <div className="flex-1">
//             <div className="text-3xl font-bold text-gray-900 mb-1">
//               {modalFlight.departure.time}
//             </div>
//             <div className="text-sm text-gray-600 mb-1">{modalFlight.departure.date}</div>
//             <div className="text-sm font-medium text-gray-700">Terminal 1T</div>
//             <div className="text-sm text-gray-600">{modalFlight.departure.airport}, India</div>
//           </div>

//           <div className="flex-1 flex flex-col items-center px-8">
//             <div className="text-sm text-gray-600 mb-2">{modalFlight.duration}</div>
//             <div className="w-full relative">
//               <div className="h-1 bg-green-500 rounded-full"></div>
//               <div className="absolute top-1/2 left-0 w-2 h-2 bg-green-500 rounded-full transform -translate-y-1/2"></div>
//               <div className="absolute top-1/2 right-0 w-2 h-2 bg-green-500 rounded-full transform -translate-y-1/2"></div>
//             </div>
//             <div className="text-xs text-gray-500 mt-2">{modalFlight.stops}</div>
//           </div>

//           <div className="flex-1 text-right">
//             <div className="text-3xl font-bold text-gray-900 mb-1">{modalFlight.arrival.time}</div>
//             <div className="text-sm text-gray-600 mb-1">{modalFlight.arrival.date}</div>
//             <div className="text-sm font-medium text-gray-700">Terminal 1T</div>
//             <div className="text-sm text-gray-600">{modalFlight.arrival.airport}, India</div>
//           </div>
//         </div>

//         <div className="grid grid-cols-3 gap-4 pt-6 border-t">
//           <div>
//             <div className="text-xs text-gray-500 mb-1">BAGGAGE :</div>
//             <div className="text-sm font-medium text-gray-900">ADULT</div>
//             <div className="text-sm text-gray-600">15 Kgs (1 piece only)</div>
//           </div>
//           <div>
//             <div className="text-xs text-gray-500 mb-1">CHECK-IN</div>
//             <div className="text-sm text-gray-600">7 Kgs (1 piece only)</div>
//           </div>
//           <div>
//             <div className="text-xs text-gray-500 mb-1">CABIN</div>
//             <div className="text-sm text-gray-600">{modalFlight.class}</div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );

//   const renderFareSummary = () => (
//     <div>
//       <h3 className="text-lg font-semibold mb-6">Fare Breakdown</h3>
//       <div className="space-y-4 border rounded-lg p-6 bg-gray-50">
//         <div className="flex justify-between py-3 border-b">
//           <span className="text-gray-700">Base Fare (1 Adult)</span>
//           <span className="font-semibold">
//             ₹ {modalFlight.pricePerAdult?.toLocaleString('en-IN') || '6,709'}
//           </span>
//         </div>
//         <div className="flex justify-between py-3 border-b">
//           <span className="text-gray-700">Surcharges / Taxes</span>
//           <span className="font-semibold">
//             ₹ {modalFlight.pricePerChild?.toLocaleString('en-IN') || '828'}
//           </span>
//         </div>
//         <div className="flex justify-between py-4 font-bold text-lg border-t">
//           <span>Total Amount</span>
//           <span className="text-blue-600">
//             ₹ {modalFlight.price.toLocaleString('en-IN') || '7,537'}
//           </span>
//         </div>
//       </div>
//       <p className="text-xs text-gray-500 mt-4">
//         Prices include all applicable taxes and airline fees. Convenience fees (if any) may be
//         extra.
//       </p>
//     </div>
//   );

//   const renderCancellation = () => (
//     <div>
//       <h3 className="text-lg font-semibold mb-4">Cancellation Charges</h3>
//       {modalFlight.refundable ? (
//         // Flexi fare logic
//         <p className="text-gray-600">Lower charges apply for refundable fares...</p>
//       ) : (
//         <div className="space-y-6">
//           <table className="w-full text-sm">
//             <thead className="bg-gray-100">
//               <tr>
//                 <th className="p-3 text-left">Time frame (From departure)</th>
//                 <th className="p-3 text-left">Airline Fee + MMT Fee (Per adult)</th>
//               </tr>
//             </thead>
//             <tbody>
//               <tr className="border-b">
//                 <td className="p-3">0 hours to 3 hours*</td>
//                 <td className="p-3 font-semibold text-red-600">Non Refundable</td>
//               </tr>
//               <tr className="border-b">
//                 <td className="p-3">3 hours to 24 hours*</td>
//                 <td className="p-3">₹4,999 + ₹350</td>
//               </tr>
//               {/* Add more rows if needed */}
//             </tbody>
//           </table>
//           <p className="text-xs text-gray-500 italic">
//             *From the Time of Departure. The Airline fee is indicative. MakeMyTrip does not
//             guarantee the accuracy of this information. All fees mentioned are per passenger.
//           </p>
//         </div>
//       )}
//     </div>
//   );

//   const renderDateChange = () => (
//     <div>
//       <h3 className="text-lg font-semibold text-gray-900 mb-6">Date Change Policy</h3>
//       <div className="space-y-4">
//         <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
//           <p className="text-sm text-gray-700">
//             Date changes are subject to availability and fare difference. Additional charges may
//             apply.
//           </p>
//         </div>
//         <div className="space-y-3">
//           <div className="flex justify-between py-2">
//             <span className="text-gray-700">0-2 hours before departure</span>
//             <span className="font-semibold text-red-600">Not allowed</span>
//           </div>
//           <div className="flex justify-between py-2">
//             <span className="text-gray-700">2-24 hours before departure</span>
//             <span className="font-semibold">₹ 3,500 + fare difference</span>
//           </div>
//           <div className="flex justify-between py-2">
//             <span className="text-gray-700">More than 24 hours before departure</span>
//             <span className="font-semibold">₹ 2,500 + fare difference</span>
//           </div>
//         </div>
//       </div>
//     </div>
//   );

//   const renderTabContent = () => {
//     switch (activeModalTab) {
//       case 'flight-details':
//         return renderFlightDetails();
//       case 'fare-summary':
//         return renderFareSummary();
//       case 'cancellation':
//         return renderCancellation();
//       case 'date-change':
//         return renderDateChange();
//       default:
//         return renderFlightDetails();
//     }
//   };

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
//       <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
//         <div className="border-b border-gray-200">
//           <div className="flex">
//             {tabs.map((tab) => (
//               <button
//                 key={tab.id}
//                 onClick={() => setActiveModalTab(tab.id)}
//                 className={`flex-1 px-6 py-4 text-sm font-semibold transition-colors ${
//                   activeModalTab === tab.id
//                     ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
//                     : 'text-gray-600 hover:bg-gray-50'
//                 }`}
//               >
//                 {tab.label}
//               </button>
//             ))}
//           </div>
//         </div>

//         <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">{renderTabContent()}</div>

//         <div className="border-t border-gray-200 px-6 py-4 flex justify-end">
//           <button
//             onClick={() => setShowFlightDetailsModal(false)}
//             className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition-colors"
//           >
//             Close
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
