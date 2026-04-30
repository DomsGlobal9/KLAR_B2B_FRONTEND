// import React, { useState } from 'react';
// import { getFlightBookingsByBookingIdFromTripjack } from '@/api/flightService.api';

// const formatDate = (dateString: string | number | Date) => {
//     if (!dateString) return 'N/A';
//     return new Date(dateString).toLocaleDateString('en-US', {
//         month: 'long',
//         day: 'numeric',
//         year: 'numeric'
//     });
// };

// const formatDateTime = (dateTimeString: string) => {
//     if (!dateTimeString) return 'N/A';
//     return new Date(dateTimeString).toLocaleString('en-US', {
//         month: 'long',
//         day: 'numeric',
//         year: 'numeric',
//         hour: '2-digit',
//         minute: '2-digit'
//     });
// };

// const formatDuration = (minutes: number) => {
//     if (!minutes) return 'N/A';
//     const hours = Math.floor(minutes / 60);
//     const mins = minutes % 60;
//     return `${hours}h ${mins}m`;
// };

// const formatCurrency = (amount: number) => {
//     return `₹ ${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// };

// const getStatusColor = (status: any) => {
//     const statusString = typeof status === 'string' ? status : '';
//     const colors = {
//         confirmed: 'bg-green-100 text-green-800',
//         pending: 'bg-yellow-100 text-yellow-800',
//         completed: 'bg-blue-100 text-blue-800',
//         cancelled: 'bg-red-100 text-red-800',
//         success: 'bg-green-100 text-green-800',
//         initiated: 'bg-yellow-100 text-yellow-800',
//         SUCCESS: 'bg-green-100 text-green-800'
//     };
//     return colors[statusString?.toLowerCase()] || 'bg-gray-100 text-gray-800';
// };

// const BookingModificationModal = ({ booking, onClose, onModificationSubmit }) => {
//     const [selectedSegment, setSelectedSegment] = useState(null);
//     const [modificationType, setModificationType] = useState(''); // date_change, passenger_change, baggage, meal, seat
//     const [loading, setLoading] = useState(false);
//     const [modificationData, setModificationData] = useState({
//         newDate: '',
//         passengerName: '',
//         baggageType: '',
//         mealType: '',
//         seatNumber: ''
//     });

//     if (!booking) {
//         return (
//             <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//                 <div className="bg-white rounded-xl max-w-4xl w-full p-12 text-center">
//                     <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
//                     <p className="text-gray-600">Loading modification details...</p>
//                 </div>
//             </div>
//         );
//     }

//     // Extract data from response
//     const order = booking?.data?.order || booking?.order;
//     const itemInfos = booking?.data?.itemInfos || booking?.itemInfos;
//     const airInfo = itemInfos?.AIR;
//     const tripInfos = airInfo?.TripInformation || [];
//     const travellerInfos = airInfo?.TravellerInformation || [];
//     const totalPriceInfo = airInfo?.totalPriceInfo;
//     const gstInfo = booking?.data?.GSTInformation || booking?.GSTInformation;
//     const isSotoBooking = booking?.data?.isSotoBooking || booking?.isSotoBooking || false;

//     const handleModificationSubmit = async () => {
//         setLoading(true);
//         try {
//             // Here you would call your modification API
//             // const response = await submitModification(bookingId, modificationData);
            
//             console.log('Submitting modification:', {
//                 bookingId: order?.BookingId,
//                 modificationType,
//                 modificationData,
//                 selectedSegment
//             });
            
//             alert('Modification request submitted successfully!');
//             onModificationSubmit && onModificationSubmit();
//             onClose();
//         } catch (error) {
//             console.error('Modification failed:', error);
//             alert('Modification failed. Please try again.');
//         } finally {
//             setLoading(false);
//         }
//     };

//     const getModificationOptions = () => {
//         return (
//             <div className="bg-blue-50 p-6 rounded-lg mb-6">
//                 <h3 className="text-lg font-bold text-gray-900 mb-4">Modification Options</h3>
                
