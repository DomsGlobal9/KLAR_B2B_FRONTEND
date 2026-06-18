import GuestInformation from '../components/BookingConfirmation/GuestInformation';
import FlightDetails from '../components/BookingConfirmation/FlightDetails';
import PriceInformation from '../components/BookingConfirmation/PriceInformation';
import BookingActions from '../components/BookingConfirmation/BookingActions';
import Success from '../../public/logo/book.png';
import { useState, useEffect } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import PriceCard from '@/components/BookingConfirmation/PriceCard';
import { getFlightBookingsByBookingId, getFlightBookingsByBookingIdFromTripjack } from '../api/flightService.api'; 

export default function BookingConfirmation() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  
  // Get bookingId from URL params or state
  const bookingId = searchParams.get('bookingId') || location.state?.bookingId;
  
  const [bookingData, setBookingData] = useState<any>(null);
  const [tripjackData, setTripjackData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('🔍 URL Search Params:', searchParams.toString());
    console.log('🔍 Location State:', location.state);
    console.log('🔍 Booking ID from URL:', searchParams.get('bookingId'));
    console.log('🔍 Booking ID from state:', location.state?.bookingId);
    console.log('🔍 Final Booking ID:', bookingId);

    if (!bookingId) {
      console.error('❌ No booking ID found in URL or state');
      setError('No booking ID found. Please provide a valid booking ID.');
      setLoading(false);
      return;
    }

    const fetchBookingData = async () => {
      try {
        console.log('🚀 Fetching booking data for ID:', bookingId);
        
        // Call both APIs in parallel
        const [localBooking, tripjackBooking] = await Promise.all([
          getFlightBookingsByBookingId(bookingId),
          getFlightBookingsByBookingIdFromTripjack(bookingId)
        ]);

        console.log('✅ Local Booking Data:', localBooking);
        console.log('✅ Tripjack Booking Data:', tripjackBooking);

        setBookingData(localBooking);
        setTripjackData(tripjackBooking);
        setLoading(false);
      } catch (err: any) {
        console.error('❌ Error fetching booking data:', err);
        console.error('❌ Error response:', err?.response);
        console.error('❌ Error message:', err?.message);
        setError(err?.message || 'Failed to fetch booking details');
        setLoading(false);
      }
    };

    fetchBookingData();
  }, [bookingId, searchParams, location.state]);

  // Helper functions for formatting
  const formatDate = (dateString: string | number | Date) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (dateString: string | number | Date) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // Handle loading and error states
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-red-600 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Booking</h2>
          <p className="text-gray-600">{error}</p>
          <p className="text-sm text-gray-400 mt-2">Booking ID: {bookingId || 'Not provided'}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Get data from tripjack response (which has the full structure)
  const tripjackResponse = tripjackData?.data;
  const localResponse = bookingData?.data;
  
  // Extract trip information from tripjack response
  const tripInfo = tripjackResponse?.itemInfos?.AIR?.TripInformation?.[0];
  const segmentInfo = tripInfo?.SegmentInformation?.[0];
  const travellerInfo = tripjackResponse?.itemInfos?.AIR?.TravellerInformation?.[0];
  const totalPriceInfo = tripjackResponse?.itemInfos?.AIR?.totalPriceInfo;
  const fareDetails = totalPriceInfo?.totalFareDetail?.FareComponents;
  const additionalFare = fareDetails?.AdditionalFareComponents?.TotalAdditionalFare || {};

  console.log('✈️ Segment Info:', segmentInfo);
  console.log('💰 Fare Details:', fareDetails);
  console.log('👤 Traveller Info:', travellerInfo);

  // Prepare flight data
  const flightData = {
    from: segmentInfo?.DepartureAirport?.city || 'N/A',
    to: segmentInfo?.ArrivalAirport?.city || 'N/A',
    airline: segmentInfo?.FlightDetails?.AirlineInfo?.AirlineName || 'N/A',
    flightNo: `${segmentInfo?.FlightDetails?.AirlineInfo?.SSRCode || ''} ${segmentInfo?.FlightDetails?.FirstName || ''}`,
    class: segmentInfo?.CabinClass || 'ECONOMY',
    date: formatDate(segmentInfo?.DepartureTime),
    departure: formatTime(segmentInfo?.DepartureTime),
    departureDate: formatDate(segmentInfo?.DepartureTime),
    arrival: formatTime(segmentInfo?.ArrivalTime),
    arrivalDate: formatDate(segmentInfo?.ArrivalTime),
    baggage: travellerInfo?.FareDetails?.BaggageInfo?.CheckInBaggage || '15 Kg',
    adult: `Adult x 1`
  };

  // Prepare guest data from local response
  const localData = localResponse || {};
  const guestData = {
    name: localData?.travellers?.[0]?.firstName 
      ? `${localData.travellers[0].firstName} ${localData.travellers[0].lastName || ''}` 
      : travellerInfo?.FirstName 
        ? `${travellerInfo.FirstName} ${travellerInfo.LastName || ''}`
        : 'Guest',
    email: localData?.email || tripjackResponse?.order?.DeliveryInformation?.Emails?.[0] || 'guest@email.com',
    phone: localData?.phone || tripjackResponse?.order?.DeliveryInformation?.Contacts?.[0] || 'Not provided',
    employeeId: localData?.userInfo?.id || 'Not provided'
  };

  // Prepare pricing data
  const pricingData = {
    baseFare: fareDetails?.BaseFare || 0,
    taxes: additionalFare?.OtherTaxes || 0,
    commission: localData?.markupPrice || 0,
    commissionTDS: 0,
    total: fareDetails?.TotalFare || localData?.totalPrice || 0
  };

  // Calculate commission rate (percentage)
  const commissionRate = pricingData.total > 0 
    ? Math.round((pricingData.commission / pricingData.total) * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Page Header */}
        <div className="mb-8 text-center bg-green-50 rounded-2xl p-8 border border-green-100">
          <div className="flex justify-center mb-4">
            <img
              src={Success}
              alt="Success"
              className="w-20 h-20 object-contain"
            />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
            Booking Confirmed!
          </h1>
          <p className="text-gray-600 text-lg">
            Thank you for your booking! Your trip is confirmed.
          </p>
          {bookingId && (
            <p className="text-sm text-gray-500 mt-2">
              Booking ID: <span className="font-semibold">{bookingId}</span>
            </p>
          )}
        </div>

        <div>
          <BookingActions />
        </div>

        <div className="h-8"></div>

        {/* Background Decorative Elements */}
        <div className="fixed top-0 left-0 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="fixed top-0 right-0 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="fixed bottom-0 left-0 w-96 h-96 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Main Details */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="p-6 space-y-6">
                <FlightDetails flight={flightData} />
              </div>
              <div>
                <PriceInformation pricing={pricingData} />
              </div>
            </div>
          </div>

          {/* Right Column - Guest Information and Price Card */}
          <div className="space-y-6">
            {/* Guest Information Card */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="p-6 space-y-6">
                <GuestInformation guest={guestData} />
              </div>
            </div>

            {/* Price Card - Separate card below with markup price */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="p-6">
                <PriceCard 
                  price={pricingData.commission} 
                  currency="₹"
                  commissionRate={commissionRate}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Additional Page Footer Information */}
        <div className="mt-8 bg-[#BEDBFF] rounded-2xl shadow-lg p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Important Notes</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Please arrive 2 hours before departure</li>
                <li>• Carry valid ID proof</li>
                <li>• Check-in closes 45 minutes before departure</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}