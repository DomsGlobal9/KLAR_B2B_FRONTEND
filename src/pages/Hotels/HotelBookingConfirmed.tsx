import { useEffect, useState, useMemo, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  FaStar,
  FaCheckCircle,
  FaDownload,
  FaEnvelope,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaInfoCircle,
} from 'react-icons/fa';
import Header from '../../components/Header';
import { formatRateComments, formatHotelImageUrl } from '@/utils/hotelUtils';
import jsPDF from 'jspdf';
import { toPng } from 'html-to-image';
import { VoucherTemplate, InvoiceTemplate } from './HotelPdfTemplates';

const convertToINR = (amount: number, fromCurrency: string = 'INR'): number => {
  if (fromCurrency === 'INR') return amount;
  // Fallback conversion (ideally should use a real-time rate)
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
  } = location.state || {};

  const voucherRef = useRef<HTMLDivElement>(null);
  const invoiceRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const roomsToBook: any[] = (selectedRooms && selectedRooms.length > 0)
    ? selectedRooms
    : (selectedRoom ? [selectedRoom] : []);
  const isMultiRoom = roomsToBook.length > 1;

  // Determine best available rateComments: from rooms, from single room, from hotel-level state
  const effectiveRateComments = 
    roomsToBook.find((r: any) => r?.rateComments)?.rateComments ||
    selectedRoom?.rateComments ||
    stateRateComments ||
    '';

  console.log('[DEBUG] Confirmation rateComments:', { roomLevel: roomsToBook.map((r: any) => r?.rateComments), singleRoom: selectedRoom?.rateComments, stateLevel: stateRateComments, effective: effectiveRateComments });

  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes

  // Handle browser back button - redirect to dashboard
  useEffect(() => {
    const handlePopState = () => {
      navigate('/dashboard', { replace: true });
    };

    window.addEventListener('popstate', handlePopState);
    
    // Add an entry to the history stack so the first back button click triggers popstate
    window.history.pushState(null, '', window.location.href);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [navigate]);

  // Auto-redirect to dashboard after 2 minutes
  useEffect(() => {
    if (timeLeft === 0) {
      navigate('/dashboard');
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, navigate]);

  if (!location.state) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Header />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600 mb-4">No booking information found</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-[#1e1e6e] text-white px-6 py-2 rounded hover:bg-blue-900"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const bookingId = useMemo(
    () =>
      bookingDetails?.ConfirmationNumber ||
      bookingDetails?.booking?.confirmationNumber ||
      'BK-' + Date.now().toString().slice(-8),
    [bookingDetails],
  );
  const supplierRef = useMemo(
    () =>
      bookingDetails?.ReservationId ||
      bookingDetails?.booking?.reservationId ||
      'SUP-' + Math.random().toString(36).substring(7).toUpperCase(),
    [bookingDetails],
  );

  // Derived prices
  const baseFare = selectedRoom?.price || 0;
  const taxesDetails = useMemo(() => {
    let included = 0;
    let excluded = 0;
    if (selectedRoom?.taxesInfo?.taxes) {
      selectedRoom.taxesInfo.taxes.forEach((t: any) => {
        const amt = convertToINR(Number(t.amount), t.currency || 'INR');
        const isIncluded = t.included === true || t.included === 'true' || t.included === 1;
        if (isIncluded) included += amt;
        else excluded += amt;
      });
    } else {
      excluded = selectedRoom?.taxes || 0;
    }
    return { included, excluded };
  }, [selectedRoom]);

  const taxesFees = taxesDetails.excluded;
  const includedTaxes = taxesDetails.included;
  const totalPaid = totalAmount || baseFare + includedTaxes; // Total collected by us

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

      const dataUrl = await toPng(targetRef.current, {
        cacheBust: true,
      });

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const imgProps = pdf.getImageProperties(dataUrl);
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Klar_${type}_${bookingId}.pdf`);
    } catch (error: any) {
      console.error(`Failed to download ${type}:`, error);
      const errorMsg = error instanceof Error ? error.message : (typeof error === 'string' ? error : JSON.stringify(error));
      alert(`Failed to download ${type}. Error: ${errorMsg}. Please try again.`);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Success Banner */}
        <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-6 mb-6 text-center border border-green-200">
          <FaCheckCircle className="text-green-600 text-5xl mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
          <p className="text-gray-600 text-sm mb-3">
            Your hotel reservation has been successfully completed
          </p>
          <div className="flex justify-center flex-wrap gap-4 md:gap-6 text-sm mb-4">
            <span className="text-gray-700">
              <span className="font-semibold">Confirmation #:</span> {bookingId}
            </span>
            <span className="text-gray-700">
              <span className="font-semibold">Supplier Ref:</span> {supplierRef}
            </span>
          </div>

          <p className="text-xs text-blue-600 font-medium mb-4 animate-pulse">
            Redirecting to dashboard in {Math.floor(timeLeft / 60)}:
            {(timeLeft % 60).toString().padStart(2, '0')} mins
          </p>

          <div className="flex justify-center flex-wrap gap-3">
            <button
              onClick={() => handleDownload('Voucher')}
              disabled={isDownloading}
              className={`bg-[#2c3e91] text-white px-6 py-2.5 rounded flex items-center gap-2 transition-colors text-sm font-semibold ${isDownloading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#1e1e6e]'}`}
            >
              <FaDownload /> {isDownloading ? 'Generating PDF...' : 'Download Voucher'}
            </button>
            <button
              onClick={() => handleDownload('GST_Invoice')}
              disabled={isDownloading}
              className={`bg-black text-white px-6 py-2.5 rounded flex items-center gap-2 transition-colors text-sm font-semibold ${isDownloading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-gray-800'}`}
            >
              <FaDownload /> Download GST Invoice
            </button>
            <button className="bg-white text-gray-700 px-6 py-2.5 rounded flex items-center gap-2 border-2 border-gray-300 hover:border-gray-400 transition-colors text-sm font-semibold">
              <FaEnvelope /> Email Confirmation
            </button>
          </div>
        </div>

        {/* Hidden Templates for PDF Generation */}
        <div style={{ position: 'absolute', top: '-10000px', left: '-10000px' }}>
          <div ref={voucherRef}>
            <VoucherTemplate
              hotel={{ name, address, city, images, starRating, rating }}
              booking={{ id: bookingId, supplierRef }}
              rooms={roomsToBook}
              search={searchParams}
              traveler={traveler}
              prices={{ base: baseFare, taxes: taxesFees, total: totalPaid }}
              pricingBreakdown={pricingBreakdown}
            />
          </div>
          <div ref={invoiceRef}>
            <InvoiceTemplate
              hotel={{ name, address, city, images, starRating, rating }}
              booking={{ id: bookingId, supplierRef }}
              rooms={roomsToBook}
              search={searchParams}
              traveler={traveler}
              prices={{ base: baseFare, taxes: taxesFees, total: totalPaid }}
              pricingBreakdown={pricingBreakdown}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 bg-gray-50 p-2 rounded-lg">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hotel Details */}
            <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
              <h2 className="font-bold text-gray-900 mb-4">Hotel Details</h2>
              <div className="flex gap-4 mb-4">
                <img
                  src={
                    formatHotelImageUrl(images?.[0])
                  }
                  alt={name}
                  className="w-24 h-24 rounded object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold">{name}</h3>
                    <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded font-semibold uppercase">
                      Confirmed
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
                  <div className="flex items-center gap-2 mb-1">
                    <FaCalendarAlt className="text-gray-500 text-xs" />
                    <span className="text-xs text-gray-500 uppercase font-bold tracking-tighter">
                      Check-in
                    </span>
                  </div>
                  <p className="font-bold text-sm">{formatDate(searchParams?.checkIn)}</p>
                  <p className="text-xs text-gray-500">{selectedRoom?.checkInTime || 'After 2:00 PM'}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <div className="flex items-center gap-2 mb-1">
                    <FaCalendarAlt className="text-gray-500 text-xs" />
                    <span className="text-xs text-gray-500 uppercase font-bold tracking-tighter">
                      Check-out
                    </span>
                  </div>
                  <p className="font-bold text-sm">{formatDate(searchParams?.checkOut)}</p>
                  <p className="text-xs text-gray-500">{selectedRoom?.checkOutTime || 'Before 11:00 AM'}</p>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h4 className="font-bold text-sm mb-4 text-gray-400 uppercase tracking-wide">
                  Room Details {isMultiRoom && `(${roomsToBook.length} Rooms)`}
                </h4>

                <div className="space-y-4">
                  {roomsToBook.map((room, idx) => (
                    <div key={idx} className={`${isMultiRoom ? 'p-3 bg-gray-50 border border-gray-100 rounded-lg' : ''}`}>
                      {isMultiRoom && (
                        <p className="text-[10px] font-bold text-[#1e1e6e] uppercase tracking-wider mb-2">
                          Room {idx + 1}
                        </p>
                      )}
                      <p className="text-base font-bold text-gray-900">{room?.title || room?.roomName || 'Standard Room'}</p>
                      <p className="text-xs text-gray-600 mt-1">
                        {room?.boardName || 'Room Only'} • {room?.adults || 1} Adult{room?.adults > 1 ? 's' : ''}{' '}
                        {room?.children ? `, ${room.children} Child${room.children > 1 ? 'ren' : ''}` : ''}
                      </p>
                      {room?.rateComments && (
                        <div className="mt-3 p-2 bg-blue-50 border border-blue-100 rounded text-[11px] text-blue-800 italic">
                          <strong>Tariff Note:</strong> {room.rateComments}
                        </div>
                      )}
                      {room?.specialRequests && room.specialRequests.length > 0 && (
                        <div className="mt-2">
                          <p className="text-[9px] text-gray-400 uppercase font-bold mb-1">
                            Special Requests
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {room.specialRequests.map((req: any, i: number) => (
                              <span
                                key={i}
                                className="text-[9px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded border border-blue-100 font-medium"
                              >
                                {req.Code || req}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Payment Details */}
            <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
              <h2 className="font-bold text-gray-900 mb-4">Payment Summary</h2>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Base Room Rate</span>
                  <span className="font-medium">INR {pricingBreakdown?.baseFare?.toLocaleString() || baseFare.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Taxes & Fees</span>
                  <span className="font-medium">INR {pricingBreakdown?.taxesFees?.toLocaleString() || taxesFees.toLocaleString()}</span>
                </div>
                {pricingBreakdown?.adminMarkup > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Admin Markup</span>
                    <span className="font-medium">INR {pricingBreakdown.adminMarkup.toLocaleString()}</span>
                  </div>
                )}
                {pricingBreakdown?.agentCommission > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Agent Commission</span>
                    <span className="font-medium text-blue-600">INR {pricingBreakdown.agentCommission.toLocaleString()}</span>
                  </div>
                )}
              </div>
              <div className="border-t border-gray-200 pt-3 flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-lg text-gray-800">Total Amount Paid</span>
                  <span className="font-black text-2xl text-blue-700 font-mono">
                    INR {Math.round(totalAmount || totalPaid).toLocaleString()}
                  </span>
                </div>
                {taxesFees > 0 && (
                  <p className="text-[10px] text-orange-600 font-bold text-right italic leading-none">
                    * Taxes &amp; fees of INR {taxesFees.toLocaleString()} were collected on our website — nothing is payable at the hotel.
                  </p>
                )}
              </div>
              <div className="mt-4 flex items-center gap-2 text-[10px] text-gray-400 uppercase font-bold tracking-widest bg-gray-50 p-2 rounded justify-center border border-dashed border-gray-200">
                <span>Paid via Razorpay / Wallet</span>
              </div>
            </div>

            {/* Special Requests & Remarks */}
            {(selectedRequests.length > 0 || customRemark) && (
              <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                <h2 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">
                  Special Requests & Remarks
                </h2>
                <div className="space-y-4">
                  {selectedRequests.length > 0 && (
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase font-bold mb-2">Selected Options</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedRequests.map((code: string) => {
                          const req = specialRequests.find((r: any) => r.code === code || r.code === Number(code));
                          return (
                            <span
                              key={code}
                              className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-100 font-medium"
                            >
                              {req?.specialrequest || req?.name || code}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {customRemark && (
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Custom Remark</p>
                      <div className="bg-yellow-50 border border-yellow-100 p-3 rounded text-sm text-yellow-800 italic">
                        "{customRemark}"
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Standard Procedures & Important Notes */}
            <div className="bg-blue-50/50 rounded-lg p-5 border border-blue-100/50 shadow-inner">
              <h2 className="font-bold text-[#1e1e6e] mb-3 text-sm uppercase tracking-wide">
                Standard Procedures
              </h2>

              {/* Rate Details & Policies (Taxes) from API */}
              {(roomsToBook.some((r: any) => r.rateComments) || effectiveRateComments) && (
                <div className="mb-4 bg-amber-50 border border-amber-200 rounded-lg p-4 shadow-sm">
                  <p className="text-[10px] font-black text-amber-800 uppercase mb-2 tracking-widest flex items-center gap-2">
                    <FaInfoCircle size={12} className="text-amber-600" /> Critical Rate Policies & Taxes
                  </p>
                  <div className="space-y-3">
                    {roomsToBook.some((r: any) => r.rateComments) ? (
                      roomsToBook.map((room: any, idx: number) => room.rateComments && (
                        <div key={idx} className={isMultiRoom ? "p-2 bg-white/40 rounded border border-amber-100" : ""}>
                          {isMultiRoom && (
                            <p className="text-[9px] font-bold text-amber-800 uppercase mb-1">Room {idx + 1}</p>
                          )}
                          <ul className="space-y-1 ml-4 list-disc text-xs text-amber-900 leading-relaxed">
                            {formatRateComments(room.rateComments).map((comment: string, i: number) => (
                              <li key={i}>{comment}</li>
                            ))}
                          </ul>
                        </div>
                      ))
                    ) : (
                      <ul className="space-y-1 ml-4 list-disc text-xs text-amber-900 leading-relaxed">
                        {formatRateComments(effectiveRateComments).map((comment: string, i: number) => (
                          <li key={i}>{comment}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              <ul className="space-y-3 text-[13px] text-gray-600">
                <li className="flex gap-3">
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full mt-1.5 shrink-0"></span>
                  <span>
                    Please carry a valid government-issued ID (Passport/Aadhar) for check-in.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full mt-1.5 shrink-0"></span>
                  <span>This confirmation voucher must be presented at the hotel reception.</span>
                </li>
                <li className="flex gap-3">
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full mt-1.5 shrink-0"></span>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-3">
                      <span className="min-w-[110px]">Check-in time:</span>
                      <span className="font-bold text-gray-900">{roomsToBook[0]?.checkInTime || 'After 2:00 PM'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="min-w-[110px]">Check-out time:</span>
                      <span className="font-bold text-gray-900">{roomsToBook[0]?.checkOutTime || 'Before 11:00 AM'}</span>
                    </div>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full mt-1.5 shrink-0"></span>
                  <span>
                    Incidental charges (minibar, laundry, room service) must be settled directly
                    with the hotel.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Guest Information */}
            <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
              <h2 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">
                Guest Information
              </h2>
              <div className="space-y-4 text-xs font-medium">
                <div>
                  <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">
                    Primary Guest
                  </p>
                  <p className="text-base font-bold text-gray-900">
                    {traveler?.title} {traveler?.firstName} {traveler?.lastName}
                  </p>
                </div>
                <div>
                    <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">
                        Contact Details
                    </p>
                    <p className="text-gray-900 mb-1">📧 {traveler?.email}</p>
                    <p className="text-gray-900">📞 {traveler?.mobile}</p>
                </div>
                {traveler?.nationality && (
                    <div>
                        <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">
                            Nationality
                        </p>
                        <p className="text-gray-900">{traveler?.nationality}</p>
                    </div>
                )}
                {traveler?.addressLine1 && (
                    <div>
                        <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">
                            Address
                        </p>
                        <p className="text-gray-900 leading-relaxed">
                            {traveler.addressLine1}
                            {traveler.city && `, ${traveler.city}`}
                            {traveler.stateCode && `, ${traveler.stateCode}`}
                            {traveler.postalCode && ` - ${traveler.postalCode}`}
                        </p>
                        <p className="text-gray-900 mt-0.5">{traveler.profileCountryCode}</p>
                    </div>
                )}
              </div>
            </div>

            {/* Cancellation Policy */}
            <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
              <h2 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">
                Cancellation Policy
              </h2>
              <div className="space-y-4 text-xs">
                {roomsToBook[0]?.cancellationPolicies && roomsToBook[0].cancellationPolicies.length > 0 ? (
                  roomsToBook[0].cancellationPolicies.map((p: any, i: number) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full mt-1 shrink-0 ${parseFloat(p.amount) === 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      <div>
                        <p className="font-bold text-gray-900">
                          {formatCancellationDate(p.from)} onwards
                        </p>
                        <p className="text-gray-500 leading-relaxed">
                          Penalty: {p.amount}{!p.amount.toString().includes('%') ? ' ' + (p.currency || 'INR') : ''}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-red-500 mt-1 shrink-0"></div>
                    <div>
                      <p className="font-bold text-gray-900">Non-Refundable</p>
                      <p className="text-gray-500 leading-relaxed">
                        This booking is non-refundable as per hotel policies.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Action Buttons */}
        <div className="mt-8 flex flex-wrap gap-4 justify-center">
          <button
            onClick={() => navigate('/my-bookings')}
            className="bg-[#2c3e91] text-white px-8 py-3 rounded-lg font-bold hover:bg-[#1e1e6e] transition-all shadow-md active:scale-95"
          >
            View My Bookings
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-white text-gray-700 px-8 py-3 rounded-lg font-bold border-2 border-gray-300 hover:border-gray-400 transition-all shadow-sm active:scale-95"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default HotelBookingConfirmed;
