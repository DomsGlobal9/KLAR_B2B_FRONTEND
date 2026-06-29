import { useEffect, useState, useMemo, useRef } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  FaStar,
  FaCheckCircle,
  FaDownload,
  FaEnvelope,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaInfoCircle,
} from 'react-icons/fa';
import MainNavbar from '../../components/layout/Navbar/MainNavbar';
import { formatRateComments, formatHotelImageUrl } from '@/utils/hotelUtils';
import jsPDF from 'jspdf';
import { toPng } from 'html-to-image';
import { VoucherTemplate, InvoiceTemplate } from './HotelPdfTemplates';
import { getHotelBookingDetails } from '@/features/hotels/services/hotelBookingService';

const convertToINR = (amount: number, fromCurrency: string = 'INR'): number => {
  if (fromCurrency === 'INR') return amount;
  const rates: { [key: string]: number } = {
    'USD': 83.5,
    'EUR': 90.2,
    'GBP': 105.5,
    'AED': 22.7,
    'THB': 2.3,
    'SGD': 61.5,
    'QAR': 22.9,
    'OMR': 216.8,
    'SAR': 22.3,
    'KWD': 272.5,
    'BHD': 221.4,
  };
  return amount * (rates[fromCurrency] || 1);
};

const HotelBookingConfirmed = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParamsUrl] = useSearchParams();
  const state = (location.state as any) || {};
  const [bookingData, setBookingData] = useState<any>(state);
  const [isLoading, setIsLoading] = useState(!state.bookingDetails && !!searchParamsUrl.get('bookingId'));
  const [error, setError] = useState<string | null>(null);
  const [bookingStatus, setBookingStatus] = useState<string>(state.status || 'PENDING');
  const [retryCount, setRetryCount] = useState(0);

  const {
    name,
    address,
    starRating,
    rating,
    images,
    city,
    selectedRoom,
    selectedRooms,
    searchParams,
    bookingDetails,
    traveler,
    pricingBreakdown,
    totalAmount,
    selectedRequests = [],
    specialRequests = [],
    customRemark = '',
    rateComments: stateRateComments = '',
  } = bookingData || {};

  const voucherRef = useRef<HTMLDivElement>(null);
  const invoiceRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const roomsToBook: any[] = (selectedRooms && selectedRooms.length > 0)
    ? selectedRooms
    : (selectedRoom ? [selectedRoom] : []);
  const isMultiRoom = roomsToBook.length > 1;

  const effectiveRateComments =
    roomsToBook.find((r: any) => r?.rateComments)?.rateComments ||
    selectedRoom?.rateComments ||
    stateRateComments ||
    '';

  // Move debug log into useEffect to prevent loop/noise
  useEffect(() => {
    if (bookingData && Object.keys(bookingData).length > 0) {
      console.log('[DEBUG] Confirmation State updated:', { 
        hasDetails: !!bookingData.bookingDetails,
        rooms: roomsToBook.length,
        effectiveRateComments 
      });
    }
  }, [bookingData, roomsToBook.length, effectiveRateComments]);

  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes

  // Refresh Status effect - runs on load and every poll tick
  const bookingIdFromUrl = searchParamsUrl.get('bookingId');
  useEffect(() => {
    const refreshData = async () => {
      // Refresh if details are missing OR if status is PENDING (polling)
      const needsData = !bookingData?.bookingDetails || bookingStatus === 'PENDING';
      
      if (needsData && bookingIdFromUrl && bookingIdFromUrl !== 'undefined') {
        // Show indicator on first load only
        if (!bookingData?.bookingDetails) setIsLoading(true);
        
        try {
          console.log(`[TripJack Polling] Fetching latest status... Attempt ${retryCount}`);
          const data = await getHotelBookingDetails(bookingIdFromUrl);
          if (data) {
            setBookingData({
              name: data.hotelName,
              address: data.hotelAddress || 
                       data.tripJackResponse?.hotelAddress || 
                       data.rateGainResponse?.HotelReservation?.HotelAddress || '',
              city: data.city || 
                    data.tripJackResponse?.city || 
                    data.rateGainResponse?.HotelReservation?.City || '',
              images: data.images && data.images.length > 0 ? data.images : [data.hotelImage].filter(Boolean),
              starRating: data.starRating,
              rating: data.starRating,
              checkIn: data.checkIn,
              checkOut: data.checkOut,
              totalAmount: data.totalAmount,
              status: data.status,
              bookingDetails: {
                ConfirmationNumber: data.confirmationNumber,
                ReservationId: data.reservationId,
                status: data.status,
              },
              searchParams: {
                checkIn: (data.checkIn as any)?.toString()?.split('T')[0] || '',
                checkOut: (data.checkOut as any)?.toString()?.split('T')[0] || '',
              },
              selectedRoom: data.rooms?.[0] || {},
              selectedRooms: data.rooms || [],
              traveler: {
                title: data.tripJackRequest?.roomTravellerInfo?.[0]?.travellerInfo?.[0]?.ti || '',
                firstName: data.tripJackRequest?.roomTravellerInfo?.[0]?.travellerInfo?.[0]?.fN || data.guestName?.split(' ')[0],
                lastName: data.tripJackRequest?.roomTravellerInfo?.[0]?.travellerInfo?.[0]?.lN || data.guestName?.split(' ').slice(1).join(' '),
                email: data.tripJackRequest?.deliveryInfo?.emails?.[0] || '',
                mobile: data.tripJackRequest?.deliveryInfo?.contacts?.[0] || '',
              },
              pricingBreakdown: {
                baseFare: data.totalAmount || 0,
                taxesFees: 0,
                totalAmount: data.totalAmount || 0
              }
            });
            
            if (data.status !== bookingStatus) {
              console.log(`[TripJack Polling] Status changed: ${bookingStatus} -> ${data.status}`);
              setBookingStatus(data.status);
            }
          }
        } catch (err: any) {
          console.error('Failed to refresh booking status:', err);
          if (!bookingData?.bookingDetails) setError('Failed to load booking details');
        } finally {
          setIsLoading(false);
        }
      }
    };
    refreshData();
  }, [bookingIdFromUrl, retryCount]); // retryCount triggers re-fetch

  // Polling effect for PENDING bookings
  useEffect(() => {
    let pollInterval: NodeJS.Timeout | undefined;
    
    // Stop polling if we reach any terminal state or max attempts
    const isTerminal = ['CONFIRMED', 'HELD', 'FAILED', 'SUCCESS', 'ON_HOLD', 'ABORTED'].includes(bookingStatus);

    if (!isTerminal && !error && retryCount < 36) {
      pollInterval = setInterval(() => {
        setRetryCount(prev => prev + 1);
      }, 5000);
    }
    
    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [bookingStatus, error, bookingIdFromUrl]); 

  // Handle browser back button
  useEffect(() => {
    const handlePopState = () => {
      navigate('/dashboard', { replace: true });
    };
    window.addEventListener('popstate', handlePopState);
    window.history.pushState(null, '', window.location.href);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [navigate]);

  // Auto-redirect Timer - stabilized to avoid render phase updates
  useEffect(() => {
    if (bookingStatus !== 'CONFIRMED') return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [bookingStatus]);

  useEffect(() => {
    if (bookingStatus === 'CONFIRMED' && timeLeft === 0) {
      navigate('/dashboard');
    }
  }, [timeLeft, bookingStatus, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <MainNavbar activeService="hotels" />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-[#2c3e91] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Fetching booking details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || (!location.state && !bookingData?.bookingDetails)) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <MainNavbar activeService="hotels" />
        <div className="flex-grow flex items-center justify-center p-4">
          <div className="text-center max-w-sm w-full bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaInfoCircle className="text-red-500 text-3xl" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Not Found</h2>
            <p className="text-gray-600 mb-8">{error || 'We couldn\'t find the booking information you were looking for.'}</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full bg-[#1e1e6e] text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-900 transition-all active:scale-95"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const bookingId = 
      bookingDetails?.ConfirmationNumber || 
      bookingDetails?.booking?.confirmationNumber || 
      bookingDetails?.bookingId ||
      bookingData?.confirmationNumber || // From hydration
      'BK-' + Date.now().toString().slice(-8);

  const supplierRef = 
      bookingDetails?.ReservationId || 
      bookingDetails?.booking?.reservationId || 
      bookingDetails?.supplierReference ||
      bookingData?.reservationId || // From hydration
      'SUP-' + (bookingId !== 'BK-' ? bookingId.split('-').pop() : Math.random().toString(36).substring(7).toUpperCase());

  // Derived prices — use backend enriched pricing if available, fallback to raw fields
  const pricingData = pricingBreakdown || selectedRoom?.pricing || {};
  const baseFare = pricingData.basePrice ?? pricingData.baseFare ?? selectedRoom?.price ?? 0;
  const taxesFees = pricingData.taxesIncluded ? 0 : (pricingData.taxes ?? pricingData.taxesFees ?? selectedRoom?.taxes ?? 0);
  const totalPaid = pricingData.finalTotalPrice ?? pricingData.totalAmount ?? totalAmount ?? baseFare;

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const formatCancellationDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  };

  const handleDownload = async (type: 'Voucher' | 'GST_Invoice') => {
    const targetRef = type === 'Voucher' ? voucherRef : invoiceRef;
    if (!targetRef.current) return;
    try {
      setIsDownloading(true);
      const dataUrl = await toPng(targetRef.current, { cacheBust: true });
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const imgProps = pdf.getImageProperties(dataUrl);
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Klar_${type}_${bookingId}.pdf`);
    } catch (error: any) {
      console.error(`Failed to download ${type}:`, error);
      alert(`Failed to download ${type}. Please try again.`);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <MainNavbar activeService="hotels" />
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className={`rounded-lg p-6 mb-6 text-center border ${
          (bookingStatus === 'CONFIRMED' || bookingStatus === 'SUCCESS') ? 'bg-gradient-to-r from-green-50 to-green-100 border-green-200' :
          (bookingStatus === 'HELD' || bookingStatus === 'ON_HOLD') ? 'bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200' :
          (bookingStatus === 'FAILED' || bookingStatus === 'ABORTED') ? 'bg-gradient-to-r from-red-50 to-red-100 border-red-200' :
          'bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200'
        }`}>
          {(bookingStatus === 'CONFIRMED' || bookingStatus === 'SUCCESS' || bookingStatus === 'HELD' || bookingStatus === 'ON_HOLD') ? (
            <FaCheckCircle className={(bookingStatus === 'CONFIRMED' || bookingStatus === 'SUCCESS') ? "text-green-600 text-5xl mx-auto mb-3" : "text-yellow-600 text-5xl mx-auto mb-3"} />
          ) : (bookingStatus === 'FAILED' || bookingStatus === 'ABORTED') ? (
            <FaInfoCircle className="text-red-600 text-5xl mx-auto mb-3" />
          ) : (
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          )}
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {(bookingStatus === 'CONFIRMED' || bookingStatus === 'SUCCESS') ? 'Booking Confirmed!' : 
             (bookingStatus === 'HELD' || bookingStatus === 'ON_HOLD') ? 'Booking Held (Awaiting Payment)' :
             (bookingStatus === 'FAILED' || bookingStatus === 'ABORTED') ? 'Booking Failed' : 
             'Booking in Progress...'}
          </h1>
          <p className="text-gray-600 text-sm mb-3">
            {(bookingStatus === 'CONFIRMED' || bookingStatus === 'SUCCESS') ? 'Your hotel reservation has been successfully completed' :
             (bookingStatus === 'HELD' || bookingStatus === 'ON_HOLD') ? 'Your room is reserved. Please complete payment within the hold period to avoid cancellation.' :
             (bookingStatus === 'FAILED' || bookingStatus === 'ABORTED') ? 'We were unable to complete your booking. Please contact support.' :
             'We are finalising your booking with the hotel. This may take a few moments.'}
          </p>
          <div className="flex justify-center flex-wrap gap-4 md:gap-6 text-sm mb-4">
            <span className="text-gray-700"><span className="font-semibold">Confirmation #:</span> {bookingId}</span>
            <span className="text-gray-700"><span className="font-semibold">Supplier Ref:</span> {supplierRef}</span>
          </div>
          {(bookingStatus === 'CONFIRMED' || bookingStatus === 'SUCCESS') && (
            <p className="text-xs text-blue-600 font-medium mb-4 animate-pulse">
              Redirecting to dashboard in {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')} mins
            </p>
          )}
          {bookingStatus === 'PENDING' && (
            <p className="text-xs text-blue-600 font-medium mb-4">
              Refreshing status... (Attempt {retryCount}/36)
            </p>
          )}
          <div className="flex justify-center flex-wrap gap-3">
            {(bookingStatus === 'CONFIRMED' || bookingStatus === 'SUCCESS') && (
              <>
                <button onClick={() => handleDownload('Voucher')} disabled={isDownloading} className={`bg-[#2c3e91] text-white px-6 py-2.5 rounded flex items-center gap-2 transition-colors text-sm font-semibold ${isDownloading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#1e1e6e]'}`}>
                  <FaDownload /> {isDownloading ? 'Generating PDF...' : 'Download Voucher'}
                </button>
                <button onClick={() => handleDownload('GST_Invoice')} disabled={isDownloading} className={`bg-black text-white px-6 py-2.5 rounded flex items-center gap-2 transition-colors text-sm font-semibold ${isDownloading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-gray-800'}`}>
                  <FaDownload /> Download GST Invoice
                </button>
              </>
            )}
            {(bookingStatus === 'FAILED' || bookingStatus === 'ABORTED') && (
              <button 
                onClick={() => navigate('/hotels/search')} 
                className="bg-[#2c3e91] text-white px-6 py-2.5 rounded flex items-center gap-2 hover:bg-[#1e1e6e] transition-colors text-sm font-semibold"
              >
                Back to Search
              </button>
            )}
            <button className="bg-white text-gray-700 px-6 py-2.5 rounded flex items-center gap-2 border-2 border-gray-300 hover:border-gray-400 transition-colors text-sm font-semibold">
              <FaEnvelope /> Contact Support
            </button>
          </div>
        </div>

        <div style={{ position: 'absolute', top: '-10000px', left: '-10000px' }}>
          <div ref={voucherRef}>
            <VoucherTemplate hotel={{ name, address, city, images, starRating, rating }} booking={{ id: bookingId, supplierRef }} rooms={roomsToBook} search={searchParams} traveler={traveler} prices={{ base: baseFare, taxes: taxesFees, total: totalPaid }} pricingBreakdown={pricingBreakdown} />
          </div>
          <div ref={invoiceRef}>
            <InvoiceTemplate hotel={{ name, address, city, images, starRating, rating }} booking={{ id: bookingId, supplierRef }} rooms={roomsToBook} search={searchParams} traveler={traveler} prices={{ base: baseFare, taxes: taxesFees, total: totalPaid }} pricingBreakdown={pricingBreakdown} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 bg-gray-50 p-2 rounded-lg">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
              <h2 className="font-bold text-gray-900 mb-4">Hotel Details</h2>
              <div className="flex gap-4 mb-4">
                <img src={formatHotelImageUrl(images?.[0])} alt={name} className="w-24 h-24 rounded object-cover" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold">{name}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-semibold uppercase ${
                      (bookingStatus === 'CONFIRMED' || bookingStatus === 'SUCCESS') ? 'bg-green-600 text-white' :
                      (bookingStatus === 'HELD' || bookingStatus === 'ON_HOLD') ? 'bg-yellow-500 text-white' :
                      (bookingStatus === 'FAILED' || bookingStatus === 'ABORTED') ? 'bg-red-600 text-white' :
                      'bg-blue-600 text-white animate-pulse'
                    }`}>
                      {bookingStatus}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mb-2">
                    {[...Array(Math.min(starRating || rating || 3, 5))].map((_, i) => (
                      <FaStar key={i} className="text-yellow-400 text-xs" />
                    ))}
                  </div>
                  <div className="flex items-center text-xs text-gray-600 mb-1">
                    <FaMapMarkerAlt className="text-red-500 mr-1" />
                    <span>{address}</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-600">
                    <FaCalendarAlt className="text-gray-400 mr-1" />
                    <span>{city}</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-gray-50 p-3 rounded">
                  <div className="flex items-center gap-2 mb-1"><FaCalendarAlt className="text-gray-500 text-xs" /><span className="text-xs text-gray-500 uppercase font-bold tracking-tighter">Check-in</span></div>
                  <p className="font-bold text-sm">{formatDate(searchParams?.checkIn)}</p>
                  <p className="text-xs text-gray-500">{selectedRoom?.checkInTime || 'After 2:00 PM'}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <div className="flex items-center gap-2 mb-1"><FaCalendarAlt className="text-gray-500 text-xs" /><span className="text-xs text-gray-500 uppercase font-bold tracking-tighter">Check-out</span></div>
                  <p className="font-bold text-sm">{formatDate(searchParams?.checkOut)}</p>
                  <p className="text-xs text-gray-500">{selectedRoom?.checkOutTime || 'Before 11:00 AM'}</p>
                </div>
              </div>
              <div className="border-t border-gray-200 pt-4">
                <h4 className="font-bold text-sm mb-4 text-gray-400 uppercase tracking-wide">Room Details {isMultiRoom && `(${roomsToBook.length} Rooms)`}</h4>
                <div className="space-y-4">
                  {roomsToBook.map((room, idx) => {
                    const searchRoom = searchParams?.rooms?.[idx] || searchParams?.rooms?.[0] || {};
                    const displayAdults = searchRoom.Adults || room.adults || 1;
                    const displayChildren = searchRoom.Children ?? room.children ?? 0;
                    return (
                    <div key={idx} className={`${isMultiRoom ? 'p-3 bg-gray-50 border border-gray-100 rounded-lg' : ''}`}>
                      {isMultiRoom && <p className="text-[10px] font-bold text-[#1e1e6e] uppercase tracking-wider mb-2">Room {idx + 1}</p>}
                      <p className="text-base font-bold text-gray-900">{room?.title || room?.roomName || 'Standard Room'}</p>
                      <p className="text-xs text-gray-600 mt-1">{room?.boardName || ''} { (room?.boardName) ? '•' : '' } {displayAdults} Adult{displayAdults > 1 ? 's' : ''} {displayChildren ? `, ${displayChildren} Child${displayChildren > 1 ? 'ren' : ''}` : ''}</p>
                      {room?.rateComments && <div className="mt-3 p-2 bg-blue-50 border border-blue-100 rounded text-[11px] text-blue-800 italic"><strong>Tariff Note:</strong> {room.rateComments}</div>}
                    </div>
                  )})}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
              <h2 className="font-bold text-gray-900 mb-4">Payment Summary</h2>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between"><span className="text-gray-600">Base Room Rate</span><span className="font-medium">INR {Number(baseFare).toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Taxes & Fees</span><span className="font-medium">{pricingData.taxesIncluded ? 'Included' : `INR ${Number(taxesFees).toLocaleString()}`}</span></div>
                {pricingData.markupAmount > 0 && <div className="flex justify-between"><span className="text-gray-600">Markup</span><span className="font-medium text-green-600">INR {Number(pricingData.markupAmount).toLocaleString()}</span></div>}
                {pricingBreakdown?.agentCommission > 0 && <div className="flex justify-between"><span className="text-gray-600">Agent Commission</span><span className="font-medium text-blue-600">INR {pricingBreakdown.agentCommission.toLocaleString()}</span></div>}
              </div>
              <div className="border-t border-gray-200 pt-3 flex flex-col gap-2">
                <div className="flex justify-between items-center"><span className="font-bold text-lg text-gray-800">Total Amount Paid</span><span className="font-black text-2xl text-blue-700 font-mono">INR {Math.round(totalAmount || totalPaid).toLocaleString()}</span></div>
              </div>
            </div>

            {(selectedRequests.length > 0 || customRemark) && (
              <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                <h2 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">Special Requests & Remarks</h2>
                <div className="space-y-4">
                  {selectedRequests.length > 0 && (
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase font-bold mb-2">Selected Options</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedRequests.map((code: string) => {
                          const req = specialRequests.find((r: any) => r.code === code || r.code === Number(code));
                          return <span key={code} className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-100 font-medium">{req?.specialrequest || req?.name || code}</span>;
                        })}
                      </div>
                    </div>
                  )}
                  {customRemark && (
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Custom Remark</p>
                      <div className="bg-yellow-50 border border-yellow-100 p-3 rounded text-sm text-yellow-800 italic">"{customRemark}"</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="bg-blue-50/50 rounded-lg p-5 border border-blue-100/50 shadow-inner">
              <h2 className="font-bold text-[#1e1e6e] mb-3 text-sm uppercase tracking-wide">Standard Procedures</h2>
              <ul className="space-y-3 text-[13px] text-gray-600">
                <li className="flex gap-3"><span className="w-1.5 h-1.5 bg-gray-300 rounded-full mt-1.5 shrink-0"></span><span>Please carry a valid government-issued ID (Passport/Aadhar) for check-in.</span></li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            {/* Guest Information – Figma spec */}
            <div
              style={{
                width: '100%',
                maxWidth: '428px',
                minHeight: '188px',
                gap: '16px',
                display: 'flex',
                flexDirection: 'column',
                opacity: 1,
                boxSizing: 'border-box',
              }}
              className="bg-white rounded-lg shadow-sm p-5 border border-gray-200"
            >
              {/* Title – Figma: Inter Bold 16px/20px 1.4px letter-spacing uppercase #000000 */}
              <h2
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 700,
                  fontStyle: 'normal',
                  fontSize: 'clamp(13px, 1.67vw, 16px)',
                  lineHeight: '20px',
                  letterSpacing: '1.4px',
                  verticalAlign: 'middle',
                  textTransform: 'uppercase',
                  color: '#000000',
                  opacity: 1,
                  margin: 0,
                }}
              >
                Guest Information
              </h2>

              {/* Profile row: icon + name + travel id */}
              <div className="flex items-center gap-3">
                {/* Profile icon – Figma: 56×56 rounded-full #D5E4F8 */}
                <div
                  style={{
                    width: 'clamp(44px, 5.83vw, 56px)',
                    height: 'clamp(44px, 5.83vw, 56px)',
                    borderRadius: '9999px',
                    background: '#D5E4F8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    opacity: 1,
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" style={{ width: '60%', height: '60%' }}>
                    <circle cx="12" cy="8" r="4" fill="#5B8DB8" />
                    <path d="M4 20c0-4 3.582-7 8-7s8 3 8 7" stroke="#5B8DB8" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>

                {/* Name + travel id */}
                <div className="min-w-0 flex-1">
                  {/* Guest name – Figma: Inter Bold 14px/28px #05142E, 150×28 */}
                  <p
                    className="truncate"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 700,
                      fontStyle: 'normal',
                      fontSize: 'clamp(12px, 1.46vw, 14px)',
                      lineHeight: '28px',
                      letterSpacing: '0px',
                      verticalAlign: 'middle',
                      color: '#05142E',
                      opacity: 1,
                      maxWidth: '150px',
                    }}
                  >
                    {traveler?.title} {traveler?.firstName} {traveler?.lastName}
                  </p>
                  {/* Guest travel id (email) – Figma: Inter 400 14px/20px #45474D, 233.8×20 */}
                  <p
                    className="truncate"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 400,
                      fontStyle: 'normal',
                      fontSize: 'clamp(11px, 1.46vw, 14px)',
                      lineHeight: '20px',
                      letterSpacing: '0px',
                      verticalAlign: 'middle',
                      color: '#45474D',
                      opacity: 1,
                      maxWidth: '233.8px',
                    }}
                  >
                    {traveler?.email || '—'}
                  </p>
                </div>
              </div>

              {/* Phone + Passport row */}
              <div className="flex flex-wrap gap-x-6 gap-y-3">
                {/* Phone */}
                <div className="flex flex-col gap-0.5 min-w-0">
                  {/* Label – Figma: Inter Bold 11px/16.5px -0.55px uppercase #45474D, 36.14×17 */}
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 700,
                      fontStyle: 'normal',
                      fontSize: 'clamp(9px, 1.15vw, 11px)',
                      lineHeight: '16.5px',
                      letterSpacing: '-0.55px',
                      verticalAlign: 'middle',
                      textTransform: 'uppercase',
                      color: '#45474D',
                      opacity: 1,
                    }}
                  >
                    Phone
                  </span>
                  {/* Value – Figma: Inter Medium 14px/20px #05142E, 206×20 */}
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 500,
                      fontStyle: 'normal',
                      fontSize: 'clamp(11px, 1.46vw, 14px)',
                      lineHeight: '20px',
                      letterSpacing: '0px',
                      verticalAlign: 'middle',
                      color: '#05142E',
                      opacity: 1,
                      maxWidth: '206px',
                    }}
                  >
                    {traveler?.mobile || '—'}
                  </span>
                </div>

                {/* Passport Ref */}
                <div className="flex flex-col gap-0.5 min-w-0">
                  {/* Label – same spec as Phone label */}
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 700,
                      fontStyle: 'normal',
                      fontSize: 'clamp(9px, 1.15vw, 11px)',
                      lineHeight: '16.5px',
                      letterSpacing: '-0.55px',
                      verticalAlign: 'middle',
                      textTransform: 'uppercase',
                      color: '#45474D',
                      opacity: 1,
                    }}
                  >
                    Passport Ref
                  </span>
                  {/* Value – same spec as Phone value */}
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 500,
                      fontStyle: 'normal',
                      fontSize: 'clamp(11px, 1.46vw, 14px)',
                      lineHeight: '20px',
                      letterSpacing: '0px',
                      verticalAlign: 'middle',
                      color: '#05142E',
                      opacity: 1,
                      maxWidth: '206px',
                    }}
                  >
                    {(traveler as any)?.passport || (traveler as any)?.passportNumber || '—'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
              <h2 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">Cancellation Policy</h2>
              <div className="space-y-4 text-xs">
                {roomsToBook[0]?.cancellationPolicies && roomsToBook[0].cancellationPolicies.length > 0 ? (
                  roomsToBook[0].cancellationPolicies.map((p: any, i: number) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full mt-1 shrink-0 ${parseFloat(p.amount) === 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      <div><p className="font-bold text-gray-900">{formatCancellationDate(p.from)} onwards</p><p className="text-gray-500 leading-relaxed">Penalty: {p.amount}{!p.amount.toString().includes('%') ? ' ' + (p.currency || 'INR') : ''}</p></div>
                    </div>
                  ))
                ) : (
                  <div className="flex items-start gap-3"><div className="w-2 h-2 rounded-full bg-red-500 mt-1 shrink-0"></div><div><p className="font-bold text-gray-900">Non-Refundable</p><p className="text-gray-500 leading-relaxed">This booking is non-refundable as per hotel policies.</p></div></div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-4 justify-center">
          <button onClick={() => navigate('/my-bookings')} className="bg-[#2c3e91] text-white px-8 py-3 rounded-lg font-bold hover:bg-[#1e1e6e] transition-all shadow-md active:scale-95">View My Bookings</button>
          <button onClick={() => navigate('/dashboard')} className="bg-white text-gray-700 px-8 py-3 rounded-lg font-bold border-2 border-gray-300 hover:border-gray-400 transition-all shadow-sm active:scale-95">Back to Dashboard</button>
        </div>
      </div>
    </div>
  );
};

export default HotelBookingConfirmed;