//                 {/* Modification Type Selection */}
//                 <div className="mb-6">
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                         Select Modification Type
//                     </label>
//                     <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
//                         {[
//                             { value: 'date_change', label: '📅 Date Change' },
//                             { value: 'passenger_change', label: '👤 Passenger Details' },
//                             { value: 'baggage', label: '🧳 Add Baggage' },
//                             { value: 'meal', label: '🍽️ Meal Preference' },
//                             { value: 'seat', label: '💺 Seat Selection' }
//                         ].map(option => (
//                             <button
//                                 key={option.value}
//                                 onClick={() => setModificationType(option.value)}
//                                 className={`px-4 py-2 rounded-lg font-medium transition-colors ${
//                                     modificationType === option.value
//                                         ? 'bg-blue-600 text-white'
//                                         : 'bg-white text-gray-700 hover:bg-gray-100'
//                                 }`}
//                             >
//                                 {option.label}
//                             </button>
//                         ))}
//                     </div>
//                 </div>

//                 {/* Dynamic Form based on modification type */}
//                 {modificationType === 'date_change' && (
//                     <div className="space-y-4">
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-2">
//                                 Select New Date
//                             </label>
//                             <input
//                                 type="date"
//                                 value={modificationData.newDate}
//                                 onChange={(e) => setModificationData({ ...modificationData, newDate: e.target.value })}
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                                 min={new Date().toISOString().split('T')[0]}
//                             />
//                         </div>
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-2">
//                                 Select Segment
//                             </label>
//                             <select
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                                 onChange={(e) => setSelectedSegment(e.target.value)}
//                             >
//                                 <option value="">Select a flight segment</option>
//                                 {tripInfos.map((trip: any, idx: number) => (
//                                     <option key={idx} value={idx}>
//                                         Flight {idx + 1}
//                                     </option>
//                                 ))}
//                             </select>
//                         </div>
//                     </div>
//                 )}

//                 {modificationType === 'passenger_change' && (
//                     <div className="space-y-4">
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-2">
//                                 Select Passenger
//                             </label>
//                             <select
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                                 onChange={(e) => setSelectedSegment(e.target.value)}
//                             >
//                                 <option value="">Select a passenger</option>
//                                 {travellerInfos.map((passenger: any, idx: number) => (
//                                     <option key={idx} value={idx}>
//                                         {passenger.Title} {passenger.FirstName} {passenger.LastName}
//                                     </option>
//                                 ))}
//                             </select>
//                         </div>
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-2">
//                                 New Name
//                             </label>
//                             <input
//                                 type="text"
//                                 placeholder="Enter new name"
//                                 value={modificationData.passengerName}
//                                 onChange={(e) => setModificationData({ ...modificationData, passengerName: e.target.value })}
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                             />
//                         </div>
//                     </div>
//                 )}

//                 {modificationType === 'baggage' && (
//                     <div className="space-y-4">
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-2">
//                                 Select Passenger
//                             </label>
//                             <select
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                                 onChange={(e) => setSelectedSegment(e.target.value)}
//                             >
//                                 <option value="">Select a passenger</option>
//                                 {travellerInfos.map((passenger: any, idx: number) => (
//                                     <option key={idx} value={idx}>
//                                         {passenger.Title} {passenger.FirstName} {passenger.LastName}
//                                     </option>
//                                 ))}
//                             </select>
//                         </div>
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-2">
//                                 Additional Baggage (kg)
//                             </label>
//                             <select
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                                 onChange={(e) => setModificationData({ ...modificationData, baggageType: e.target.value })}
//                             >
//                                 <option value="">Select baggage</option>
//                                 <option value="5">+5 kg (₹500)</option>
//                                 <option value="10">+10 kg (₹1000)</option>
//                                 <option value="15">+15 kg (₹1500)</option>
//                                 <option value="20">+20 kg (₹2000)</option>
//                             </select>
//                         </div>
//                     </div>
//                 )}

