import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  CheckCircle, 
  Plane, 
  Hotel, 
  FileText, 
  Shield, 
  User,
  Mail,
  Phone,
  Calendar,
  Clock,
  CreditCard,
  MapPin,
  Download,
  Home
} from 'lucide-react';

interface BookingDetails {
  bookingId: string;
  totalAmount: number;
  deliveryEmail: string;
  deliveryPhone: string;
  travellers: Array<{
    type: string;
    title: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
  }>;
}

interface BookingResponse {
  success: boolean;
  message: string;
  data?: {
    bookingReference?: string;
    pnr?: string;
    status?: string;
    paymentStatus?: string;
    [key: string]: any;
  };
}

export default function BookingConfirmation() {
  const navigate = useNavigate();
  const location = useLocation();
  const [bookingData, setBookingData] = useState<BookingDetails | null>(null);
  const [bookingResponse, setBookingResponse] = useState<BookingResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try to get data from location state first (passed during navigation)
    if (location.state?.bookingData) {
      setBookingResponse(location.state.bookingData);
    }

    // Get booking data from sessionStorage
    const storedBookingData = sessionStorage.getItem('seatSelection');
    const storedBookingResponse = sessionStorage.getItem('bookingResponse');
    const storedTravelerInfo = sessionStorage.getItem('travelerInfo');

    if (storedBookingData) {
      try {
        const parsedData = JSON.parse(storedBookingData);
        // Create booking details from stored data
        const travelerInfo = storedTravelerInfo ? JSON.parse(storedTravelerInfo) : null;
        
        setBookingData({
          bookingId: parsedData.bookingId || 'N/A',
          totalAmount: parsedData.addonsTotal || 0,
          deliveryEmail: travelerInfo?.contactDetails?.email || travelerInfo?.email || '',
          deliveryPhone: travelerInfo?.contactDetails?.mobileNumber 
            ? (travelerInfo.contactDetails.countryCode || '') + travelerInfo.contactDetails.mobileNumber 
            : (travelerInfo?.phone || ''),
          travellers: parsedData.travelers || []
        });
      } catch (error) {
        console.error('Error parsing booking data:', error);
      }
    }

    if (storedBookingResponse && !bookingResponse) {
      try {
        const parsedResponse = JSON.parse(storedBookingResponse);
        setBookingResponse(parsedResponse);
      } catch (error) {
        console.error('Error parsing booking response:', error);
      }
    }

    setLoading(false);
  }, [location.state]);

  const handleGoHome = () => {
    // Clear session storage
    sessionStorage.removeItem('seatSelection');
    sessionStorage.removeItem('bookingResponse');
    sessionStorage.removeItem('travelerInfo');
    sessionStorage.removeItem('priceAvailabilityResponse');
    sessionStorage.removeItem('seatMapResponse');
    
    // Navigate to home page
    navigate('/');
  };

  const handleDownloadReceipt = () => {
    // Create receipt content
    const receiptContent = `
      KLAR AIRLINES - BOOKING CONFIRMATION
      ====================================
      
      Booking Reference: ${bookingResponse?.data?.bookingReference || bookingResponse?.data?.pnr || bookingData?.bookingId || 'N/A'}
      Status: ${bookingResponse?.data?.status || 'Confirmed'}
      Payment Status: ${bookingResponse?.data?.paymentStatus || 'Completed'}
      
      PASSENGER DETAILS
      -----------------
      ${bookingData?.travellers?.map((t, index) => 
        `${index + 1}. ${t.title} ${t.firstName} ${t.lastName} (${t.type})`
      ).join('\n      ') || 'No passenger details'}
      
      CONTACT INFORMATION
      -------------------
      Email: ${bookingData?.deliveryEmail || 'N/A'}
      Phone: ${bookingData?.deliveryPhone || 'N/A'}
      
      TOTAL AMOUNT PAID
      -----------------
      ₹${bookingData?.totalAmount?.toFixed(2) || '0.00'}
      
      Thank you for choosing Klar Airlines!
      This is your electronic ticket. Please carry a valid ID proof during travel.
    `;

    // Create blob and download
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `booking-confirmation-${bookingResponse?.data?.bookingReference || bookingData?.bookingId || 'download'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your booking details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <h1 className="text-2xl font-bold text-blue-600">Klar</h1>
              <nav className="flex gap-6">
                <button className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50">
                  <Plane className="w-4 h-4" />
                  <span className="text-sm font-medium">Flights</span>
                </button>
                <button className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50">
                  <Hotel className="w-4 h-4" />
                  <span className="text-sm font-medium">Hotels</span>
                </button>
                <button className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50">
                  <FileText className="w-4 h-4" />
                  <span className="text-sm font-medium">Visa</span>
                </button>
                <button className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50">
                  <Shield className="w-4 h-4" />
                  <span className="text-sm font-medium">Insurance</span>
                </button>
              </nav>
            </div>
            <button className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Success Message */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
          <p className="text-gray-600">
            Your booking has been successfully confirmed. A confirmation email has been sent to your email address.
          </p>
        </div>

        {/* Booking Reference */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Booking Reference</p>
              <p className="text-2xl font-bold text-blue-600">
                {bookingResponse?.data?.bookingReference || bookingResponse?.data?.pnr || bookingData?.bookingId || 'N/A'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 mb-1">Status</p>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                {bookingResponse?.data?.status || 'Confirmed'}
              </span>
            </div>
          </div>
        </div>

        {/* Booking Details */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Booking Details</h2>
          
          {/* Flight Info (if available) */}
          {bookingResponse?.data?.flightDetails && (
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Plane className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold text-gray-900">Flight Information</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Flight Number</p>
                  <p className="font-medium">{bookingResponse.data.flightNumber || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Class</p>
                  <p className="font-medium">{bookingResponse.data.class || 'Economy'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Departure</p>
                  <p className="font-medium">{bookingResponse.data.departure || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Arrival</p>
                  <p className="font-medium">{bookingResponse.data.arrival || 'N/A'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Passenger Details */}
          <div className="mb-6">
            <h3 className="text-md font-semibold text-gray-900 mb-3">Passenger Details</h3>
            <div className="space-y-3">
              {bookingData?.travellers && bookingData.travellers.length > 0 ? (
                bookingData.travellers.map((traveller, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {traveller.title} {traveller.firstName} {traveller.lastName}
                        </p>
                        <p className="text-xs text-gray-500 capitalize">
                          {traveller.type} • DOB: {new Date(traveller.dateOfBirth).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No passenger details available</p>
              )}
            </div>
          </div>

          {/* Contact Information */}
          <div className="mb-6">
            <h3 className="text-md font-semibold text-gray-900 mb-3">Contact Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Mail className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="font-medium text-gray-900">{bookingData?.deliveryEmail || 'N/A'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Phone className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="font-medium text-gray-900">{bookingData?.deliveryPhone || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Summary */}
          <div>
            <h3 className="text-md font-semibold text-gray-900 mb-3">Payment Summary</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Base Fare</span>
                <span className="font-medium">
                  ₹{(bookingData?.totalAmount ? bookingData.totalAmount * 0.85 : 0).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Taxes & Fees</span>
                <span className="font-medium">
                  ₹{(bookingData?.totalAmount ? bookingData.totalAmount * 0.15 : 0).toFixed(2)}
                </span>
              </div>
              <div className="border-t border-gray-200 my-2 pt-2 flex justify-between font-bold">
                <span>Total Amount</span>
                <span className="text-blue-600">₹{bookingData?.totalAmount?.toFixed(2) || '0.00'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={handleDownloadReceipt}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
          >
            <Download className="w-5 h-5" />
            Download Receipt
          </button>
          <button
            onClick={handleGoHome}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            <Home className="w-5 h-5" />
            Go to Home
          </button>
        </div>

        {/* Additional Information */}
        <div className="mt-8 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <p className="text-sm text-yellow-800 flex items-start gap-2">
            <span className="font-bold">📌</span>
            <span>
              Please carry a valid government ID proof (Aadhar, Passport, or Driver's License) 
              for all passengers during check-in. Web check-in will be available 48 hours before departure.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}