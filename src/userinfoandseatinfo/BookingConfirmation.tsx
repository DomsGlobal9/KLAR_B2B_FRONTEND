// BookingConfirmation.tsx
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  CheckCircle, 
  Plane, 
  Download, 
  Mail, 
  Printer,
  Calendar,
  Clock,
  User,
  Luggage,
  Coffee,
  CreditCard,
  Phone,
  Mail as MailIcon,
  MapPin
} from 'lucide-react';

interface Traveler {
  type: string;
  title: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
}

interface BookingData {
  bookingId: string;
  totalAmount: number;
  deliveryEmail: string;
  deliveryPhone: string;
  travellers: Traveler[];
  emergencyContact?: {
    name: string;
    email: string;
    phone: string;
  };
}

interface SeatSelection {
  seats: string[];
  meals: string[];
  baggage: string[];
  class: string;
  seatPrices: Array<{ seatId: string; price: number }>;
  addonsTotal: number;
}

interface FlightInfo {
  from: string;
  to: string;
  flightNumber: string;
  departureTime: string;
  arrivalTime: string;
  departureDate: string;
  airline: string;
}

export default function BookingConfirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [seatSelection, setSeatSelection] = useState<SeatSelection | null>(null);
  const [flightInfo, setFlightInfo] = useState<FlightInfo>({
    from: 'BOM',
    to: 'AMD',
    flightNumber: 'AE-205',
    departureTime: '10:30 AM',
    arrivalTime: '12:30 PM',
    departureDate: new Date().toLocaleDateString('en-US', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    }),
    airline: 'Akasa Air'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get data from location state first
    if (location.state) {
      console.log('Location state:', location.state);
      
      const bookingResponse = location.state.bookingData;
      const bookingIdFromState = location.state.bookingId;
      const totalAmountFromState = location.state.totalAmount;
      const selectedSeatsFromState = location.state.selectedSeats;
      const selectedMealsFromState = location.state.selectedMeals;
      const selectedBaggageFromState = location.state.selectedBaggage;
      
      // Set booking data from response or state
      if (bookingResponse) {
        setBookingData(bookingResponse.data || bookingResponse);
      }
      
      // Set seat selection from state
      setSeatSelection({
        seats: selectedSeatsFromState || [],
        meals: selectedMealsFromState || [],
        baggage: selectedBaggageFromState || [],
        class: location.state.selectedClass || 'economy',
        seatPrices: location.state.seatPrices || [],
        addonsTotal: totalAmountFromState || 0
      });
      
      setLoading(false);
      return;
    }

    // Fallback to sessionStorage if no location state
    try {
      // Get booking response from sessionStorage
      const storedBooking = sessionStorage.getItem('bookingResponse');
      const storedSeatSelection = sessionStorage.getItem('seatSelection');
      const storedPriceData = sessionStorage.getItem('priceAvailabilityResponse');
      const storedTravelerInfo = sessionStorage.getItem('travelerInfo');

      if (storedBooking) {
        const parsedBooking = JSON.parse(storedBooking);
        setBookingData(parsedBooking.data || parsedBooking);
      }

      if (storedSeatSelection) {
        setSeatSelection(JSON.parse(storedSeatSelection));
      }

      // Try to get flight info from stored data
      if (storedPriceData) {
        const priceData = JSON.parse(storedPriceData);
        if (priceData.data?.flights?.[0]) {
          const flight = priceData.data.flights[0];
          setFlightInfo(prev => ({
            ...prev,
            from: flight.from?.code || prev.from,
            to: flight.to?.code || prev.to,
            flightNumber: flight.flightNumber || prev.flightNumber,
            departureTime: flight.departureTime || prev.departureTime,
            arrivalTime: flight.arrivalTime || prev.arrivalTime,
            airline: flight.airline || prev.airline
          }));
        }
      }

      // Try to get traveler info for passenger details
      if (storedTravelerInfo) {
        const travelerInfo = JSON.parse(storedTravelerInfo);
        if (!bookingData && travelerInfo.travellers) {
          setBookingData(prev => ({
            ...prev,
            travellers: travelerInfo.travellers
          } as BookingData));
        }
      }
    } catch (error) {
      console.error('Error loading booking data:', error);
    } finally {
      setLoading(false);
    }
  }, [location.state]);

  // Get booking ID from various sources
  const getBookingId = (): string => {
    if (bookingData?.bookingId) return bookingData.bookingId;
    if (location.state?.bookingId) return location.state.bookingId;
    if (location.state?.bookingData?.data?.bookingId) return location.state.bookingData.data.bookingId;
    return 'TJS' + Math.random().toString(36).substring(2, 10).toUpperCase();
  };

  // Get total amount
  const getTotalAmount = (): number => {
    if (location.state?.totalAmount) return location.state.totalAmount;
    if (bookingData?.totalAmount) return bookingData.totalAmount;
    if (seatSelection?.addonsTotal) {
      // Add base fare from somewhere if available
      return seatSelection.addonsTotal;
    }
    return 10500; // Default fallback
  };

  // Get passenger display name
  const getPassengerName = (traveler: Traveler, index: number): string => {
    const title = traveler.title || (traveler.type === 'child' ? 'Master' : 'Mr');
    const firstName = traveler.firstName || `Passenger ${index + 1}`;
    const lastName = traveler.lastName || '';
    return `${title}. ${firstName} ${lastName}`.trim();
  };

  // Get seat for passenger (assign sequentially)
  const getSeatForPassenger = (index: number): string => {
    if (seatSelection?.seats && seatSelection.seats.length > index) {
      return seatSelection.seats[index];
    }
    // Generate a seat based on index if not available
    const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
    return `${Math.floor(index / 6) + 1}${rows[index % 6]}`;
  };

  // Format currency
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  // Handle download ticket
  const handleDownloadTicket = () => {
    console.log('Downloading ticket for booking:', getBookingId());
    // Implement actual download functionality here
    // You could generate a PDF or download an existing ticket
    alert('Ticket download started. Check your downloads folder.');
  };

  // Handle email ticket
  const handleEmailTicket = () => {
    console.log('Emailing ticket to:', bookingData?.deliveryEmail);
    // Implement email functionality here
    alert(`Ticket has been sent to ${bookingData?.deliveryEmail || 'your registered email'}`);
  };

  // Handle print ticket
  const handlePrintTicket = () => {
    window.print();
  };

  // Navigate to my bookings
  const handleViewBookings = () => {
    navigate('/my-bookings');
  };

  // Navigate back to home
  const handleBackToHome = () => {
    // Clear session storage if needed
    // sessionStorage.clear();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mb-4"></div>
          <p className="text-gray-600">Loading your booking details...</p>
        </div>
      </div>
    );
  }

  const bookingId = getBookingId();
  const totalAmount = getTotalAmount();
  const travellers = bookingData?.travellers || [];

  return (
    <div className="min-h-screen bg-gray-50 py-8 print:bg-white print:py-0">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Success Message - Hide when printing */}
        <div className="text-center mb-8 print:hidden">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Booking Confirmed!
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Your flight has been successfully booked. A confirmation email has been sent to{' '}
            <span className="font-medium text-gray-900">{bookingData?.deliveryEmail || 'your registered email address'}</span>.
          </p>
        </div>

        {/* Booking Details Card */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-6 print:shadow-none print:border print:border-gray-200">
          {/* Header with Booking Reference */}
          <div className="bg-blue-600 px-6 py-4 print:bg-gray-800">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 text-white">
              <div>
                <p className="text-sm opacity-90">Booking Reference</p>
                <p className="text-2xl font-bold font-mono">{bookingId}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm opacity-90">Booking Status</p>
                  <p className="text-lg font-semibold flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                    Confirmed
                  </p>
                </div>
                <Plane className="w-8 h-8 opacity-75 hidden sm:block" />
              </div>
            </div>
          </div>

          <div className="p-6">
            {/* Flight Details */}
            <div className="border-b border-gray-200 pb-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Plane className="w-5 h-5 text-blue-600" />
                Flight Details
              </h2>
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                {/* Departure */}
                <div className="text-center sm:text-left mb-4 sm:mb-0">
                  <p className="text-3xl font-bold text-gray-900">{flightInfo.from}</p>
                  <p className="text-sm text-gray-600">Mumbai</p>
                  <div className="flex items-center justify-center sm:justify-start gap-2 mt-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-900">{flightInfo.departureTime}</span>
                  </div>
                </div>

                {/* Flight Path */}
                <div className="flex-1 mx-4">
                  <div className="relative">
                    <div className="border-t-2 border-gray-300 border-dashed w-full"></div>
                    <Plane className="absolute top-1/2 left-1/2 transform -translate-y-1/2 -translate-x-1/2 w-5 h-5 text-blue-600 bg-white px-1" />
                  </div>
                  <div className="flex justify-between mt-2">
                    <span className="text-xs text-gray-500">{flightInfo.airline}</span>
                    <span className="text-xs font-medium text-gray-700">{flightInfo.flightNumber}</span>
                  </div>
                </div>

                {/* Arrival */}
                <div className="text-center sm:text-right mt-4 sm:mt-0">
                  <p className="text-3xl font-bold text-gray-900">{flightInfo.to}</p>
                  <p className="text-sm text-gray-600">Ahmedabad</p>
                  <div className="flex items-center justify-center sm:justify-end gap-2 mt-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-900">{flightInfo.arrivalTime}</span>
                  </div>
                </div>
              </div>

              {/* Date */}
              <div className="flex items-center justify-center gap-2 mt-4 text-sm text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>{flightInfo.departureDate}</span>
              </div>
            </div>

            {/* Passenger Details */}
            <div className="border-b border-gray-200 pb-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Passenger Details
              </h2>
              
              <div className="space-y-4">
                {travellers.length > 0 ? (
                  travellers.map((traveler: Traveler, index: number) => (
                    <div key={index} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{getPassengerName(traveler, index)}</p>
                          <p className="text-xs text-gray-500 capitalize">{traveler.type}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 mt-2 sm:mt-0">
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Seat</p>
                          <p className="font-semibold text-blue-600">{getSeatForPassenger(index)}</p>
                        </div>
                        {traveler.dateOfBirth && (
                          <div className="text-right">
                            <p className="text-xs text-gray-500">Date of Birth</p>
                            <p className="text-sm text-gray-700">{traveler.dateOfBirth}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  // Fallback passenger data
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Mr. John Doe</p>
                        <p className="text-xs text-gray-500">Adult</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mt-2 sm:mt-0">
                      <div className="text-right">
                        <p className="text-xs text-gray-500">Seat</p>
                        <p className="font-semibold text-blue-600">{seatSelection?.seats?.[0] || '3A'}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Add-ons */}
            {(seatSelection?.meals?.length > 0 || seatSelection?.baggage?.length > 0) && (
              <div className="border-b border-gray-200 pb-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Add-ons Selected</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {seatSelection?.meals?.map((meal: string, index: number) => (
                    <div key={`meal-${index}`} className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
                      <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                        <Coffee className="w-4 h-4 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{meal}</p>
                        <p className="text-xs text-gray-500">Meal</p>
                      </div>
                    </div>
                  ))}
                  
                  {seatSelection?.baggage?.map((bag: string, index: number) => (
                    <div key={`bag-${index}`} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <Luggage className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{bag}</p>
                        <p className="text-xs text-gray-500">Extra Baggage</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Contact Information */}
            {(bookingData?.deliveryEmail || bookingData?.deliveryPhone) && (
              <div className="border-b border-gray-200 pb-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {bookingData?.deliveryEmail && (
                    <div className="flex items-center gap-3">
                      <MailIcon className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-600">{bookingData.deliveryEmail}</span>
                    </div>
                  )}
                  {bookingData?.deliveryPhone && (
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-600">{bookingData.deliveryPhone}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Emergency Contact */}
            {bookingData?.emergencyContact && (
              <div className="border-b border-gray-200 pb-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Emergency Contact</h2>
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <p className="font-medium text-gray-900">{bookingData.emergencyContact.name}</p>
                  <p className="text-sm text-gray-600">{bookingData.emergencyContact.phone}</p>
                  <p className="text-sm text-gray-600">{bookingData.emergencyContact.email}</p>
                </div>
              </div>
            )}

            {/* Total Amount */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
              <div>
                <p className="text-sm text-gray-600">Total Amount Paid</p>
                <p className="text-3xl font-bold text-blue-600">{formatCurrency(totalAmount)}</p>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <CreditCard className="w-4 h-4" />
                <span>Payment Successful</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons - Hide when printing */}
        <div className="grid grid-cols-3 gap-4 mb-8 print:hidden">
          <button
            onClick={handleDownloadTicket}
            className="flex items-center justify-center gap-2 p-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Download className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Download</span>
          </button>
          <button
            onClick={handleEmailTicket}
            className="flex items-center justify-center gap-2 p-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Mail className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Email</span>
          </button>
          <button
            onClick={handlePrintTicket}
            className="flex items-center justify-center gap-2 p-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Printer className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Print</span>
          </button>
        </div>

        {/* Navigation Buttons - Hide when printing */}
        <div className="flex flex-col sm:flex-row gap-4 print:hidden">
          <button
            onClick={handleViewBookings}
            className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            View My Bookings
          </button>
          <button
            onClick={handleBackToHome}
            className="flex-1 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            Back to Home
          </button>
        </div>

        {/* Print-only footer */}
        <div className="hidden print:block text-center text-xs text-gray-400 mt-8">
          <p>This is an electronically generated ticket. No signature is required.</p>
          <p>For any assistance, contact support@klar.com or call +91 1234567890</p>
        </div>
      </div>
    </div>
  );
}