//                 {modificationType === 'meal' && (
//                     <div className="space-y-4">
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-2">
//                                 Select Passenger
//                             </label>
//                             <select
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                                 onChange={(e) => setSelectedSegment(e.target.value)}
//                             >
//                                 <option value="">Select a passenger</option>
//                                 {travellerInfos.map((passenger: any, idx: number) => (
//                                     <option key={idx} value={idx}>
//                                         {passenger.Title} {passenger.FirstName} {passenger.LastName}
//                                     </option>
//                                 ))}
//                             </select>
//                         </div>
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-2">
//                                 Meal Preference
//                             </label>
//                             <select
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                                 onChange={(e) => setModificationData({ ...modificationData, mealType: e.target.value })}
//                             >
//                                 <option value="">Select meal</option>
//                                 <option value="vegetarian">Vegetarian</option>
//                                 <option value="non_vegetarian">Non-Vegetarian</option>
//                                 <option value="jain">Jain</option>
//                                 <option value="vegan">Vegan</option>
//                                 <option value="child_meal">Child Meal</option>
//                             </select>
//                         </div>
//                     </div>
//                 )}

//                 {modificationType === 'seat' && (
//                     <div className="space-y-4">
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-2">
//                                 Select Passenger
//                             </label>
//                             <select
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                                 onChange={(e) => setSelectedSegment(e.target.value)}
//                             >
//                                 <option value="">Select a passenger</option>
//                                 {travellerInfos.map((passenger: any, idx: number) => (
//                                     <option key={idx} value={idx}>
//                                         {passenger.Title} {passenger.FirstName} {passenger.LastName}
//                                     </option>
//                                 ))}
//                             </select>
//                         </div>
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-2">
//                                 Seat Number
//                             </label>
//                             <input
//                                 type="text"
//                                 placeholder="e.g., 12A, 15C"
//                                 value={modificationData.seatNumber}
//                                 onChange={(e) => setModificationData({ ...modificationData, seatNumber: e.target.value })}
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                             />
//                         </div>
//                     </div>
//                 )}
//             </div>
//         );
//     };

//     return (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//             <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
//                 {/* Header */}
//                 <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
//                     <h2 className="text-xl font-bold text-gray-900">Modify Booking - {order?.BookingId}</h2>
//                     <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
//                         <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                         </svg>
//                     </button>
//                 </div>

//                 <div className="p-6">
//                     {/* Current Booking Summary */}
//                     <div className="mb-6">
//                         <h3 className="text-lg font-bold text-gray-900 mb-4">Current Booking Details</h3>
                        
//                         {/* Flight Summary Card */}
//                         <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-lg mb-4">
//                             <div className="flex justify-between items-center">
//                                 <div>
//                                     <p className="text-sm opacity-90">Flight {tripInfos[0]?.SegmentInformation?.[0]?.FlightDetails?.AirlineInfo?.AirlineName}</p>
//                                     <p className="text-2xl font-bold">
//                                         {tripInfos[0]?.SegmentInformation?.[0]?.DepartureAirport?.cityCode} → {tripInfos[0]?.SegmentInformation?.[0]?.ArrivalAirport?.cityCode}
//                                     </p>
//                                     <p className="text-sm opacity-90">
//                                         {formatDateTime(tripInfos[0]?.SegmentInformation?.[0]?.DepartureTime)}
//                                     </p>
//                                 </div>
//                                 <div className="text-right">
//                                     <p className="text-sm opacity-90">Total Amount</p>
//                                     <p className="text-2xl font-bold">{formatCurrency(order?.Amount)}</p>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>

//                     {/* Modification Options */}
//                     {getModificationOptions()}

//                     {/* Complete Booking Details */}
//                     <div className="mb-6">
//                         <h3 className="text-lg font-bold text-gray-900 mb-4">Complete Booking Information</h3>
                        
