import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FaStar,
  FaChevronDown,
  FaChevronUp,
  FaMapMarkerAlt,
  FaWifi,
  FaCheckCircle,
} from 'react-icons/fa';
import PackagesFooter from '@/components/Packages/PackagesFooter';
import {
  getSpecialRequests,
  precheckBooking,
  commitBooking,
} from '@/features/hotels/services/hotelBookingService';
import CreditCardForm from '@/features/bookings/components/CreditCardForm';
import { CreditCardInfo, ChildInfo } from '@/features/bookings/types/booking.types';

// Helper for currency conversion (Mock implementation for common currencies back to INR)
const convertToINR = (amount: number, currency: string = 'INR'): number => {
  const rates: { [key: string]: number } = {
    'INR': 1,
    'USD': 83,
    'EUR': 90,
    'GBP': 105,
    'AED': 22,
    'THB': 2.3,
  };
  const rate = rates[currency.toUpperCase()] || 1;
  return amount * rate;
};

const HotelReviewBooking = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { hotelData, searchParams, selectedRoom, selectedRooms: selectedRoomsState } = location.state || {};

  // Support both multi-room (selectedRooms[]) and single-room (selectedRoom) flows
  const roomsToBook: any[] = (selectedRoomsState && selectedRoomsState.length > 0)
    ? selectedRoomsState
    : (selectedRoom ? [selectedRoom] : []);
  const isMultiRoom = roomsToBook.length > 1;

  const [instructionOpen, setInstructionOpen] = useState(false);
  const [bookingPolicyOpen, setBookingPolicyOpen] = useState(false);
  const [specialRequestsOpen, setSpecialRequestsOpen] = useState(true);
  const [showTravelerForm, setShowTravelerForm] = useState(true);
  const [showGSTForm, setShowGSTForm] = useState(false);
  const [travelerError, setTravelerError] = useState('');

  const [specialRequests, setSpecialRequests] = useState<any[]>([]);
  const [selectedRequests, setSelectedRequests] = useState<string[]>([]);
  const [customRemark, setCustomRemark] = useState('');
  const [isLoadingRequests, setIsLoadingRequests] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingStatus, setBookingStatus] = useState<string>('');
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Initial price state from selected rooms (summed)
  const [baseFare] = useState(() => {
    return roomsToBook.reduce((sum, room) => {
      if (room?.netPriceInINR !== undefined) return sum + room.netPriceInINR;
      return sum + ((room?.price || 0) - (room?.taxes || 0));
    }, 0);
  });

  const [taxesFees] = useState(() => {
    return roomsToBook.reduce((sum, room) => {
      if (room?.taxesAmountInINR !== undefined) return sum + room.taxesAmountInINR;
      if (room?.taxesInfo?.taxes) {
        let roomTaxes = 0;
        room.taxesInfo.taxes.forEach((t: any) => {
          roomTaxes += convertToINR(Number(t.amount), t.currency || 'INR');
        });
        return sum + roomTaxes;
      }
      return sum + (room?.taxes || 0);
    }, 0);
  });

  const [markup, setMarkup] = useState(0);
  const [commission] = useState(2000);
  const [commissionTDS] = useState(0);
  const [additionalMarkup, setAdditionalMarkup] = useState(0);
  const [additionalDiscount, setAdditionalDiscount] = useState(0);
  const [markupActive, setMarkupActive] = useState(true);

  // Traveler details
  const [title, setTitle] = useState('Mr.');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [nationality, setNationality] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode] = useState('+91');
  const [mobile, setMobile] = useState('');

  // Credit card state
  const [creditCardDetails, setCreditCardDetails] = useState<CreditCardInfo | null>(null);
  const [isCreditCardValid, setIsCreditCardValid] = useState(false);

  const [selectedPayment, setSelectedPayment] = useState('credit');

  useEffect(() => {
    console.log('--- ENTERING BOOKING REVIEW FLOW ---');
    console.log('Received State Data:', { hotelData, searchParams, roomsToBook, isMultiRoom });

    if (!hotelData || roomsToBook.length === 0) {
      console.warn('Missing critical booking data, redirecting back...');
      navigate('/hotels/search');
      return;
    }

    fetchSpecialRequests();
  }, []);

  const fetchSpecialRequests = async () => {
    setIsLoadingRequests(true);
    try {
      const requests = await getSpecialRequests();
      setSpecialRequests(requests);
    } catch (error) {
      console.error('Failed to fetch special requests');
    } finally {
      setIsLoadingRequests(false);
    }
  };

  const handleRequestToggle = (code: string) => {
    setSelectedRequests((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );
  };


  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const handleSaveTravelerDetails = () => {
    if (!firstName.trim() || !lastName.trim() || !nationality.trim() || !mobile.trim() || !email.trim()) {
      setTravelerError('Please fill in all required traveler details before saving.');
      return;
    }

    // Name validations (minimum 2 chars, basic alphabetic/spaces/hyphens)
    const nameRegex = /^[A-Za-z\s\-']+$/;
    if (firstName.trim().length < 2 || !nameRegex.test(firstName.trim())) {
      setTravelerError('First Name must be at least 2 characters and contain only letters.');
      return;
    }
    if (lastName.trim().length < 2 || !nameRegex.test(lastName.trim())) {
      setTravelerError('Last Name must be at least 2 characters and contain only letters.');
      return;
    }

    if (nationality.trim().length < 2 || !nameRegex.test(nationality.trim())) {
      setTravelerError('Please enter a valid Nationality.');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setTravelerError('Please enter a valid email address.');
      return;
    }

    // Mobile validation (strictly digits, 10 to 15 length)
    const mobileRegex = /^[0-9]{10,15}$/;
    if (!mobileRegex.test(mobile.trim())) {
      setTravelerError('Please enter a valid mobile number (10-15 digits only).');
      return;
    }

    setTravelerError('');
    setShowTravelerForm(false);
  };

  const formatCancellationDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  };

  const totalAmount =
    Number(baseFare) +
    Number(taxesFees) +
    Number(markup) +
    (markupActive ? Number(additionalMarkup) : -Number(additionalDiscount)) -
    Number(commission) -
    Number(commissionTDS) -
    roomsToBook.reduce((s, r) => s + Number(r?.discountAmountInINR || 0), 0);

  const handleContinueBooking = async () => {
    // Validation
    if (!firstName || !email || !mobile) {
      setShowTravelerForm(true);
      setBookingError('Please fill in traveler details');
      return;
    }

    if (selectedPayment === 'credit' && !isCreditCardValid) {
      setBookingError('Please enter valid credit card details');
      return;
    }

    setIsBooking(true);
    setBookingError(null);
    setBookingStatus('Initializing booking request...');

    try {

      // Generate dynamic session ID and timestamps
      const sessionId = `klar-session-${Date.now()}`;
      const timestamp = new Date().toISOString();
      const demandBookingId = `demand-${Date.now()}`;

      console.log('Rooms to book:', roomsToBook);

      // Format Credit Card for RateGain Spec
      let formattedCreditCard = null;
      if (creditCardDetails) {
        const [month, year] = creditCardDetails.expiryDate.split('/');
        const fullYear = `20${year}`;
        formattedCreditCard = {
          Number: creditCardDetails.cardNumber.replace(/\s/g, ''),
          IssuedName: creditCardDetails.cardHolderName,
          ExpirationDate: `${fullYear}-${month}`,
          TypeIdentifier: 'VISA', // Default or detect from number if possible
        };
      }

      const bookingPayload: any = {
        ResStatus: 1,
        DemandBookingId: demandBookingId,
        TimeStamp: timestamp,
        ReservationDate: timestamp,
        CurrencyCode: hotelData.currency || 'USD',
        Currency: hotelData.currency || 'USD',
        CountryCode: nationality || 'IN',
        GuaranteeMethod: 'CreditCard',
        GuaranteeType: 'Guarantee',
        checkin: searchParams.checkIn,
        checkout: searchParams.checkOut,
        propertyID: hotelData.id || hotelData.propertyID,
        PropertyCode: hotelData.propertyCode,
        BrandCode: hotelData.brandCode,
        EchoToken: `klar-${Date.now()}`,
        BookingRate: Number(
          roomsToBook.reduce((s, r) => s + Number(r.price || r.totalPrice || r.RoomRate || 0), 0).toFixed(2)
        ),
        sellingRate: Number(totalAmount.toFixed(2)),
        Session: sessionId,
        RoomSelection: roomsToBook.map((room, roomIdx) => {
          const searchRoom = searchParams?.rooms?.[roomIdx] || searchParams?.rooms?.[0];
          const roomRateKey = room.rateKey || room.RoomSelectionKey || room.rateSelectionKey;
          if (!roomRateKey) {
            throw new Error(`Room ${roomIdx + 1} has an expired or invalid rate. Please go back and re-select.`);
          }
          const childCount = searchRoom?.Children || room.children || 0;
          const childAges = searchRoom?.childrenAges || [];
          const childrenArray: ChildInfo[] = Array.from({ length: childCount }, (_, i) => ({
            type: 'child',
            age: childAges[i] || 5,
          }));
          const cleanAlphaNumeric = (str: string) => str.replace(/[^a-zA-Z0-9]/g, '');
          const cleanFirstName = cleanAlphaNumeric(firstName) || 'Guest';
          const cleanLastName = cleanAlphaNumeric(lastName || 'Guest');

          return {
            RoomTypeCode: room.roomTypeCode || room.RoomTypeCode || 'Standard',
            NumberOfRooms: 1,
            NumberOfAdults: searchRoom?.Adults || room.adults || 1,
            NumberOfChild: childCount,
            RoomSelectionKey: roomRateKey,
            RoomRate: Number(Number(room.price || room.totalPrice || room.RoomRate || 0).toFixed(2)),
            BoardName: room.boardName || '',
            Guest: [
              {
                FirstName: cleanFirstName,
                // Append "RoomX" (alphanumeric only) to the last name for 2nd room onwards to prevent RateGain duplicate name error (ErrorCode 1019)
                LastName: cleanLastName + (roomIdx > 0 ? `Room${roomIdx + 1}` : ''),
                Primary: true,
                Email: email,
                Phone: mobile,
                EmailType: 1,
                ProfileType: 1,
                Line1: '',
                City: '',
                StateCode: '',
                CountryCode: '',
                PostalCode: '',
              },
            ],
            ...(childrenArray.length > 0 && { Children: childrenArray }),
            paxes: childrenArray.length > 0 ? childrenArray.map(c => ({ age: c.age || 5 })) : [],
            ...(selectedRequests.length > 0 && roomIdx === 0 && { SpecialRequest: selectedRequests.join(',') }),
            ...(customRemark && roomIdx === 0 && { Comment: customRemark }),
            ...(room.allocationDetails && { allocationDetails: room.allocationDetails }),
          };
        }),
        ...(formattedCreditCard && { CreditCard: formattedCreditCard }),
      };

      setBookingStatus('Step 1/2: Running RateGain Precheck...');
      console.log('--- START BOOKING FLOW ---');
      console.log('Phase 1: Precheck');
      const precheckResponse = await precheckBooking(bookingPayload);

      if (
        precheckResponse.status === 'success' ||
        precheckResponse.status === true ||
        precheckResponse.statusCode === 200
      ) {
        setBookingStatus('Step 2/2: Committing Reservation to RateGain...');
        console.log('Phase 2: Commit');

        // Extract fresh data from Precheck response (v1.5.3 structure)
        const preCheckData = precheckResponse.body?.preCheckResponse || precheckResponse.body;
        const freshTotalNet = preCheckData?.totalNet || preCheckData?.BookingRate;

        // Use the updated rateKey from precheck if available
        let commitPayload = {
          ...bookingPayload,
          // Mandatory: BookingRate must exactly match the totalNet from precheck for Commit
          ...(freshTotalNet && { BookingRate: Number(Number(freshTotalNet).toFixed(2)) }),
        };

        const newRateKey =
          preCheckData?.rooms?.[0]?.rates?.[0]?.rateKey ||
          preCheckData?.RoomSelection?.[0]?.RoomSelectionKey;

        const allocationDetails =
          preCheckData?.rooms?.[0]?.rates?.[0]?.allocationDetails ||
          preCheckData?.RoomSelection?.[0]?.allocationDetails;

        if (newRateKey || allocationDetails) {
          commitPayload.RoomSelection[0] = {
            ...commitPayload.RoomSelection[0],
            ...(newRateKey && { RoomSelectionKey: newRateKey }),
            ...(allocationDetails && { allocationDetails }),
            // Sync RoomRate with confirmed TotalNet if single room
            ...(freshTotalNet && { RoomRate: Number(Number(freshTotalNet).toFixed(2)) }),
          };
        }

        console.log('Final Commit Payload:', JSON.stringify(commitPayload, null, 2));
        const commitResponse = await commitBooking(commitPayload);

        if (commitResponse.status === 'success' || commitResponse.statusCode === 200) {
          setBookingStatus('Booking confirmed successfully!');
          console.log('--- BOOKING FLOW COMPLETE ---');

          // If booking succeeded but DB save failed (e.g., no DB), alert the user
          if (commitResponse.dbError) {
            alert(
              `SUCCESS! Your booking is confirmed with RateGain.\n\nNote: ${commitResponse.dbError}`,
            );
          }

          navigate('/hotels/booking-confirmed', {
            replace: true,
            state: {
              ...hotelData,
              selectedRoom,
              selectedRooms: roomsToBook,
              searchParams,
              bookingDetails: commitResponse.body || commitPayload,
              traveler: { firstName, lastName, email, mobile },
              totalAmount,
            },
          });
        } else {
          console.error('Commit failed:', commitResponse);
          setBookingError(
            commitResponse.message || 'Booking commit failed. Please contact support.',
          );
        }
      } else {
        console.error('Precheck failed:', precheckResponse);
        setBookingError(
          precheckResponse.message ||
          'RateGain could not verify this room availability. Please try another room.',
        );
      }
    } catch (error: any) {
      console.log('--- BOOKING FLOW INTERRUPTED ---');
      console.error('Booking error:', error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        'Connection lost during booking. Please check your network and try again.';

      // Detect rate-expired / search-again errors for better UX
      const isRateExpired =
        errorMessage.includes('expired') ||
        errorMessage.includes('search again') ||
        errorMessage.includes('no longer available');

      setBookingError(errorMessage);
      alert(
        isRateExpired
          ? `⚠️ ${errorMessage}\n\nPlease go back to hotel search and select the room again.`
          : `Booking Failed: ${errorMessage}`
      );

      // Auto-navigate back to search for rate-expired errors
      if (isRateExpired) {
        navigate('/hotels/search');
      }
    } finally {
      setIsBooking(false);
      setBookingStatus('');
    }
  };

  if (!hotelData || !selectedRoom) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-4">
      <div className="flex-grow">

        {/* Breadcrumb */}
        <div className="bg-white border-b border-gray-200 py-2 px-6">
          <div className="max-w-7xl mx-auto flex items-center text-xs text-blue-600">
            <span className="cursor-pointer hover:underline" onClick={() => navigate('/dashboard')}>
              Home
            </span>
            <span className="mx-2 text-gray-400">›</span>
            <span
              className="cursor-pointer hover:underline"
              onClick={() => navigate('/hotels/search')}
            >
              Hotels in {hotelData.city || 'Search'}
            </span>
            <span className="mx-2 text-gray-400">›</span>
            <span className="text-gray-600">Review Your Booking</span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-6">
          {bookingError && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
              <span className="block sm:inline">{bookingError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-4">
              {/* Hotel Summary Card */}
              <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                <div className="flex gap-4">
                  <img
                    src={
                      hotelData.images?.[0]
                    }
                    alt={hotelData.name}
                    className="w-24 h-24 rounded object-cover"
                  />
                  <div className="flex-1">
                    <h2 className="text-lg font-bold text-gray-900 mb-1">{hotelData.name}</h2>
                    <div className="flex items-center gap-1 mb-2">
                      {[...Array(Math.min(hotelData.starRating || hotelData.rating || 3, 5))].map(
                        (_, i) => (
                          <FaStar key={i} className="text-yellow-400 text-xs" />
                        ),
                      )}
                    </div>
                    <div className="flex items-center text-xs text-gray-600 mb-2">
                      <FaMapMarkerAlt className="text-red-500 mr-1" />
                      <span>{hotelData.address}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="bg-blue-50 p-3 rounded">
                    <p className="text-xs text-gray-500 mb-1">CHECK - IN</p>
                    <p className="font-semibold text-sm">{formatDate(searchParams?.checkIn)}</p>
                    <p className="text-xs text-gray-500">{selectedRoom.checkInTime || 'After 2:00 PM'}</p>
                  </div>
                  <div className="bg-blue-50 p-3 rounded">
                    <p className="text-xs text-gray-500 mb-1">CHECK - OUT</p>
                    <p className="font-semibold text-sm">{formatDate(searchParams?.checkOut)}</p>
                    <p className="text-xs text-gray-500">{selectedRoom.checkOutTime || 'Before 11:00 AM'}</p>
                  </div>
                </div>

                {/* Per-room breakdown */}
                <div className="mt-4 space-y-4">
                  {roomsToBook.map((room: any, idx: number) => (
                    <div key={idx} className={`${isMultiRoom ? 'border border-gray-100 rounded-lg p-3' : ''}`}>
                      {isMultiRoom && (
                        <p className="text-[10px] font-bold text-[#1e1e6e] uppercase tracking-wider mb-2">
                          Room {idx + 1}
                        </p>
                      )}
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-gray-900">1x {room.title}</p>
                          <div className="flex flex-wrap gap-2 mt-2">
                            <span className="text-[10px] px-2 py-1 bg-purple-50 text-purple-600 rounded border border-purple-100 font-bold uppercase">
                              {hotelData.hotelSegment || 'Standard Segment'}
                            </span>
                            {room.amenities && room.amenities.length > 0 ? (
                              room.amenities.slice(0, 3).map((amt: string, i: number) => (
                                <span key={i} className="text-[10px] px-2 py-1 bg-gray-100 text-gray-600 rounded flex items-center gap-1 border border-gray-200 capitalize">
                                  {amt.toLowerCase().includes('wifi') && <FaWifi size={8} />}
                                  {amt.toLowerCase()}
                                </span>
                              ))
                            ) : (
                              <span className="text-[10px] px-2 py-1 bg-gray-50 text-gray-400 rounded border border-gray-100">
                                Room Amenities
                              </span>
                            )}
                            <span className="text-[10px] px-2 py-1 bg-blue-50 text-blue-600 rounded border border-blue-100 font-bold uppercase">
                              {room.boardName || hotelData.hotelBoard || 'ROOM ONLY'}
                            </span>
                          </div>
                        </div>
                        <div className="text-right ml-2">
                          <p className="font-bold text-sm">
                            {room.adults || 1} Adult{room.adults > 1 ? 's' : ''}
                            {room.children ? `, ${room.children} Child` : ''}
                          </p>
                          {isMultiRoom && (
                            <p className="text-xs text-[#E81919] font-semibold mt-1">
                              ₹{convertToINR(Number(room.price || 0), hotelData?.currency || 'INR').toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Cancellation Policies — show from first room */}
                {roomsToBook[0]?.cancellationPolicies && roomsToBook[0].cancellationPolicies.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Detailed Cancellation Windows</p>
                    <div className="space-y-2">
                      {roomsToBook[0].cancellationPolicies.map((policy: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-center text-[11px] p-2 bg-gray-50 rounded border border-gray-100">
                          <div>
                            {policy.from && <p className="font-bold text-gray-700">From: {formatCancellationDate(policy.from)}</p>}
                            {policy.toDate && <p className="text-gray-500">To: {formatCancellationDate(policy.toDate)}</p>}
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-red-600">{policy.amount} {policy.currency || ''}</p>
                            <span className={`text-[9px] px-1 rounded font-bold ${policy.cancelRestricted ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                              {policy.cancelRestricted ? 'Restricted' : 'Flexible'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Special Offers — show from first room */}
                {roomsToBook[0]?.offers && roomsToBook[0].offers.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Applied Offers</p>
                    <div className="flex flex-wrap gap-2">
                      {roomsToBook[0].offers.map((offer: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-1.5 bg-green-50 px-2 py-1 rounded border border-green-200">
                          <FaCheckCircle className="text-green-600" size={10} />
                          <span className="text-[10px] font-bold text-green-800">{offer.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Selected Special Requests Summary */}
              {(selectedRequests.length > 0 || customRemark) && (
                <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
                  <p className="text-xs font-semibold text-gray-900 mb-2">
                    Selected Special Requests:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedRequests.map((code) => {
                      const req = specialRequests.find(
                        (r) => r.code === code || r.code === Number(code),
                      );
                      return (
                        <span
                          key={code}
                          className="text-[10px] px-2 py-1 bg-blue-50 text-blue-700 rounded border border-blue-100"
                        >
                          {req?.specialrequest || req?.name || code}
                        </span>
                      );
                    })}
                    {customRemark && (
                      <span className="text-[10px] px-2 py-1 bg-yellow-50 text-yellow-700 rounded border border-yellow-100">
                        Note: {customRemark}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Special Requests */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <button
                  onClick={() => setSpecialRequestsOpen(!specialRequestsOpen)}
                  className="w-full px-5 py-3 flex justify-between items-center hover:bg-gray-50 border-b border-gray-200"
                >
                  <h3 className="font-semibold text-gray-900 text-sm">Special Requests</h3>
                  {specialRequestsOpen ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
                </button>
                {specialRequestsOpen && (
                  <div className="p-5">
                    {isLoadingRequests ? (
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <div className="animate-spin h-3 w-3 border-b-2 border-blue-600 rounded-full"></div>
                        Loading options...
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {specialRequests.map((req) => (
                            <label
                              key={req.code}
                              className={`flex items-center gap-2 p-2 rounded border cursor-pointer transition-all ${selectedRequests.includes(req.code)
                                ? 'bg-blue-50 border-blue-300'
                                : 'hover:bg-gray-50 border-gray-100'
                                }`}
                            >
                              <input
                                type="checkbox"
                                className="hidden"
                                checked={selectedRequests.includes(req.code)}
                                onChange={() => handleRequestToggle(req.code)}
                              />
                              {selectedRequests.includes(req.code) ? (
                                <FaCheckCircle className="text-blue-600" size={14} />
                              ) : (
                                <div className="w-3.5 h-3.5 rounded-full border border-gray-300"></div>
                              )}
                              <span className="text-xs text-gray-700 font-medium">
                                {req.specialrequest || req.name}
                              </span>
                            </label>
                          ))}
                          {specialRequests.length === 0 && (
                            <p className="col-span-full text-xs text-gray-500">
                              No special requests available for this property.
                            </p>
                          )}
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <label className="text-xs font-semibold text-gray-900 block mb-2">
                            Other Request (Optional)
                          </label>
                          <textarea
                            value={customRemark}
                            onChange={(e) => setCustomRemark(e.target.value)}
                            placeholder="Any other specific requirements?"
                            className="w-full text-xs p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-100 outline-none resize-none"
                            rows={2}
                          />
                        </div>
                      </>
                    )}
                    <p className="mt-3 text-[10px] text-gray-400 italic">
                      * Subject to availability at the time of check-in.
                    </p>
                  </div>
                )}
              </div>

              {/* Instruction Information */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <button
                  onClick={() => setInstructionOpen(!instructionOpen)}
                  className="w-full px-5 py-3 flex justify-between items-center hover:bg-gray-50"
                >
                  <h3 className="font-semibold text-gray-900 text-sm">Instruction Information</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-blue-600 text-xs">View more</span>
                    {instructionOpen ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
                  </div>
                </button>
                {instructionOpen && (
                  <div className="px-5 pb-4 text-xs text-gray-600">
                    {selectedRoom?.rateComments ? (
                      <div className="whitespace-pre-line bg-blue-50 p-3 rounded border border-blue-100 text-blue-800">
                        {selectedRoom.rateComments}
                      </div>
                    ) : (
                      <p>Check-in instructions and hotel policies will be displayed here.</p>
                    )}
                  </div>
                )}
              </div>

              {/* Booking Policy */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <button
                  onClick={() => setBookingPolicyOpen(!bookingPolicyOpen)}
                  className="w-full px-5 py-3 flex justify-between items-center hover:bg-gray-50"
                >
                  <h3 className="font-semibold text-gray-900 text-sm">Booking Policy</h3>
                  {bookingPolicyOpen ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
                </button>
                {bookingPolicyOpen && (
                  <div className="px-5 pb-4 text-xs text-gray-600 space-y-3">
                    {selectedRoom?.cancellationPolicies && selectedRoom.cancellationPolicies.length > 0 ? (
                      <div className="border border-gray-100 rounded-lg overflow-hidden">
                        <table className="w-full text-left">
                          <thead className="bg-gray-50 text-[10px] uppercase font-bold text-gray-400">
                            <tr>
                              <th className="px-3 py-2">Cancel From</th>
                              <th className="px-3 py-2 text-right">Penalty</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {selectedRoom.cancellationPolicies.map((p: any, i: number) => (
                              <tr key={i} className={parseFloat(p.amount) === 0 ? "text-green-600 font-medium" : "text-red-600"}>
                                <td className="px-3 py-2">
                                  {formatCancellationDate(p.from)} onwards
                                </td>
                                <td className="px-3 py-2 text-right">
                                  {p.amount}{!p.amount.toString().includes('%') ? ' ' + (p.currency || 'INR') : ''}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <>
                        <p>• Cancellation charges may apply</p>
                        <p>• Check-in time: After 2:00 PM</p>
                        <p>• Check-out time: Before 11:00 AM</p>
                      </>
                    )}
                    <div className="pt-2 border-t border-gray-100">
                      <p className="font-semibold text-gray-900 mb-1">Standard Policies:</p>
                      <p>• Check-in time: After 2:00 PM</p>
                      <p>• Check-out time: Before 11:00 AM</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Traveller Details */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-5 py-3 flex justify-between items-center border-b border-gray-200">
                  <h3 className="font-semibold text-gray-900 text-sm">Traveller Details</h3>
                  <button
                    onClick={() => setShowTravelerForm(!showTravelerForm)}
                    className="text-blue-600 text-xs font-semibold hover:underline"
                  >
                    {showTravelerForm ? 'Cancel' : 'Modify'}
                  </button>
                </div>
                <div className="p-5">
                  {!showTravelerForm && firstName ? (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <input type="checkbox" checked readOnly className="w-4 h-4" />
                        <span className="text-sm font-semibold">Adult - Primary</span>
                      </div>
                      <p className="text-sm text-gray-700 ml-6">
                        {title} {firstName} {lastName}
                      </p>
                      <p className="text-xs text-gray-500 ml-6 mt-1">
                        {email} | {mobile}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-[#2c3e91] text-white p-5 rounded-lg shadow-inner">
                      <h4 className="font-semibold mb-4 text-sm flex items-center gap-2">
                        <FaCheckCircle className="text-green-400" /> Guest Details
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                            Title
                          </label>
                          <select
                            value={title}
                            onChange={(e) => { setTitle(e.target.value); setTravelerError(''); }}
                            className="w-full px-3 py-2 text-sm text-gray-900 bg-white rounded border border-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
                          >
                            <option>Mr.</option>
                            <option>Mrs.</option>
                            <option>Ms.</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                            First & Middle Name
                          </label>
                          <input
                            type="text"
                            value={firstName}
                            onChange={(e) => {
                              const val = e.target.value.replace(/[^A-Za-z\s\-']/g, '');
                              setFirstName(val);
                              setTravelerError('');
                            }}
                            maxLength={50}
                            placeholder="As per passport"
                            className="w-full px-3 py-2 text-sm text-gray-900 bg-white rounded border border-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                            Last Name
                          </label>
                          <input
                            type="text"
                            value={lastName}
                            onChange={(e) => {
                              const val = e.target.value.replace(/[^A-Za-z\s\-']/g, '');
                              setLastName(val);
                              setTravelerError('');
                            }}
                            maxLength={50}
                            placeholder="Required"
                            className="w-full px-3 py-2 text-sm text-gray-900 bg-white rounded border border-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <div className="md:col-span-1">
                          <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                            Nationality
                          </label>
                          <input
                            type="text"
                            value={nationality}
                            onChange={(e) => {
                              const val = e.target.value.replace(/[^A-Za-z\s\-']/g, '');
                              setNationality(val);
                              setTravelerError('');
                            }}
                            maxLength={50}
                            placeholder="e.g. Indian"
                            className="w-full px-3 py-2 text-sm text-gray-900 bg-white rounded border border-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
                          />
                        </div>
                        <div className="md:col-span-2 grid grid-cols-3 gap-2">
                          <div className="col-span-1">
                            <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                              Code
                            </label>
                            <input
                              type="text"
                              value={countryCode}
                              readOnly
                              className="w-full px-3 py-2 text-sm text-gray-900 bg-gray-100 rounded border border-gray-300"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                              Mobile number
                            </label>
                            <input
                              type="tel"
                              value={mobile}
                              onChange={(e) => {
                                const val = e.target.value.replace(/[^0-9]/g, '');
                                setMobile(val);
                                setTravelerError('');
                              }}
                              maxLength={15}
                              placeholder="Number (10-15 digits)"
                              className="w-full px-3 py-2 text-sm text-gray-900 bg-white rounded border border-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="mt-4">
                        <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                          E-mail Address
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => { setEmail(e.target.value); setTravelerError(''); }}
                          maxLength={100}
                          placeholder="Confirmation will be sent here"
                          className="w-full px-3 py-2 text-sm text-gray-900 bg-white rounded border border-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
                        />
                      </div>
                      <div className="mt-4 flex flex-col gap-2">
                        <label className="flex items-center gap-2 text-xs cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={showGSTForm}
                            onChange={(e) => setShowGSTForm(e.target.checked)}
                            className="rounded"
                          />
                          <span className="group-hover:text-blue-200 transition-colors">
                            Enter GST Details ( Optional )
                          </span>
                        </label>
                        {travelerError && (
                          <p className="text-red-300 text-xs font-semibold mt-1 bg-red-900/40 p-2 rounded">{travelerError}</p>
                        )}
                        <button
                          onClick={handleSaveTravelerDetails}
                          className="mt-2 bg-green-500 hover:bg-green-600 text-white font-bold py-2 rounded transition-colors text-xs shadow-md active:scale-[0.98]"
                        >
                          Save Details
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {!showTravelerForm && (
                <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                  <h3 className="font-semibold text-gray-900 text-sm mb-3">Confirmation Contact</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">E-mail</p>
                      <p className="text-sm font-medium">{email || 'Not provided'}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">
                        Contact No
                      </p>
                      <p className="text-sm font-medium">{mobile || 'Not provided'}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Price Information */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200 sticky top-6">
                <h3 className="font-semibold text-gray-900 mb-4 text-sm">Price information</h3>

                <div className="space-y-2 mb-4 pb-4 border-b border-gray-200 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Base Fare (Room Rate)</span>
                    <span className="font-semibold">INR {baseFare.toLocaleString()}</span>
                  </div>



                  <div className="flex justify-between">
                    <span className="text-gray-600">Taxes & Fees</span>
                    <span className="font-semibold">
                      INR {taxesFees.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Admin Markup</span>
                    <span className="font-semibold text-green-600">INR {commission}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Agent Commission</span>
                    <input
                      type="number"
                      value={commission}
                      onChange={(e) => setMarkup(Number(e.target.value))}
                      className="w-20 px-2 py-1 text-right border border-gray-300 rounded text-xs"
                    />
                    {/* <span className="font-semibold text-green-600">INR {commission}</span> */}
                  </div>
                  {selectedRoom?.discountAmountInINR > 0 && (
                    <div className="flex justify-between items-center text-green-600 font-bold">
                      <span>Special Offer Discount</span>
                      <span>- INR {selectedRoom.discountAmountInINR.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {/* Additional Markup/Discount */}
                <div className="mb-4 pb-4 border-b border-gray-200">
                  <div className="flex gap-2 mb-2">
                    <button
                      onClick={() => setMarkupActive(true)}
                      className={`flex-1 py-1.5 rounded text-[10px] font-bold transition-colors uppercase ${markupActive ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                        }`}
                    >
                      Extra Markup
                    </button>
                    <button
                      onClick={() => setMarkupActive(false)}
                      className={`flex-1 py-1.5 rounded text-[10px] font-bold transition-colors uppercase ${!markupActive ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                        }`}
                    >
                      Extra Discount
                    </button>
                  </div>
                  <div className="flex items-center justify-center gap-3">
                    <input
                      type="number"
                      value={markupActive ? additionalMarkup : additionalDiscount}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        if (markupActive) {
                          setAdditionalMarkup(Math.max(0, val));
                        } else {
                          setAdditionalDiscount(Math.max(0, val));
                        }
                      }}
                      className="w-24 px-3 py-1.5 text-center border border-gray-300 rounded text-sm text-gray-800 focus:ring-2 focus:ring-blue-400 outline-none"
                      placeholder="Amount"
                    />
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-xl mb-4 border border-blue-100 shadow-inner">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-700 text-sm">TOTAL PAYABLE</span>
                    <span className="text-xl font-black text-blue-700">
                      INR {totalAmount.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Payment Options */}
                <div className="mb-6">
                  <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider mb-3">
                    Payment Method
                  </h4>
                  <div className="space-y-2 text-[11px]">
                    {[
                      { id: 'credit', label: 'Credit/Debit Card', desc: 'Secure payment via card' },
                      { id: 'wallet', label: 'Wallet Balance', desc: 'Pay via B2B Wallet' },
                    ].map((option) => (
                      <label
                        key={option.id}
                        className={`flex items-start gap-2 p-3 border rounded-lg cursor-pointer transition-all ${selectedPayment === option.id
                          ? 'bg-blue-50 border-blue-400 shadow-sm'
                          : 'border-gray-100 hover:bg-gray-50'
                          }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={option.id}
                          checked={selectedPayment === option.id}
                          onChange={() => setSelectedPayment(option.id)}
                          className="mt-0.5"
                        />
                        <div>
                          <p className="font-bold text-gray-800">{option.label}</p>
                          <p className="text-gray-500 leading-tight">{option.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>

                  {/* Credit Card Form */}
                  {selectedPayment === 'credit' && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <CreditCardForm
                        onCardDetailsChange={setCreditCardDetails}
                        isValid={setIsCreditCardValid}
                      />
                    </div>
                  )}
                </div>
                <button
                  onClick={handleContinueBooking}
                  disabled={isBooking}
                  className={`w-full text-white font-black py-4 rounded-xl transition-all shadow-lg text-sm uppercase tracking-widest flex flex-col items-center justify-center gap-1 ${isBooking
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-[#E81919] hover:bg-red-700 active:scale-[0.98]'
                    }`}
                >
                  {isBooking ? (
                    <>
                      <div className="flex items-center gap-2">
                        <div className="animate-spin h-4 w-4 border-b-2 border-white rounded-full"></div>
                        <span>Processing...</span>
                      </div>
                      <span className="text-[10px] font-medium normal-case animate-pulse">
                        {bookingStatus}
                      </span>
                    </>
                  ) : (
                    'Complete Booking'
                  )}
                </button>
                <p className="text-[10px] text-gray-400 text-center mt-3">
                  By clicking, you agree to our Terms & Privacy Policy
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <PackagesFooter />
    </div>
  );
};

export default HotelReviewBooking;