//                         {/* Flight Segments */}
//                         {tripInfos.map((trip: any, tripIndex: number) => (
//                             <div key={tripIndex} className="mb-6">
//                                 <h4 className="font-semibold text-gray-900 mb-3">Flight {tripIndex + 1}</h4>
//                                 {trip.SegmentInformation?.map((segment: any, segIndex: number) => {
//                                     const flightDetails = segment.FlightDetails;
//                                     const airlineInfo = flightDetails?.AirlineInfo;
//                                     const departureAirport = segment.DepartureAirport;
//                                     const arrivalAirport = segment.ArrivalAirport;
                                    
//                                     return (
//                                         <div key={segIndex} className="bg-gray-50 p-4 rounded-lg mb-3">
//                                             <div className="flex items-center justify-between mb-3">
//                                                 <div>
//                                                     <span className="font-bold text-lg">{airlineInfo?.SSRCode} {flightDetails?.FirstName}</span>
//                                                     <span className="text-sm text-gray-600 ml-2">({airlineInfo?.AirlineName})</span>
//                                                 </div>
//                                                 <span className="text-sm bg-white px-2 py-1 rounded">
//                                                     {flightDetails?.EquipmentType}
//                                                 </span>
//                                             </div>

//                                             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                                                 <div>
//                                                     <p className="text-xs text-gray-500">Departure</p>
//                                                     <p className="font-semibold">{formatDateTime(segment.DepartureTime)}</p>
//                                                     <p className="text-sm">{departureAirport?.city} ({departureAirport?.SSRCode})</p>
//                                                     <p className="text-xs text-gray-600">Terminal: {departureAirport?.terminal || 'N/A'}</p>
//                                                 </div>
//                                                 <div className="text-center">
//                                                     <p className="text-xs text-gray-500">Duration</p>
//                                                     <p className="font-semibold text-blue-600">{formatDuration(segment.Duration)}</p>
//                                                     <p className="text-xs text-gray-500">Stops: {segment.NumberOfStops || 0}</p>
//                                                 </div>
//                                                 <div>
//                                                     <p className="text-xs text-gray-500">Arrival</p>
//                                                     <p className="font-semibold">{formatDateTime(segment.ArrivalTime)}</p>
//                                                     <p className="text-sm">{arrivalAirport?.city} ({arrivalAirport?.SSRCode})</p>
//                                                     <p className="text-xs text-gray-600">Terminal: {arrivalAirport?.terminal || 'N/A'}</p>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     );
//                                 })}
//                             </div>
//                         ))}

//                         {/* Passenger Details */}
//                         {travellerInfos.length > 0 && (
//                             <div className="mb-6">
//                                 <h4 className="font-semibold text-gray-900 mb-3">Passenger Details</h4>
//                                 <div className="space-y-3">
//                                     {travellerInfos.map((passenger: any, index: number) => (
//                                         <div key={index} className="bg-gray-50 p-3 rounded-lg">
//                                             <div className="flex justify-between items-start">
//                                                 <div>
//                                                     <p className="font-semibold">{passenger.Title} {passenger.FirstName} {passenger.LastName}</p>
//                                                     <p className="text-sm text-gray-600">Type: {passenger.PaxType}</p>
//                                                     <p className="text-sm text-gray-600">DOB: {formatDate(passenger.DateOfBirth)}</p>
//                                                 </div>
//                                                 <div className="text-right">
//                                                     {passenger.pnrDetails && (
//                                                         <p className="text-sm text-gray-600">PNR: {Object.values(passenger.pnrDetails).join(', ')}</p>
//                                                     )}
//                                                 </div>
//                                             </div>
                                            
//                                             {/* Current Add-ons */}
//                                             <div className="mt-3 pt-3 border-t border-gray-200">
//                                                 <p className="text-sm font-semibold text-gray-700 mb-2">Current Add-ons:</p>
//                                                 <div className="grid grid-cols-2 gap-2 text-sm">
//                                                     {passenger.SSR_Baggage_Information && (
//                                                         <div className="bg-white p-2 rounded">
//                                                             <span className="text-gray-600">Baggage:</span>
//                                                             <span className="text-gray-900 ml-2">
//                                                                 {Object.values(passenger.SSR_Baggage_Information).map((b: any) => b.Description).join(', ')}
//                                                             </span>
//                                                         </div>
//                                                     )}
//                                                     {passenger.SSR_Meal_Information && (
//                                                         <div className="bg-white p-2 rounded">
//                                                             <span className="text-gray-600">Meal:</span>
//                                                             <span className="text-gray-900 ml-2">
//                                                                 {Object.values(passenger.SSR_Meal_Information).map((m: any) => m.Description).join(', ')}
//                                                             </span>
//                                                         </div>
//                                                     )}
//                                                     {passenger.SSR_Seat_Information && (
//                                                         <div className="bg-white p-2 rounded">
//                                                             <span className="text-gray-600">Seat:</span>
//                                                             <span className="text-gray-900 ml-2">
//                                                                 {Object.values(passenger.SSR_Seat_Information).map((s: any) => s.seatNo).join(', ')}
//                                                             </span>
//                                                         </div>
//                                                     )}
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     ))}
//                                 </div>
//                             </div>
//                         )}

//                         {/* Price Breakdown */}
//                         <div className="mb-6">
//                             <h4 className="font-semibold text-gray-900 mb-3">Price Summary</h4>
//                             <div className="bg-gray-50 p-4 rounded-lg">
//                                 <div className="space-y-2">
//                                     <div className="flex justify-between">
//                                         <span className="text-gray-600">Base Fare</span>
//                                         <span className="font-semibold">{formatCurrency(totalPriceInfo?.totalFareDetail?.FareComponents?.BaseFare || 0)}</span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                         <span className="text-gray-600">Taxes & Fees</span>
//                                         <span className="font-semibold">{formatCurrency(totalPriceInfo?.totalFareDetail?.FareComponents?.TotalAdditionalFare || 0)}</span>
//                                     </div>
//                                     {order?.markup > 0 && (
//                                         <div className="flex justify-between">
//                                             <span className="text-gray-600">Markup</span>
//                                             <span className="font-semibold text-orange-600">{formatCurrency(order.markup)}</span>
//                                         </div>
//                                     )}
//                                     <div className="flex justify-between pt-2 border-t border-gray-200">
//                                         <span className="text-lg font-semibold">Total Amount</span>
//                                         <span className="text-lg font-bold text-green-600">{formatCurrency(order?.Amount || 0)}</span>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>

//                         {/* Contact Information */}
//                         <div className="mb-6">
//                             <h4 className="font-semibold text-gray-900 mb-3">Contact Information</h4>
//                             <div className="bg-gray-50 p-4 rounded-lg">
//                                 <p className="text-sm">Email: <span className="font-semibold">{order?.DeliveryInformation?.Emails?.[0]}</span></p>
//                                 <p className="text-sm mt-1">Phone: <span className="font-semibold">{order?.DeliveryInformation?.Contacts?.[0]}</span></p>
//                                 {order?.EmergencyContactInformation?.EmergencyContactName && (
//                                     <p className="text-sm mt-1">Emergency Contact: <span className="font-semibold">{order.EmergencyContactInformation.EmergencyContactName}</span></p>
//                                 )}
//                             </div>
//                         </div>
//                     </div>

//                     {/* Action Buttons */}
//                     <div className="flex gap-3 border-t border-gray-200 pt-6">
//                         <button
//                             onClick={onClose}
//                             className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
//                         >
//                             Cancel
//                         </button>
//                         <button
//                             onClick={handleModificationSubmit}
//                             disabled={loading || (!modificationType && !selectedSegment)}
//                             className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
//                         >
//                             {loading ? (
//                                 <span className="flex items-center justify-center gap-2">
//                                     <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
//                                     Processing...
//                                 </span>
//                             ) : (
//                                 'Submit Modification Request'
//                             )}
//                         </button>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default BookingModificationModal;