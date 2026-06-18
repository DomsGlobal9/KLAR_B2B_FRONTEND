import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  FaStar,
  FaChevronDown,
  FaChevronUp,
  FaMapMarkerAlt,
  FaWifi,
  FaCheckCircle,
  FaInfoCircle,
  FaUserCircle,
  FaLock
} from 'react-icons/fa';
import { CheckCircle2, X, Clock, Calendar, Users, Bed, MapPin, Building, Wifi, Check } from 'lucide-react';

import {
  getSpecialRequests,
  precheckBooking,
  commitBooking,
  commitUnifiedBooking
} from '@/features/hotels/services/hotelBookingService';
import {
  precheckTJ,
  commitTJ
} from '@/features/hotels/services/tripjackBookingService';
import { ChildInfo } from '@/features/bookings/types/booking.types';
import { Country, State, City } from 'country-state-city';
import { formatRateComments, calculateNights, formatBedConfig } from '@/utils/hotelUtils';
import { getHotelProducts, flattenFacilities } from '@/features/hotels/services/hotelSearchService';
// import { getWalletInfo, deductWalletBalance } from '@/api/wallet.api';
import { walletService } from '@/api/wallet.api';
import { getMyMarkups } from '@/api/markup.api';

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

// Helper: truncate (not round) to 2 decimal places for UI display only
const truncateToTwoDecimals = (num: number): string => {
  if (isNaN(num) || num === null || num === undefined) return '0';
  const [integerPart, decimalPart] = num.toString().split('.');
  if (!decimalPart) return integerPart;
  const truncatedDecimal = decimalPart.slice(0, 2);
  const paddedDecimal = truncatedDecimal.padEnd(2, '0');
  return `${integerPart}.${paddedDecimal}`;
};

const formatDateWithDay = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

const HotelReviewBooking = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParamsUrl] = useSearchParams();
  const {
    hotelData: stateHotelData,
    searchParams: stateSearchParams,
    selectedRoom: stateSelectedRoom,
    selectedRooms: selectedRoomsState,
    onHoldAllowed: stateOnHoldAllowed,
    holdConfirm: stateHoldConfirm,
    precheckResponseData,
  } = (location.state as any) || {};

  // --- HYDRATION FROM URL FALLBACK ---
  const [hotelData, setHotelData] = useState<any>(stateHotelData);
  const [searchParams, setSearchParams] = useState<any>(stateSearchParams);
  const [selectedRoom, setSelectedRoom] = useState<any>(stateSelectedRoom);
  const onHoldAllowed = useMemo(() => {
    const isHoldAllowedFlag = stateOnHoldAllowed ?? selectedRoom?.onHoldAllowed ?? stateSelectedRoom?.onHoldAllowed ?? false;
    const isHoldConfirmFlag = stateHoldConfirm ?? selectedRoom?.holdConfirm ?? stateSelectedRoom?.holdConfirm ?? false;
    return Boolean(isHoldAllowedFlag && isHoldConfirmFlag);
  }, [stateOnHoldAllowed, stateHoldConfirm, selectedRoom, stateSelectedRoom]);

  const [isHold, setIsHold] = useState(false);
  const [isHydrating, setIsHydrating] = useState(!stateHotelData && !!searchParamsUrl.get('hotelId'));
  // --- END HYDRATION ---

  // Support both multi-room (selectedRooms[]) and single-room (selectedRoom) flows
  const roomsToBook: any[] = useMemo(() => {
    return (selectedRoomsState && selectedRoomsState.length > 0)
      ? selectedRoomsState
      : (selectedRoom ? [selectedRoom] : []);
  }, [selectedRoom, selectedRoomsState]);

  const isMultiRoom = roomsToBook.length > 1;

  const [instructionOpen, setInstructionOpen] = useState(true); // Open by default for visibility
  const [bookingPolicyOpen, setBookingPolicyOpen] = useState(false);
  const [specialRequestsOpen, setSpecialRequestsOpen] = useState(true);
  const [showTravelerForm, setShowTravelerForm] = useState(true);
  const [showGSTForm, setShowGSTForm] = useState(false);

  const nights = useMemo(() => calculateNights(searchParams?.checkIn, searchParams?.checkOut), [searchParams]);

  const totalAdults = useMemo(() => {
    return roomsToBook.reduce((sum, room, idx) => {
      const searchRoom = searchParams?.rooms?.[idx] || searchParams?.rooms?.[0] || {};
      return sum + (searchRoom.Adults || room.adults || 1);
    }, 0);
  }, [roomsToBook, searchParams]);

  const totalChildren = useMemo(() => {
    return roomsToBook.reduce((sum, room, idx) => {
      const searchRoom = searchParams?.rooms?.[idx] || searchParams?.rooms?.[0] || {};
      return sum + (searchRoom.Children ?? room.children ?? 0);
    }, 0);
  }, [roomsToBook, searchParams]);

  const [specialRequests, setSpecialRequests] = useState<any[]>([]);
  const [selectedRequests, setSelectedRequests] = useState<string[]>([]);
  const [customRemark, setCustomRemark] = useState('');
  const [isLoadingRequests, setIsLoadingRequests] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingStep, setBookingStep] = useState('');

  const baseFare = useMemo(() => {
    const total = roomsToBook.reduce((sum, room) => {
      const netInINR = room?.netPriceInINR !== undefined
        ? room.netPriceInINR
        : convertToINR(Number(room?.price || 0) - Number(room?.taxes || 0), hotelData?.currency || 'INR');
      const discInINR = room?.discountAmountInINR || 0;
      return sum + netInINR + discInINR;
    }, 0);
    return total;
  }, [roomsToBook, hotelData]);

  const taxesFees = useMemo(() => {
    const total = roomsToBook.reduce((sum, room) => {
      if (room?.taxesAmountInINR !== undefined) return sum + room.taxesAmountInINR;
      if (room?.taxesInfo?.taxes) {
        let excludedTaxes = 0;
        room.taxesInfo.taxes.forEach((t: any) => {
          const isIncluded = t.included === true || t.included === 'true' || t.included === 1;
          if (!isIncluded) {
            excludedTaxes += convertToINR(Number(t.amount), t.currency || 'INR');
          }
        });
        return sum + excludedTaxes;
      }
      return sum + (room?.taxes || 0);
    }, 0);
    return total;
  }, [roomsToBook, hotelData]);

  const includedTaxes = useMemo(() => {
    return roomsToBook.reduce((sum, room) => {
      if (room?.taxesInfo?.taxes) {
        let included = 0;
        room.taxesInfo.taxes.forEach((t: any) => {
          const isIncluded = t.included === true || t.included === 'true' || t.included === 1;
          if (isIncluded) {
            included += convertToINR(Number(t.amount), t.currency || 'INR');
          }
        });
        return sum + included;
      }
      return 0;
    }, 0);
  }, [roomsToBook, hotelData]);

  const [markups, setMarkups] = useState<any[]>([]);
  const adminMarkupInfo = useMemo(() => {
    // Robustly handle backend response which could be an array or an object with a 'services' property
    const services = Array.isArray(markups) ? markups : (markups as any)?.services || [];
    // Check for both 'HOTELS' and 'HOTEL' for backward/forward compatibility
    const item = services.find((m: any) => m.serviceType === 'HOTELS' || m.serviceType === 'HOTEL');

    if (!item) return { amount: 0, display: '₹0' };

    const base = Number(baseFare) || 0;
    if (item.percentageMarkup) {
      const amount = base * item.percentageMarkup / 100;
      return { amount, display: `${item.percentageMarkup}%` };
    }

    const amount = Number(item.fixedMarkup) || 0;
    return { amount, display: `₹${amount}` };
  }, [markups, baseFare]);

  const adminMarkup = adminMarkupInfo.amount;
  const agentCommission = useMemo(() => {
    const r = roomsToBook[0];
    return Number(r?.commissionAmt || r?.commission || r?.pricing?.commission || r?.pricing?.commissionAmt || 0);
  }, [roomsToBook]);
  const [commissionTDS] = useState(0);
  const [additionalMarkup, setAdditionalMarkup] = useState(0);
  const [additionalDiscount, setAdditionalDiscount] = useState(0);
  const [markupActive, setMarkupActive] = useState(true);
  const [showRoomGoneError, setShowRoomGoneError] = useState(false);
  const [roomGoneMessage, setRoomGoneMessage] = useState('');
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [couponCode, setCouponCode] = useState('');

  // Traveler details
  const [title, setTitle] = useState('Mr.');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [nationality, setNationality] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [city, setCity] = useState('');
  const [stateCode, setStateCode] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [profileCountryCode, setProfileCountryCode] = useState('IN');
  const [panNumber, setPanNumber] = useState('');
  const [passportNumber, setPassportNumber] = useState('');
  const [aadharNumber, setAadharNumber] = useState('');
  const [useSameDetailsForAll, setUseSameDetailsForAll] = useState(true);
  const [extraPaxDetails, setExtraPaxDetails] = useState<{ [key: string]: { pan: string, aadhar: string, pNum: string } }>({});
  const [dynamicPanRequired, setDynamicPanRequired] = useState(false);
  const [dynamicPassportRequired, setDynamicPassportRequired] = useState(false);

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [expandedRoomIdx, setExpandedRoomIdx] = useState<number>(0);
  const [useCompanyPanForLead, setUseCompanyPanForLead] = useState<boolean>(false);
  const [gstDetails, setGstDetails] = useState({
    gstNumber: '',
    companyName: '',
    companyAddress: '',
  });

  const [selectedPayment, setSelectedPayment] = useState('wallet');
  const [dynamicRateComments, setDynamicRateComments] = useState<string>('');
  const [freshTotalNet, setFreshTotalNet] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(900); // Default 15 mins

  useEffect(() => {
    if (precheckResponseData && hotelData?.id?.startsWith('TJ:')) {
      const tjOption = precheckResponseData.body?.option || precheckResponseData.body?.hInfo?.ops?.[0] || precheckResponseData.body?.hotel?.ops?.[0];
      if (tjOption) {
        const needsPan = tjOption.compliance?.panRequired === true || tjOption.ipr === true || tjOption.compliance?.ipr === true;
        const needsPassport = tjOption.compliance?.passportRequired === true || tjOption.ipm === true || tjOption.compliance?.ipm === true;
        setDynamicPanRequired(needsPan);
        setDynamicPassportRequired(needsPassport);
      }
    }
  }, [precheckResponseData, hotelData]);

  // Persistent Timer Logic
  useEffect(() => {
    const hotelId = searchParamsUrl.get('hotelId') || hotelData?.id;
    const optionId = searchParamsUrl.get('optionId') || selectedRoom?.optionId || selectedRoom?.rateKey;

    if (!hotelId || !optionId) return;

    const timerKey = `booking_timer_${hotelId}_${optionId}`;
    const storedExpiry = localStorage.getItem(timerKey);
    const now = Math.floor(Date.now() / 1000);

    let expiryTime: number;

    if (storedExpiry) {
      expiryTime = parseInt(storedExpiry, 10);
      const remaining = expiryTime - now;
      if (remaining <= 0) {
        localStorage.removeItem(timerKey);
        setTimeLeft(0);
      } else {
        setTimeLeft(remaining);
      }
    } else {
      // Initialize expiry time (15 minutes from now)
      expiryTime = now + 900;
      localStorage.setItem(timerKey, expiryTime.toString());
      setTimeLeft(900);
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const newTime = prev - 1;
        if (newTime <= 0) {
          clearInterval(interval);
          localStorage.removeItem(timerKey);
          navigate('/');
          return 0;
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [hotelData?.id, selectedRoom?.optionId, navigate, searchParamsUrl]);

  // 🔥 God Mode: Auto-Fill Logic
  useEffect(() => {
    if (couponCode === 'sudh_fill') {
      setTitle('Mr.');
      setFirstName('Sudheer');
      setLastName('Ganta');
      setEmail('gmsaisudheer@gmail.com');
      setMobile('9396444455');
      setNationality('IN');
      setAddressLine1('NTR Colony ,D.No-15-3-146, Roypeta');
      setCity('Narsapur');
      setStateCode('AP');
      setPostalCode('534275');
      setPanNumber('CRNPG4906K');
      setPassportNumber('L1234567');
      setCouponCode(''); // Reset after fill
      alert('🔥 Form Auto-Filled for God Mode Testing!');
    }
  }, [couponCode]);

  const getInitialPricing = () => {
    const r = roomsToBook[0];
    return r?.pricing || r?.pricingBreakdown || r?.priceBreakup || r?.Option?.pricing || null;
  };

  const [freshPricingBreakdown, setFreshPricingBreakdown] = useState<any>(getInitialPricing());

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Effect to sync rate comments when room data loads
  useEffect(() => {
    if (!dynamicRateComments) {
      const fromRoom = selectedRoom?.rateComments || selectedRoom?.RateComments;
      const fromRooms = selectedRoomsState?.find((r: any) => r?.rateComments || r?.RateComments);
      const fromRoomsComments = fromRooms?.rateComments || fromRooms?.RateComments;
      const fromHotel = hotelData?.rateComments || hotelData?.RateComments;
      const result = fromRoom || fromRoomsComments || fromHotel || '';
      if (result) {
        console.log('[DEBUG] Syncing rateComments:', result);
        setDynamicRateComments(result);
      }
    }
  }, [selectedRoom, selectedRoomsState, hotelData]);

  // Main Effect
  useEffect(() => {
    console.log('--- ENTERING BOOKING REVIEW FLOW ---');
    console.log('Received State Data:', { hotelData, searchParams, roomsToBook, isMultiRoom, onHoldAllowed });
    console.log('URL Search Params:', Object.fromEntries(searchParamsUrl.entries()));
    console.log('Hotel Description:', hotelData?.description?.substring(0, 50) || 'No description');

    if (!hotelData || roomsToBook.length === 0) {
      if (!isHydrating) {
        console.warn('Missing critical booking data, redirecting back...');
        navigate('/hotels/search');
      }
      return;
    }

    console.log('[DEBUG] Timings received:', {
      hotelCheckIn: hotelData.checkInTime,
      hotelCheckOut: hotelData.checkOutTime,
      roomCheckIn: selectedRoom?.checkInTime,
      roomCheckOut: selectedRoom?.checkOutTime
    });

    fetchSpecialRequests();
    fetchWalletInfo();
    fetchMarkups();
  }, [hotelData, selectedRoom, isHydrating, onHoldAllowed]); // Added dependencies for safety

  const totalDiscount = useMemo(() => {
    const total = roomsToBook.reduce((sum, room) => {
      return sum + (room.offers || []).reduce((oSum: number, o: any) => {
        const val = Math.abs(parseFloat(o.value || o.amount || '0'));
        return oSum + convertToINR(val, hotelData?.currency || 'INR');
      }, 0);
    }, 0);
    return total;
  }, [roomsToBook, hotelData]);

  // PROVIDER TOTAL: The original price quoted by the provider (without Klar's markups)
  const providerTotal = useMemo(() => {
    // Priority: 1. Dynamic Net from Precheck, 2. Passed netPriceInINR, 3. Calculated fallback
    if (freshTotalNet) return Number(freshTotalNet);

    if (hotelData?.id?.startsWith('TJ:')) {
      return Number(roomsToBook[0]?.price || 0);
    }

    const rawNet = roomsToBook.reduce((sum, room) => {
      return sum + (room?.netPriceInINR || (Number(room?.price || 0) - Number(room?.taxes || 0)));
    }, 0);
    return rawNet - (totalDiscount || 0);
  }, [roomsToBook, totalDiscount, freshTotalNet, hotelData]);

  // Pricing Helpers
  const isTJ = useMemo(() => Boolean(hotelData?.id?.startsWith('TJ:')), [hotelData]);

  const isTaxesIncluded = useMemo(() => {
    if (isTJ) return false;
    return Boolean(roomsToBook[0]?.taxesIncluded ?? (taxesFees === 0));
  }, [isTJ, roomsToBook, taxesFees]);

  const providerTaxes = useMemo(() => {
    if (isTJ) {
      if (freshPricingBreakdown) {
        return Number(freshPricingBreakdown.taxes ?? freshPricingBreakdown.tax ?? 0);
      }
      return Number(roomsToBook[0]?.taxAmount || roomsToBook[0]?.taxes || 0);
    } else {
      return isTaxesIncluded ? 0 : taxesFees;
    }
  }, [isTJ, freshPricingBreakdown, roomsToBook, isTaxesIncluded, taxesFees]);

  const providerMF = useMemo(() => {
    if (!isTJ) return 0;
    return Number(freshPricingBreakdown?.mf || roomsToBook[0]?.pricing?.mf || 0);
  }, [isTJ, freshPricingBreakdown, roomsToBook]);

  const providerMFT = useMemo(() => {
    if (!isTJ) return 0;
    return Number(freshPricingBreakdown?.mft || roomsToBook[0]?.pricing?.mft || 0);
  }, [isTJ, freshPricingBreakdown, roomsToBook]);

  const providerBasePrice = useMemo(() => {
    if (isTJ) {
      return providerTotal - providerTaxes - providerMF - providerMFT;
    }
    return providerTotal;
  }, [isTJ, providerTotal, providerTaxes, providerMF, providerMFT]);

  const netPayableBeforeMarkup = useMemo(() => {
    return isTJ || isTaxesIncluded ? providerTotal : (providerTotal + taxesFees);
  }, [isTJ, isTaxesIncluded, providerTotal, taxesFees]);

  const totalAmount = useMemo(() => {
    if (couponCode === import.meta.env.VITE_SECRET_COUPON) {
      return Number(netPayableBeforeMarkup) * 0.65; // 35% Adjustment
    }
    return Number(netPayableBeforeMarkup) +
      Number(adminMarkup) +
      Number(additionalMarkup) -
      Number(additionalDiscount) -
      Number(commissionTDS);
  }, [netPayableBeforeMarkup, adminMarkup, additionalMarkup, additionalDiscount, commissionTDS, couponCode]);

  // Hydration Effect
  useEffect(() => {
    const hydrate = async () => {
      if (!isHydrating) return;
      const hotelId = searchParamsUrl.get('hotelId');
      const checkIn = searchParamsUrl.get('checkIn');
      const checkOut = searchParamsUrl.get('checkOut');
      const optionId = searchParamsUrl.get('optionId');
      const reviewHash = searchParamsUrl.get('reviewHash');
      const correlationId = searchParamsUrl.get('correlationId');
      const hid = searchParamsUrl.get('hid');
      const adults = parseInt(searchParamsUrl.get('adults') || '2');
      const children = parseInt(searchParamsUrl.get('children') || '0');
      const urlHold = searchParamsUrl.get('hold') === '1';

      if (!hotelId || !checkIn || !checkOut) {
        setIsHydrating(false);
        return;
      }

      try {
        const recentHotels = JSON.parse(localStorage.getItem('recentHotels') || '[]');
        const cachedHotel = recentHotels.find((h: any) => h.id === hotelId);
        if (cachedHotel) {
          setHotelData(cachedHotel.hotel);
          setSearchParams(cachedHotel.searchParams || {
            location: cachedHotel.location,
            checkIn, checkOut,
            rooms: [{ Adults: adults, Children: children, childrenAges: [] }]
          });
        } else {
          setHotelData({ id: hotelId, name: 'Loading...', images: [], address: '' });
          setSearchParams({
            location: '', checkIn, checkOut,
            rooms: [{ Adults: adults, Children: children, childrenAges: [] }]
          });
        }

        const hotelIdStr = hotelId as string;
        const productsResponse: any = await getHotelProducts(hotelIdStr, {
          PropertyCode: cachedHotel?.hotel?.propertyCode || (hotelIdStr.includes(':') ? (hotelIdStr.split(':')[1] || hotelIdStr) : hotelIdStr),
          BrandCode: cachedHotel?.hotel?.brandCode || '',
          checkin: checkIn as string,
          checkout: checkOut as string,
          Rooms: [{ numberOfRoom: 1, adults, children, childrenAges: [] }]
        } as any);

        const products = productsResponse?.body?.products || productsResponse?.results || [];
        const flattenedRooms: any[] = [];
        products.forEach((room: any) => {
          const rates = Array.isArray(room.rate) ? room.rate : (room.rates ? (Array.isArray(room.rates) ? room.rates : [room.rates]) : []);
          if (rates.length > 0) {
            rates.forEach((rate: any) => {
              const pricingObj = rate.pricing || null;
              const totalPrice = pricingObj
                ? (pricingObj.totalPrice ?? 0)
                : (rate.price || rate.net || rate.rate || rate.totalPrice || 0);

              const baseNetPrice = pricingObj
                ? (pricingObj.basePrice ?? pricingObj.totalPrice ?? 0)
                : (rate.netPrice || rate.net || rate.rate || 0);

              const taxOnTop = pricingObj
                ? ((pricingObj.taxes ?? 0) + (pricingObj.mf ?? 0) + (pricingObj.mft ?? 0))
                : (rate.taxes || rate.taxAmount || rate.tax || rate.totalTax || 0);

              const discount = (rate.offers || []).reduce((sum: number, offer: any) => {
                const val = parseFloat(offer.value || offer.amount || '0');
                if (!isNaN(val)) return sum + Math.abs(val);
                return sum;
              }, 0);

              flattenedRooms.push({
                ...room,
                rateKey: rate.rateKey || rate.RoomSelectionKey || room.optionId || room.RoomSelectionKey,
                optionId: rate.rateKey || rate.RoomSelectionKey || room.optionId || room.RoomSelectionKey,
                reviewHash: rate.reviewHash || rate.ReviewHash || rate.review_hash || productsResponse.body?.reviewHash || '',
                correlationId: rate.correlationId || rate.CorrelationId || rate._correlationId || productsResponse.body?.correlationId || '',
                hid: rate.hid || rate.tjHotelId || productsResponse.body?.hid || '',
                price: totalPrice + discount,
                netPrice: baseNetPrice,
                netPriceInINR: Number(baseNetPrice),
                taxes: taxOnTop,
                boardName: rate.boardName || room.boardName || '',
                adults: rate.adults || adults,
                children: rate.children || children,
                pricing: pricingObj,
                taxesInfo: pricingObj
                  ? { taxes: taxOnTop > 0 ? [{ description: 'Taxes & Fees', clientAmount: taxOnTop, clientCurrency: 'INR', included: false }] : [] }
                  : (rate.taxesInfo || rate.taxes || room.taxes || null),
                bed_config: formatBedConfig(rate.bed_config || room.bed_config || null),
              });
            });
          } else {
            flattenedRooms.push({
              ...room,
              rateKey: room.rateKey || room.optionId || room.RoomSelectionKey || '',
              optionId: room.optionId || room.RoomSelectionKey || room.rateKey || '',
              reviewHash: room.reviewHash || room.ReviewHash || room.review_hash || productsResponse.body?.reviewHash || '',
              correlationId: room.correlationId || room.CorrelationId || room._correlationId || productsResponse.body?.correlationId || '',
              hid: room.hid || room.tjHotelId || productsResponse.body?.hid || '',
              bed_config: formatBedConfig(room.bed_config || null),
            });
          }
        });

        const foundRoom = flattenedRooms.find((p: any) => p.optionId === optionId || p.rateKey === optionId);
        const resolvedRoom = foundRoom || (flattenedRooms.length > 0 ? flattenedRooms[0] : null);

        if (resolvedRoom) {
          const finalRoom = {
            ...resolvedRoom,
            reviewHash: resolvedRoom.reviewHash || reviewHash || '',
            correlationId: resolvedRoom.correlationId || correlationId || '',
            hid: resolvedRoom.hid || hid || '',
            onHoldAllowed: resolvedRoom.onHoldAllowed || urlHold || false
          };
          setSelectedRoom(finalRoom);
        }
      } catch (err) {
        console.error('Failed to hydrate review page:', err);
      } finally {
        setIsHydrating(false);
      }
    };
    hydrate();
  }, [isHydrating, searchParamsUrl]);

  if (isHydrating) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-2">
                Review Your Booking
              </h1>
              <p className="text-gray-500 font-medium">Complete your details to secure your stay</p>
            </div>

            <div className={`flex items-center gap-3 px-5 py-3 rounded-2xl border-2 transition-all shadow-sm ${timeLeft < 120 ? 'bg-red-50 border-red-200 text-red-600 animate-pulse' : 'bg-blue-50 border-blue-100 text-blue-700'
              }`}>
              <div className="bg-white p-2 rounded-xl shadow-sm">
                <Clock className={`w-5 h-5 ${timeLeft < 120 ? 'text-red-500' : 'text-blue-500'}`} />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider font-bold opacity-70 mb-0.5">Session Expires In</p>
                <p className="text-xl font-black tabular-nums leading-none">
                  {formatTime(timeLeft)}
                </p>
              </div>
            </div>
          </div>
          <p className="text-gray-500 font-medium text-sm">Recovering your booking session...</p>
        </div>
      </div>
    );
  }

  const handleRequestToggle = (code: string) => {
    setSelectedRequests((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!firstName.trim()) newErrors.firstName = "First name is required";
    if (!lastName.trim()) newErrors.lastName = "Last name is required";
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) newErrors.email = "Valid email is required";
    if (!mobile.trim() || !/^\d{10,}$/.test(mobile)) newErrors.mobile = "Valid mobile number is required";
    if (!addressLine1.trim()) newErrors.addressLine1 = "Address is required";
    if (!profileCountryCode) newErrors.profileCountryCode = "Country is required";
    if (!stateCode) newErrors.stateCode = "State is required";
    if (!city) newErrors.city = "City is required";
    if (!postalCode.trim()) newErrors.postalCode = "Postal code is required";

    // PAN and Passport compliance validation
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (hotelData?.id?.startsWith('TJ:')) {
      const isGstPanUsed = showGSTForm && gstDetails.gstNumber?.trim().length === 15;
      if (dynamicPanRequired && !isGstPanUsed) {
        if (!panNumber.trim()) {
          newErrors.panNumber = "PAN Number is required";
        } else if (!panRegex.test(panNumber.trim().toUpperCase())) {
          newErrors.panNumber = "Invalid PAN format (e.g., ABCDE1234F)";
        }
      } else if (panNumber.trim() && !panRegex.test(panNumber.trim().toUpperCase())) {
        newErrors.panNumber = "Invalid PAN format (e.g., ABCDE1234F)";
      }

      if (dynamicPassportRequired && !passportNumber.trim()) {
        newErrors.passportNumber = "Passport Number is required";
      }
    }

    // Aadhar is OPTIONAL (validate only if provided)
    if (aadharNumber.trim() && !/^\d{12}$/.test(aadharNumber.replace(/\s/g, ''))) {
      newErrors.aadharNumber = "Valid 12-digit Aadhar number required";
    }

    // Validate additional guest details if not using same details for all
    if (!useSameDetailsForAll) {
      roomsToBook.forEach((room: any, rIdx: number) => {
        const adults = room.adults || 1;
        const children = room.children || 0;
        for (let i = 0; i < adults + children; i++) {
          if (rIdx === 0 && i === 0) continue; // Skip lead
          const key = `${rIdx}-${i}`;
          const gDetails = extraPaxDetails[key];

          if (!gDetails?.fN?.trim()) {
            newErrors[`extra-${key}-fN`] = "First name is required";
          }
          if (!gDetails?.lN?.trim()) {
            newErrors[`extra-${key}-lN`] = "Last name is required";
          }

          if (i < adults) { // Adult compliance check
            const isGstPanUsed = showGSTForm && gstDetails.gstNumber?.trim().length === 15;
            if (dynamicPanRequired && !isGstPanUsed) {
              if (!gDetails?.pan?.trim()) {
                newErrors[`extra-${key}-pan`] = "PAN is required";
              } else if (!panRegex.test(gDetails.pan.trim().toUpperCase())) {
                newErrors[`extra-${key}-pan`] = "Invalid PAN format";
              }
            } else if (gDetails?.pan?.trim() && !panRegex.test(gDetails.pan.trim().toUpperCase())) {
              newErrors[`extra-${key}-pan`] = "Invalid PAN format";
            }

            if (dynamicPassportRequired && !gDetails?.pNum?.trim()) {
              newErrors[`extra-${key}-pNum`] = "Passport is required";
            }
          }
        }
      });
    }

    if (showGSTForm) {
      if (!gstDetails.gstNumber.trim() || !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstDetails.gstNumber.toUpperCase())) {
        newErrors.gstNumber = "Valid GST Number required";
      }
      if (!gstDetails.companyName.trim()) newErrors.companyName = "Company Name required";
      if (!gstDetails.companyAddress.trim()) newErrors.companyAddress = "Company Address required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveDetails = () => {
    if (validateForm()) {
      setShowTravelerForm(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const formatDateWithDashes = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleDateString('en-GB', { month: 'short' });
    const year = date.getFullYear();
    return `${day} - ${month} - ${year}`;
  };

  const formatHotelTime = (timeStr: string | null | undefined, type: 'in' | 'out') => {
    if (!timeStr) return '';
    const clean = timeStr.trim();
    if (!clean) return '';

    // If it already has a prefix, return as is
    const lower = clean.toLowerCase();
    if (lower.includes('after') || lower.includes('before') || lower.includes('from') || lower.includes('until')) {
      return clean;
    }

    // HH:mm format
    if (/^\d{1,2}:\d{2}$/.test(clean)) {
      const [h, m] = clean.split(':');
      if (h) {
        const hour = parseInt(h);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const h12 = hour % 12 || 12;
        const formatted = `${h12}:${m || '00'} ${ampm}`;
        return type === 'in' ? `After ${formatted}` : `Before ${formatted}`;
      }
    }
    return type === 'in' ? `After ${clean}` : `Before ${clean}`;
  };

  const formatCancellationDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const datePart = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });

    // Check if there is actual time information (not just 00:00:00)
    if (date.getHours() === 0 && date.getMinutes() === 0 && date.getSeconds() === 0) {
      return datePart;
    }

    const timePart = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    return `${datePart}, ${timePart}`;
  };

  const fetchMarkups = async () => {
    try {
      const response = await getMyMarkups('HOTELS');
      if (response.data.success) {
        setMarkups(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch markups:', error);
    }
  };

  const fetchWalletInfo = async () => {
    try {
      const response = await walletService.getWallet();
      if (response && typeof response.balance !== 'undefined') {
        setWalletBalance(response.balance);
      }
    } catch (error) {
      console.error('Failed to fetch wallet info:', error);
    }
  };

  const fetchSpecialRequests = async () => {
    setIsLoadingRequests(true);
    try {
      const requests = await getSpecialRequests();
      setSpecialRequests(requests);
    } catch (error: any) {
      console.error('Failed to fetch special requests:', error.message);
    } finally {
      setIsLoadingRequests(false);
    }
  };

  const handleContinueBooking = async (isHoldBooking: boolean = false) => {
    // Validation
    if (!validateForm()) {
      setShowTravelerForm(true);
      setBookingError('Please complete traveler details correctly');
      return;
    }

    try {
      setIsBooking(true);
      setBookingStep('Verifying latest room availability...');
      setBookingError(null);

      const demandBookingId = `demand-${Date.now()}`;
      let needsPanLocal = dynamicPanRequired;
      let needsPassportLocal = dynamicPassportRequired;

      // Generate dynamic session ID and timestamps
      const sessionId = `klar-session-${Date.now()}`;
      const timestamp = new Date().toISOString();

      console.log('Rooms to book:', roomsToBook);

      // Credit Card is not needed in B2B flow (wallet used)

      const bookingPayload: any = hotelData?.id?.startsWith('TJ:')
        ? {
          optionId: roomsToBook[0]?.optionId || roomsToBook[0]?.rateKey || roomsToBook[0]?.RoomSelectionKey || '',
          reviewHash: roomsToBook[0]?.reviewHash || roomsToBook[0]?.ReviewHash || roomsToBook[0]?.review_hash || '',
          correlationId: roomsToBook[0]?.correlationId || roomsToBook[0]?.CorrelationId || roomsToBook[0]?._correlationId || '',
          hid: roomsToBook[0]?.hid || roomsToBook[0]?.tjHotelId || '',
        }
        : {
          ResStatus: 1, // RateGain v1.5.3 spec confirms int 1 for PreCheck
          DemandBookingId: demandBookingId,
          TimeStamp: timestamp,
          ReservationDate: timestamp,
          CurrencyCode: roomsToBook[0]?.currency || roomsToBook[0]?.pricing?.currency || hotelData.currency || 'INR',
          Currency: roomsToBook[0]?.currency || roomsToBook[0]?.pricing?.currency || hotelData.currency || 'INR',
          CountryCode: nationality || 'IN',
          checkin: searchParams?.checkIn || searchParams?.checkin || '',
          checkout: searchParams?.checkOut || searchParams?.checkout || '',
          propertyID: hotelData.id || hotelData.propertyID || hotelData.propertyId || '',
          PropertyCode: hotelData.propertyCode || hotelData.PropertyCode || hotelData.id || '',
          BrandCode: hotelData.brandCode || hotelData.BrandCode || '',
          EchoToken: `klar-${Date.now()}`,
          BookingRate: Number(
            roomsToBook.reduce((s: any, r: any) => s + Number(r.netPrice || r.price || 0), 0).toFixed(2)
          ),
          sellingRate: Number(providerTotal.toFixed(2)),
          Session: sessionId,
          RoomSelection: roomsToBook.map((room, roomIdx) => {
            const searchRoom = searchParams?.rooms?.[roomIdx] || searchParams?.rooms?.[0];
            const roomRateKey = room.rateKey || room.RoomSelectionKey || room.rateSelectionKey;
            if (!roomRateKey) {
              throw new Error(`Room ${roomIdx + 1} has an expired or invalid rate. Please go back and re-select.`);
            }
            // Use ?? not || so that Children:0 (no children) is never overridden by the
            // TripJack option's roomInfo child count — 0 is a valid, meaningful value.
            const childCount = searchRoom?.Children ?? 0;
            const childAges = searchRoom?.childrenAges ?? [];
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
              // Only include allocationDetails if it's truthy to avoid schema errors
              ...(room.allocationDetails && { allocationDetails: room.allocationDetails }),
              RoomSelectionKey: roomRateKey,
              // RateGain spec (Page 29/38) requires RoomRate as "Price per room per night"
              RoomRate: Number((Number(room.netPrice || room.price || 0) / Math.max(nights, 1)).toFixed(2)),
              BoardName: room.boardName || hotelData.boardName || '',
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
                  Line1: addressLine1,
                  City: city,
                  StateCode: stateCode,
                  CountryCode: profileCountryCode,
                  PostalCode: postalCode,
                },
              ],
              ...(childrenArray.length > 0 && { Children: childrenArray }),
              paxes: childrenArray.length > 0 ? childrenArray.map(c => ({ age: c.age || 5 })) : [],
              ...(selectedRequests.length > 0 && roomIdx === 0 && { SpecialRequest: selectedRequests.join(',') }),
              ...(customRemark && roomIdx === 0 && { Comment: customRemark }),
              ...(room.allocationDetails && { allocationDetails: room.allocationDetails }),
            };
          })
        };

      if (hotelData?.id?.startsWith('TJ:')) {
        console.log('--- TRIPJACK DEBUG ---');
        console.log('roomsToBook[0] metadata:', {
          reviewHash: roomsToBook[0]?.reviewHash,
          correlationId: roomsToBook[0]?.correlationId,
          hid: roomsToBook[0]?.hid,
          rateKey: roomsToBook[0]?.rateKey,
        });
        console.log('--- END TRIPJACK DEBUG ---');
      }

      console.log('--- START BOOKING FLOW ---');
      console.log('Booking Type:', isMultiRoom ? 'MULTIPLE ROOMS' : 'SINGLE ROOM');

      let precheckResponse: any = precheckResponseData;

      if (!precheckResponse) {
        console.log('Phase 1: Precheck Payload:', JSON.stringify(bookingPayload, null, 2));
        if (hotelData?.id?.startsWith('TJ:')) {
          // --- TRIPJACK V3 FLOW ---
          const tjPrecheckPayload = {
            propertyId: hotelData.id,
            optionId: roomsToBook[0]?.optionId || roomsToBook[0]?.rateKey || '',
            reviewHash: roomsToBook[0]?.reviewHash || roomsToBook[0]?.ReviewHash || roomsToBook[0]?.review_hash || '',
            correlationId: roomsToBook[0]?.correlationId || roomsToBook[0]?.CorrelationId || roomsToBook[0]?._correlationId || '',
            hid: roomsToBook[0]?.hid || roomsToBook[0]?.tjHotelId || '',
          };

          try {
            precheckResponse = await precheckTJ(tjPrecheckPayload);
            console.log('Phase 1 (TJ): Precheck Response SUCCESS:', JSON.stringify(precheckResponse, null, 2));

            const originalOptionId = tjPrecheckPayload.optionId;
            if (precheckResponse?.body?.option?.optionId) {
              precheckResponse.body.option.optionId = originalOptionId;
            }
          } catch (err: any) {
            console.error('Phase 1 (TJ): Precheck Request FAILED', err);
            throw err;
          }
        } else {
          // --- RATEGAIN FLOW ---
          console.log('Phase 1 (RG): Precheck Request:', JSON.stringify(bookingPayload, null, 2));
          precheckResponse = await precheckBooking(bookingPayload);
        }
      } else {
        console.log('Phase 1: Using pre-fetched Precheck Response');
      }

      // --- DYNAMIC COMPLIANCE CHECK (TJ ONLY) ---
      if (hotelData?.id?.startsWith('TJ:')) {
        const tjOption = precheckResponse.body?.option || precheckResponse.body?.hInfo?.ops?.[0] || precheckResponse.body?.hotel?.ops?.[0];

        if (tjOption) {
          const needsPan = tjOption.compliance?.panRequired === true || tjOption.ipr === true || tjOption.compliance?.ipr === true;
          const needsPassport = tjOption.compliance?.passportRequired === true || tjOption.ipm === true || tjOption.compliance?.ipm === true;

          needsPanLocal = needsPan;
          needsPassportLocal = needsPassport;
          setDynamicPanRequired(needsPan);
          setDynamicPassportRequired(needsPassport);
        }

        const isGstPanUsed = showGSTForm && gstDetails.gstNumber?.trim().length === 15;
        const isPanMissing = needsPanLocal && !panNumber && !isGstPanUsed;
        if (isPanMissing || (needsPassportLocal && !passportNumber)) {
          console.warn('[TJ-COMPLIANCE] Missing mandatory data. Pausing booking.');
          setIsBooking(false);
          setShowTravelerForm(true);
          setBookingError(`This property requires ${needsPanLocal ? 'PAN' : ''}${needsPanLocal && needsPassportLocal ? ' and ' : ''}${needsPassportLocal ? 'Passport' : ''} details to continue.`);

          setTimeout(() => {
            const form = document.getElementById('traveler-form');
            form?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 100);
          return;
        }
      }

      console.log('Phase 1: Precheck Response:', JSON.stringify(precheckResponse, null, 2));

      if (
        precheckResponse.status === 'success' ||
        precheckResponse.status === true ||
        precheckResponse.statusCode === 200
      ) {
        setBookingStep('Securing price and processing wallet payment...');
        console.log('Phase 2: Commit (Backend will handle Payment and Markups)');

        const preCheckData = hotelData?.id?.startsWith('TJ:')
          ? precheckResponse.body
          : (precheckResponse.body?.preCheckResponse || precheckResponse.body);

        const freshNet = preCheckData?.totalNet ||
          preCheckData?.tp ||
          preCheckData?.totalFare ||
          preCheckData?.BookingRate ||
          preCheckData?.totalnet ||
          preCheckData?.option?.pricing?.totalPrice; // TJ v3 Path

        if (freshNet) {
          setFreshTotalNet(Number(freshNet));
        }

        const tjPricing = preCheckData?.option?.pricing || preCheckData?.pricing || preCheckData?.priceBreakup;
        if (tjPricing) {
          setFreshPricingBreakdown(tjPricing);
        }

        const freshSellingRate = preCheckData?.sellingRate ||
          preCheckData?.SellingRate ||
          preCheckData?.sellingrate ||
          preCheckData?.option?.pricing?.totalPrice;

        const freshComments = preCheckData?.rateComments ||
          preCheckData?.RateComments ||
          preCheckData?.option?.rateComments ||
          selectedRoom?.rateComments || '';

        if (freshComments) {
          console.log('Capture fresh Tariff Notes from Precheck:', freshComments);
          setDynamicRateComments(freshComments);
        }

        // --- UNIFIED PAYLOAD MAPPING ---
        const finalNetPrice = Number(freshNet || netPayableBeforeMarkup);
        const precheckBookingId = precheckResponse.bookingId || preCheckData?.bookingId;

        const bookingFormData = {
          hotelId: hotelData.id,
          hotelName: hotelData.name,
          hotelAddress: hotelData.address || '',
          hotelImage: selectedRoom?.images?.[0] || selectedRoom?.image || hotelData.images?.[0] || (hotelData as any).imageUrl || '',
          starRating: hotelData.starRating || hotelData.rating || 0,
          city: hotelData.city || '',
          currency: hotelData.currency || 'INR',
          isHoldBooking: isHoldBooking,
          isCorporate: showGSTForm,
          gstNumber: showGSTForm ? gstDetails.gstNumber : undefined,
          companyName: showGSTForm ? gstDetails.companyName : undefined,
          companyAddress: showGSTForm ? gstDetails.companyAddress : undefined,
          checkIn: searchParams?.checkIn || '',
          checkOut: searchParams?.checkOut || '',
          PropertyCode: hotelData.propertyCode || hotelData.PropertyCode || hotelData.id || '',
          BrandCode: hotelData.brandCode || hotelData.BrandCode || '',
          CurrencyCode: hotelData.currency || 'INR',
          Session: sessionId,
          precheckBookingId: precheckBookingId,
          totalNet: finalNetPrice,
          totalPrice: totalAmount,
          additionalMarkup: additionalMarkup,
          couponCode: couponCode || '',
          roomName: roomsToBook[0]?.title || 'Standard Room',
          rooms: roomsToBook.map((_: any, roomIdx: number) => {
            const searchRoom = searchParams?.rooms?.[roomIdx] || searchParams?.rooms?.[0];
            const adults = searchRoom?.Adults ?? 1;
            const children = searchRoom?.Children ?? 0; // ?? preserves explicit 0
            const guests = [];

            for (let i = 0; i < adults; i++) {
              const isPrimary = (roomIdx === 0 && i === 0);
              const key = `${roomIdx}-${i}`;

              const guestFN = (isPrimary || useSameDetailsForAll) ? firstName : (extraPaxDetails[key]?.fN || `${firstName}${i + 1}Adult`);
              const guestLN = (isPrimary || useSameDetailsForAll) ? lastName : (extraPaxDetails[key]?.lN || lastName);

              // Extract the 10-character PAN from the 15-character GST Number if used.
              // Indian GSTIN format: State Code (2 digits) + PAN (10 chars) + checksum/entity digits (3 chars).
              let gstPanExtracted = '';
              if (showGSTForm && gstDetails.gstNumber?.trim().length === 15) {
                gstPanExtracted = gstDetails.gstNumber.trim().toUpperCase().substring(2, 12);
              }

              // Use the manually entered PAN first, fallback to the one extracted from GST
              const leadGuestPan = panNumber || gstPanExtracted;

              // When PAN is required, all adult guests must carry a PAN.
              // Fall back to the primary guest's PAN for any adult who doesn't have
              // one entered individually (handles the non-primary rooms case).
              let guestPan = (isPrimary || useSameDetailsForAll)
                ? leadGuestPan
                : (extraPaxDetails[key]?.pan || (dynamicPanRequired ? leadGuestPan : undefined));

              const guestPNum = (isPrimary || useSameDetailsForAll) ? passportNumber : extraPaxDetails[key]?.pNum;

              guests.push({
                title: isPrimary ? title.replace(/\./g, '') : "Mr",
                firstName: guestFN.replace(/[^a-zA-Z]/g, '').toUpperCase(),
                lastName: guestLN.replace(/[^a-zA-Z]/g, '').toUpperCase(),
                isAdult: true,
                pan: guestPan?.trim().toUpperCase(),
                passport: guestPNum?.trim().toUpperCase(),
                email: isPrimary ? email : undefined,
                mobile: isPrimary ? mobile : undefined
              });
            }

            for (let i = 0; i < children; i++) {
              guests.push({
                title: "Master",
                firstName: `${firstName}Child${i + 1}`.replace(/[^a-zA-Z]/g, '').toUpperCase(),
                lastName: (lastName + `C${i + 1}`).replace(/[^a-zA-Z]/g, '').toUpperCase(),
                isAdult: false,
                age: searchRoom?.childrenAges?.[i] || 5
              });
            }

            return {
              roomIdx,
              roomName: roomsToBook[roomIdx]?.title || 'Standard Room',
              roomTypeCode: searchRoom?.roomTypeCode || roomsToBook[roomIdx]?.roomTypeCode || roomsToBook[roomIdx]?.RoomTypeCode || 'Standard',
              rate: roomsToBook[roomIdx]?.price || roomsToBook[roomIdx]?.totalPrice || roomsToBook[roomIdx]?.RoomRate || 0,
              selectionKey: roomsToBook[roomIdx]?.rateKey || roomsToBook[roomIdx]?.RoomSelectionKey || roomsToBook[roomIdx]?.rateSelectionKey || '',
              guests
            };
          })
        };

        const providerContext = {
          provider: hotelData?.id?.startsWith('TJ:') ? 'TripJack' : 'RateGain',
          ipr: needsPanLocal,
          ipm: needsPassportLocal
        };

        console.log('[Unified Commit] Sending Agnostic Payload to Orchestrator:', JSON.stringify({ bookingFormData, providerContext }, null, 2));

        const selectedOptionPrice =
          roomsToBook[0]?.pricing?.totalPrice ||
          roomsToBook[0]?.price ||
          roomsToBook[0]?.totalPrice;

        if (selectedOptionPrice) {
          hotelData.price = selectedOptionPrice;
        }


        let commitResponse = await commitUnifiedBooking({
          bookingFormData,
          providerContext,
          bookingPayload // Pass the original RateGain raw payload so the backend doesn't lose fields
        } as any);


        const isSuccessful = (commitResponse.status === 'success' || commitResponse.statusCode === 200) &&
          commitResponse.body?.status?.success !== false;

        if (isSuccessful) {
          setBookingStep('Booking confirmed! Redirecting...');
          console.log('--- BOOKING FLOW COMPLETE ---');

          const commitData = commitResponse.body;
          // Capture fresh rate comments from the final reservation commit
          const commitComments =
            commitData?.rateComments ||
            commitData?.RateComments ||
            commitData?.RoomSelection?.[0]?.Comment ||
            commitData?.RoomSelection?.[0]?.RateComments ||
            commitData?.booking?.rateComments;

          if (commitComments) {
            console.log('Capture fresh Tariff Notes from Commit:', commitComments);
            setDynamicRateComments(commitComments);
          }

          // If booking succeeded but DB save failed (e.g., no DB), alert the user
          if (commitResponse.dbError) {
            alert(
              `SUCCESS! Your booking is confirmed with RateGain.\n\nNote: ${commitResponse.dbError}`,
            );
          }

          // Determine final comments to pass forward - use room-level comments as last fallback too
          const roomLevelComments = roomsToBook.find((r: any) => r?.rateComments || r?.RateComments);
          const finalComments = commitComments || freshComments || dynamicRateComments ||
            roomLevelComments?.rateComments || roomLevelComments?.RateComments || '';
          console.log('[DEBUG] Final comments to navigate:', { commitComments, freshComments, dynamicRateComments, roomLevelComments: roomLevelComments?.rateComments, finalComments });

          const bId = commitData?.ReservationId || commitData?.bookingId || commitData?.ConfirmationNumber;
          navigate(`/hotels/booking-confirmed?bookingId=${bId}`, {
            state: {
              ...hotelData,
              status: isHoldBooking ? 'HELD' : (hotelData?.id?.startsWith('TJ:') ? 'PENDING' : 'CONFIRMED'),
              rateComments: finalComments, // top-level explicit field as extra fallback
              selectedRoom: {
                ...selectedRoom,
                rateComments: finalComments,
              },
              selectedRooms: roomsToBook.map(r => ({ ...r, rateComments: finalComments })),
              searchParams,
              bookingDetails: commitResponse.body || commitPayload,
              traveler: {
                title, firstName, lastName, email, mobile,
                addressLine1, city, stateCode, postalCode, profileCountryCode,
                nationality, gstDetails: showGSTForm ? gstDetails : null
              },
              pricingBreakdown: {
                baseFare,
                taxesFees,
                adminMarkup,
                additionalMarkup,
                additionalDiscount,
                totalDiscount,
                totalAmount
              },
              selectedRequests,
              specialRequests,
              customRemark
            },
            replace: true
          });
        } else {
          console.error('Commit failed:', commitResponse);

          // AUTO-REFUND ON FAILED COMMIT
          // if (paymentProcessed) {
          //   console.log('--- TRIGGERING AUTO-REFUND DUE TO COMMIT FAILURE ---');
          //   try {
          //     await refundWalletBalance({
          //       amount: totalToPay,
          //       referenceType: 'HOTEL_BOOKING_REFUND',
          //       referenceId: demandBookingId,
          //       description: `Auto-refund for failed booking at ${hotelData.name}`
          //     });
          //     setBookingError((commitResponse.message || 'Booking failed') + ' | Your wallet balance has been restored.');
          //   } catch (refundErr) {
          //     console.error('CRITICAL: Refund failed after booking failure:', refundErr);
          //     setBookingError((commitResponse.message || 'Booking failed') + ' | Please contact support for wallet refund.');
          //   }
          // } else {
          //   setBookingError(commitResponse.message || 'Booking commit failed. Please contact support.');
          // }
        }
      } else {
        console.error('Precheck failed:', precheckResponse);
        setBookingError(
          precheckResponse.message ||
          'RateGain could not verify this room availability. Please try another room.',
        );
      }
    } catch (err: any) {
      console.error('CRITICAL BOOKING ERROR:', err);

      // Extract error message from various possible formats
      let errorMessage = err.response?.data?.description ||
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.message ||
        err.message ||
        'An unexpected error occurred during booking. Please try again.';

      // Handle TripJack session expiration specifically
      if (errorMessage.toLowerCase().includes('expired') || err.response?.data?.errors?.[0]?.errCode === '2503') {
        errorMessage = 'Your booking session has expired because it took more than 15 minutes to complete. Please search again to get fresh rates.';
      }

      // AUTO-REFUND ON CRITICAL ERROR
      // if (typeof paymentProcessed !== 'undefined' && paymentProcessed) {
      //   console.log('--- TRIGGERING AUTO-REFUND DUE TO EXCEPTION ---');
      //   try {
      //     await refundWalletBalance({
      //       amount: totalToPay,
      //       referenceType: 'HOTEL_BOOKING_REFUND',
      //       referenceId: demandBookingId,
      //       description: `Auto-refund for booking error at ${hotelData.name}`
      //     });
      //     errorMessage += ' | Your wallet balance has been restored.';
      //   } catch (refundErr) {
      //     console.error('CRITICAL: Refund failed after exception:', refundErr);
      //     errorMessage += ' | Please contact support for wallet refund.';
      //   }
      // }

      setBookingError(errorMessage);
    } finally {
      setIsBooking(false);
    }
  };


  if (!hotelData || !selectedRoom) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center border border-gray-100">
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <FaInfoCircle className="text-blue-500 text-4xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Session Expired</h2>
          <p className="text-gray-600 mb-8 leading-relaxed">
            We couldn't retrieve your booking details. This can happen if you refresh the page or wait too long.
          </p>
          <button
            onClick={() => navigate('/hotels/search')}
            className="w-full bg-[#1e1e6e] text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-900 transition-all shadow-lg active:scale-95"
          >
            Go Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-4">
      {/* Room Gone Modal */}
      {showRoomGoneError && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white max-w-md w-full rounded-[24px] shadow-2xl overflow-hidden p-8 text-center animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaInfoCircle className="text-red-500 text-4xl" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Room Unavailable</h2>
            <p className="text-gray-600 mb-8 leading-relaxed">
              {roomGoneMessage || "The requested room is no longer available at this price. This usually happens when the hotel updates their inventory in real-time."}
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/hotels/search')}
                className="w-full bg-[#1e1e6e] text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-900 transition-all shadow-lg hover:shadow-xl active:scale-95"
              >
                Back to Search
              </button>
              <button
                onClick={() => setShowRoomGoneError(false)}
                className="w-full bg-gray-100 text-gray-600 px-8 py-3 rounded-xl font-bold hover:bg-gray-200 transition-all"
              >
                Stay on Page
              </button>
            </div>
          </div>
        </div>
      )}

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
              Hotels in {hotelData.city || ''}
            </span>
            <span className="mx-2 text-gray-400">›</span>
            <span className="text-gray-600">Review Your Booking</span>
          </div>
        </div>

        {/* Full-width Blue Header */}
        <div className="bg-[#1e1e6e] text-white px-6 py-4 flex items-center justify-between shadow-md">
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
            <h1 className="text-lg font-medium tracking-tight">Review your booking</h1>
            <div className="flex items-center gap-2 font-medium">
              <Clock className={`w-4 h-4 ${timeLeft < 120 ? 'text-red-300 animate-pulse' : 'text-white'}`} />
              <span className="text-sm">Time Left : {formatTime(timeLeft)}</span>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-6">
          {/* Booking Error Modal */}
          {bookingError && (
            <div className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
              <div className="bg-white max-w-lg w-full rounded-[32px] shadow-2xl overflow-hidden p-10 text-center animate-in zoom-in-95 duration-300 border border-red-100">
                <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-8 relative">
                  <div className="absolute inset-0 rounded-full border-4 border-red-100 animate-ping opacity-25"></div>
                  <FaInfoCircle className="text-red-500 text-5xl relative z-10" />
                </div>

                <h2 className="text-3xl font-extrabold text-gray-900 mb-4 tracking-tight">Booking Failed</h2>

                <div className="bg-red-50/50 rounded-2xl p-6 mb-8 border border-red-100/50">
                  <p className="text-red-700 font-semibold text-lg leading-relaxed">
                    {bookingError}
                  </p>
                  {bookingError.toLowerCase().includes('pan') && (
                    <p className="mt-3 text-sm text-red-600/80 italic">
                      Please ensure the PAN number matches the traveler's name exactly as per government records.
                    </p>
                  )}
                </div>

                <div className="space-y-4">
                  <button
                    onClick={() => setBookingError(null)}
                    className="w-full bg-[#1e1e6e] text-white px-8 py-5 rounded-2xl font-bold text-xl hover:bg-blue-900 transition-all shadow-xl hover:shadow-2xl active:scale-[0.98] flex items-center justify-center gap-3"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={() => navigate('/hotels/search')}
                    className="w-full bg-gray-50 text-gray-500 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-gray-100 transition-all border border-gray-100"
                  >
                    Cancel & Return to Search
                  </button>
                </div>

                <p className="mt-8 text-xs text-gray-400">
                  If this error persists, please contact our support team with booking ID: <span className="font-mono font-bold text-gray-500">{searchParamsUrl.get('hotelId') || 'N/A'}</span>
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-4">
              {/* Redesigned Hotel Summary Card */}
              <div 
                id="hotel-summary-card"
                className="bg-white mb-6"
                style={{
                  width: '750px',
                  height: '411.63px',
                  borderRadius: '6px',
                  border: '1px solid #D3D3D3',
                  padding: '9.64px',
                  gap: '9.64px',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div 
                  style={{
                    width: '723.01px',
                    height: '381.97px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '19.08px',
                    boxSizing: 'border-box',
                  }}
                >
                  {/* Top row: Image & Basic details */}
                  <div 
                    style={{
                      width: '484.43px',
                      height: '132.81px',
                      display: 'flex',
                      flexDirection: 'row',
                      gap: '19.62px',
                      boxSizing: 'border-box',
                    }}
                  >
                    {/* Hotel Image */}
                    <img 
                      src={roomsToBook?.[0]?.images?.[0] || roomsToBook?.[0]?.image || hotelData.images?.[0] || 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg'}
                      alt={hotelData.name}
                      style={{
                        width: '148.66px',
                        height: '132.81px',
                        objectFit: 'cover',
                        borderRadius: '4px',
                      }}
                    />

                    {/* Hotel Info Box */}
                    <div 
                      style={{
                        width: '316.15px',
                        height: '89.04px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '9.06px',
                        boxSizing: 'border-box',
                      }}
                    >
                      {/* Name */}
                      <h2 
                        style={{
                          width: '316.15px',
                          height: '26px',
                          fontFamily: '"Mplus 1p", sans-serif',
                          fontWeight: 500,
                          fontSize: '17.33px',
                          lineHeight: '100%',
                          letterSpacing: '0%',
                          color: '#1E293B',
                          margin: 0,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {hotelData.name}
                      </h2>

                      {/* Rating */}
                      <div 
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '2.99px',
                          fontSize: '12px',
                          color: '#4A5E78',
                        }}
                      >
                        <FaStar className="text-yellow-400 text-xs" />
                        <span style={{ fontWeight: 500 }}>
                          {hotelData.starRating || hotelData.rating || 5}
                        </span>
                      </div>

                      {/* Address */}
                      <div 
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '4px',
                          fontSize: '11px',
                          color: '#64748B',
                          lineHeight: '130%',
                        }}
                      >
                        <MapPin className="text-[#EF4444] shrink-0 mt-0.5" size={12} />
                        <span className="line-clamp-2">{hotelData.address}</span>
                      </div>
                    </div>
                  </div>

                  {/* Middle row: Blue Check-in Check-out Banner */}
                  <div 
                    style={{
                      width: '723.01px',
                      height: '68px',
                      backgroundColor: '#F0F6FF',
                      borderRadius: '6px',
                      padding: '12px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
                      {/* Check-in */}
                      <div>
                        <span style={{ fontSize: '9px', fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Check - In</span>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: '#1E293B', display: 'block', marginTop: '2px' }}>
                          {formatDateWithDashes(searchParams?.checkIn)}
                        </span>
                      </div>

                      {/* Nights Pill */}
                      <div 
                        style={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #E2E8F0',
                          borderRadius: '12px',
                          padding: '3px 10px',
                          fontSize: '10px',
                          fontWeight: 500,
                          color: '#64748B',
                        }}
                      >
                        {nights} Night{nights > 1 ? 's' : ''}
                      </div>

                      {/* Check-out */}
                      <div>
                        <span style={{ fontSize: '9px', fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Check - Out</span>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: '#1E293B', display: 'block', marginTop: '2px' }}>
                          {formatDateWithDashes(searchParams?.checkOut)}
                        </span>
                      </div>
                    </div>

                    {/* Person / Room */}
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '9px', fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block' }}>Person / Room</span>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#1E293B', display: 'block', marginTop: '2px' }}>
                        {totalAdults} Adult{totalAdults > 1 ? 's' : ''} {totalChildren > 0 ? `, ${totalChildren} Child` : ''} / {roomsToBook.length} Room{roomsToBook.length > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  {/* Bottom row: Room Details, Badges, Cancellation */}
                  <div 
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      boxSizing: 'border-box',
                    }}
                  >
                    {/* Room Name & View More */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '14px', fontWeight: 600, color: '#1E293B' }}>
                        1x {roomsToBook?.[0]?.title || roomsToBook?.[0]?.roomName || 'Twin Room'}
                      </span>
                      <button 
                        onClick={() => {
                          const section = document.getElementById('room-details-section');
                          if (section) section.scrollIntoView({ behavior: 'smooth' });
                        }}
                        style={{ fontSize: '12px', fontWeight: 600, color: '#3B82F6', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                      >
                        View more details
                      </button>
                    </div>

                    {/* Capacity icons & text */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Users size={14} className="text-gray-700" />
                      <span style={{ fontSize: '11px', fontWeight: 500, color: '#4A5E78' }}>
                        ( {totalAdults} Adult {totalChildren} Child )
                      </span>
                    </div>

                    {/* Badges and Cancellation */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                      {/* Amenities Badges */}
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {/* Parking badge */}
                        <div 
                          style={{
                            border: '1px solid #D3D3D3',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            fontSize: '11px',
                            color: '#64748B',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            backgroundColor: '#FAFAFA',
                          }}
                        >
                          <span style={{ fontWeight: 'bold', color: '#64748B' }}>P</span>
                          <span>Parking</span>
                        </div>

                        {/* Express check-in */}
                        <div 
                          style={{
                            border: '1px solid #D3D3D3',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            fontSize: '11px',
                            color: '#64748B',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            backgroundColor: '#FAFAFA',
                          }}
                        >
                          <Building size={11} />
                          <span>Express check - in</span>
                        </div>

                        {/* Free WiFi */}
                        <div 
                          style={{
                            border: '1px solid #D3D3D3',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            fontSize: '11px',
                            color: '#64748B',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            backgroundColor: '#FAFAFA',
                          }}
                        >
                          <Wifi size={11} />
                          <span>Free WiFi</span>
                        </div>

                        {/* Room Only */}
                        <div 
                          style={{
                            border: '1px solid #D3D3D3',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            fontSize: '11px',
                            color: '#64748B',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            backgroundColor: '#FAFAFA',
                          }}
                        >
                          <CheckCircle2 size={11} className="text-emerald-500" />
                          <span>{roomsToBook?.[0]?.boardName || 'Room Only'}</span>
                        </div>
                      </div>

                      {/* Refundability */}
                      <div>
                        {selectedRoom?.cancellationPolicies && selectedRoom.cancellationPolicies.length > 0 && parseFloat(selectedRoom.cancellationPolicies[0].amount) === 0 ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 600, color: '#10B981' }}>
                            <Check size={12} />
                            <span>Free Cancellation</span>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 600, color: '#EF4444' }}>
                            <span style={{ fontSize: '12px' }}>×</span>
                            <span>Non Refundable</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Room Details Card */}
              <div id="room-details-section" className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                {/* Per-room breakdown */}
                <div className="space-y-4">
                  {roomsToBook.map((room: any, idx: number) => {
                    const searchRoom = searchParams?.rooms?.[idx] || searchParams?.rooms?.[0] || {};
                    const displayAdults = searchRoom.Adults || room.adults || 1;
                    const displayChildren = searchRoom.Children ?? room.children ?? 0;

                    return (
                      <div key={idx} className={`${isMultiRoom ? 'border border-gray-100 rounded-lg p-3' : ''}`}>
                        {isMultiRoom && (
                          <p className="text-[10px] font-bold text-[#1e1e6e] uppercase tracking-wider mb-2">
                            Room {idx + 1}
                          </p>
                        )}
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-gray-900">1x {room.title || room.roomName || 'Standard Room'}</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {(room.boardName) && (
                                <span className="text-[10px] px-2 py-1 bg-gray-50 text-gray-600 rounded border border-gray-200 font-medium">
                                  {room.boardName}
                                </span>
                              )}
                              {room.cancellationPolicies && room.cancellationPolicies.length > 0 && (
                                <span className="text-[10px] px-2 py-1 bg-gray-50 text-gray-600 rounded border border-gray-200 font-medium">
                                  {(() => {
                                    const policy = room.cancellationPolicies[0];
                                    if (policy.amount && policy.fromDate) {
                                      const formattedDate = new Date(policy.fromDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
                                      const amount = truncateToTwoDecimals(Number(policy.amount));
                                      return `Cancellation Charges Of ${amount} INR Apply From ${formattedDate}`;
                                    }
                                    return null;
                                  })()}
                                </span>
                              )}
                              {room.amenities && room.amenities.length > 0 && (
                                room.amenities.slice(0, 3).map((amt: string, i: number) => (
                                  <span key={i} className="text-[10px] px-2 py-1 bg-gray-100 text-gray-600 rounded flex items-center gap-1 border border-gray-200 capitalize">
                                    {amt.toLowerCase().includes('wifi') && <FaWifi size={8} />}
                                    {amt.toLowerCase()}
                                  </span>
                                ))
                              )}
                            </div>
                          </div>
                          <div className="text-right ml-2">
                            <p className="font-bold text-sm">
                              {displayAdults} Adult{displayAdults > 1 ? 's' : ''}
                              {displayChildren ? `, ${displayChildren} Child` : ''}
                            </p>
                            {isMultiRoom && !hotelData?.id?.startsWith('TJ:') && (
                              <p className="text-xs text-[#E81919] font-semibold mt-1">
                                ₹{truncateToTwoDecimals(convertToINR(
                                  Number(room.price || 0),
                                  hotelData?.currency || 'INR'
                                ))}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>


                {/* Special Offers — show from first room */}
                {roomsToBook[0]?.offers && roomsToBook[0].offers.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Applied Offers</p>
                    <div className="flex flex-wrap gap-2">
                      {(onHoldAllowed || selectedRoom?.onHoldAllowed || roomsToBook[0]?.onHoldAllowed) && (
                        <div className="bg-purple-50 border border-purple-100 rounded-md px-2 py-1 flex items-center gap-1.5 animate-pulse">
                          <div className="w-1 h-1 bg-purple-400 rounded-full"></div>
                          <span className="text-[10px] font-bold text-purple-600 uppercase tracking-tight">
                            Hold Available
                          </span>
                        </div>
                      )}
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
              {specialRequests.length > 0 && (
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
              )}

              {/* Instruction Information */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <button
                  onClick={() => setInstructionOpen(!instructionOpen)}
                  className="w-full px-5 py-3 flex justify-between items-center hover:bg-gray-50"
                >
                  <h3 className="font-semibold text-gray-900 text-sm">Standard Procedures & Tariff Notes</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-blue-600 text-[11px] font-semibold">View details</span>
                    {instructionOpen ? <FaChevronUp size={10} className="text-gray-400" /> : <FaChevronDown size={10} className="text-gray-400" />}
                  </div>
                </button>
                {instructionOpen && (
                  <div className="px-5 pb-5 text-xs text-gray-600 space-y-4">
                    {dynamicRateComments ? (
                      <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-200 text-blue-900 shadow-sm">
                        <div className="flex items-center gap-2 mb-2 text-blue-800 font-bold uppercase text-[10px] tracking-wider">
                          <FaInfoCircle size={12} /> Rate Details & Policies
                        </div>
                        <ul className="space-y-1 ml-4 list-disc">
                          {formatRateComments(dynamicRateComments).map((comment: string, i: number) => (
                            <li key={i} className="leading-relaxed">
                              {comment}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <p className="text-gray-500 italic">No specific tariff notes provided by the property.</p>
                    )}

                    {/* Additional Static Details */}
                    {hotelData?.checkInInstructions && (
                      <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-200 text-orange-900 shadow-sm mt-3">
                        <div className="flex items-center gap-2 mb-2 text-orange-800 font-bold uppercase text-[10px] tracking-wider">
                          <FaInfoCircle size={12} /> Check-In Instructions
                        </div>
                        <div className="text-xs leading-relaxed" dangerouslySetInnerHTML={{ __html: hotelData.checkInInstructions }} />
                      </div>
                    )}
                    {hotelData?.specialInstructions && (
                      <div className="bg-yellow-50/50 p-4 rounded-xl border border-yellow-200 text-yellow-900 shadow-sm mt-3">
                        <div className="flex items-center gap-2 mb-2 text-yellow-800 font-bold uppercase text-[10px] tracking-wider">
                          <FaInfoCircle size={12} /> Special Instructions
                        </div>
                        <div className="text-xs leading-relaxed" dangerouslySetInnerHTML={{ __html: hotelData.specialInstructions }} />
                      </div>
                    )}
                    {hotelData?.fees && hotelData.fees.length > 0 && (
                      <div className="bg-red-50/50 p-4 rounded-xl border border-red-200 text-red-900 shadow-sm mt-3">
                        <div className="flex items-center gap-2 mb-2 text-red-800 font-bold uppercase text-[10px] tracking-wider">
                          <FaInfoCircle size={12} /> Excluded / Mandatory Fees
                        </div>
                        <ul className="space-y-1 ml-4 list-disc">
                          {hotelData.fees.map((fee: any, idx: number) => (
                            <li key={idx} className="leading-relaxed">
                              {fee.description || fee}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {hotelData?.policies && hotelData.policies.length > 0 && (
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-gray-900 shadow-sm mt-3">
                        <div className="flex items-center gap-2 mb-2 text-gray-800 font-bold uppercase text-[10px] tracking-wider">
                          <FaInfoCircle size={12} /> General Policies
                        </div>
                        <ul className="space-y-1 ml-4 list-disc">
                          {hotelData.policies.map((policy: any, idx: number) => (
                            <li key={idx} className="leading-relaxed">
                              {policy.description || policy.name || policy}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>




              {/* Booking Policy */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <button
                  onClick={() => setBookingPolicyOpen(!bookingPolicyOpen)}
                  className="w-full px-5 py-3 flex justify-between items-center hover:bg-gray-50"
                >
                  <h3 className="font-semibold text-gray-900 text-sm">Booking Policy</h3>
                  {bookingPolicyOpen ? <FaChevronUp size={10} className="text-gray-400" /> : <FaChevronDown size={10} className="text-gray-400" />}
                </button>
                {bookingPolicyOpen && (
                  <div className="px-5 pb-5 text-[13px] text-gray-600 space-y-4">
                    {selectedRoom?.cancellationPolicies && selectedRoom.cancellationPolicies.length > 0 ? (
                      <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                        <table className="w-full text-left">
                          <thead className="text-[10px] uppercase font-bold text-gray-400 border-b border-gray-100">
                            <tr>
                              <th className="px-4 py-3 tracking-wider">CANCEL FROM</th>
                              <th className="px-4 py-3 text-right tracking-wider">PENALTY</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {selectedRoom.cancellationPolicies.map((p: any, i: number) => (
                              <tr key={i} className="hover:bg-gray-50/30 transition-colors">
                                <td className={`px-4 py-3 font-bold ${parseFloat(p.amount) === 0 ? 'text-green-600' : 'text-red-500'}`}>
                                  {formatCancellationDate(p.from)} onwards
                                </td>
                                <td className={`px-4 py-3 text-right font-bold ${parseFloat(p.amount) === 0 ? 'text-green-600' : 'text-red-500'}`}>
                                  {p.amount}{!p.amount.toString().includes('%') ? ' ' + (p.currency || 'INR') : ''}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="space-y-1 text-gray-400 italic">
                        <p>• Cancellation charges may apply</p>
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div className="bg-red-50 p-3 rounded-xl border border-red-100">
                        <p className="text-[10px] text-red-800 font-bold uppercase tracking-tight mb-1">Modification Policy</p>
                        <p className="text-[11px] text-red-700 leading-relaxed">
                          Amendment or modification of this booking is subject to the same penalty as cancellation at the time of the request.
                          A modification fee may apply in addition to any rate difference.
                        </p>
                      </div>
                      <div className="bg-orange-50 p-3 rounded-xl border border-orange-100">
                        <p className="text-[10px] text-orange-800 font-bold uppercase tracking-tight mb-1">No-Show Policy</p>
                        <p className="text-[11px] text-orange-700 leading-relaxed">
                          Failure to arrive at the hotel will be treated as a No-Show and will incur a 100% penalty of the total booking amount.
                        </p>
                      </div>
                    </div>
                    {/* <div className="pt-4 border-t border-gray-100">
                      <p className="font-bold text-gray-900 mb-3">Standard Policies:</p>
                      <ul className="space-y-2 text-[13px] text-gray-600">
                        <li className="flex items-center gap-3">
                          <span className="w-1.5 h-1.5 bg-gray-300 rounded-full"></span>
                          <span className="min-w-[110px]">Check-in time:</span>
                          <span className="font-bold text-gray-900">
                            {formatHotelTime(selectedRoom?.checkInTime || hotelData?.checkInTime) || 'After 2:00 PM'}
                          </span>
                        </li>
                        <li className="flex items-center gap-3">
                          <span className="w-1.5 h-1.5 bg-gray-300 rounded-full"></span>
                          <span className="min-w-[110px]">Check-out time:</span>
                          <span className="font-bold text-gray-900">
                            {formatHotelTime(selectedRoom?.checkOutTime || hotelData?.checkOutTime) || 'Before 11:00 AM'}
                          </span>
                        </li>
                      </ul>
                    </div> */}
                  </div>
                )}
              </div>

              {/* Traveller Details */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-5 py-3 flex justify-between items-center border-b border-gray-200">
                  <h3 className="font-semibold text-gray-900 text-sm">Traveller Details</h3>
                  {!showTravelerForm && (
                    <button
                      onClick={() => setShowTravelerForm(true)}
                      className="text-blue-600 text-xs font-semibold hover:underline"
                    >
                      Modify
                    </button>
                  )}
                </div>
                <div className="p-5">
                  {!showTravelerForm ? (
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
                      {(panNumber || (showGSTForm && gstDetails.gstNumber?.trim().length === 15)) && (
                        <p className="text-xs text-blue-600 ml-6 mt-1 font-semibold uppercase tracking-wider">
                          PAN: {showGSTForm && gstDetails.gstNumber?.trim().length === 15
                            ? `${gstDetails.gstNumber.trim().toUpperCase().substring(2, 12)} (GST: ${gstDetails.gstNumber.trim()})`
                            : panNumber}
                        </p>
                      )}
                      {passportNumber && (
                        <p className="text-xs text-blue-600 ml-6 mt-1 font-semibold uppercase tracking-wider">
                          Passport: {passportNumber}
                        </p>
                      )}
                      {aadharNumber && (
                        <p className="text-xs text-blue-600 ml-6 mt-1 font-semibold uppercase tracking-wider">
                          Aadhar: {aadharNumber}
                        </p>
                      )}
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
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-3 py-2 text-sm text-gray-900 rounded border border-gray-300 focus:ring-2 focus:ring-blue-400 outline-none bg-white"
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
                              setBookingError(null);

                            }}
                            maxLength={50}
                            placeholder="As per passport"
                            className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white ${errors.firstName ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'}`}
                          />
                          {errors.firstName && <p className="text-red-400 text-[10px] mt-1">{errors.firstName}</p>}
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
                              setBookingError(null);

                            }}
                            maxLength={50}
                            placeholder="Required"
                            className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white ${errors.lastName ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'}`}
                          />
                          {errors.lastName && <p className="text-red-400 text-[10px] mt-1">{errors.lastName}</p>}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <div className="md:col-span-1">
                          <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                            Nationality
                          </label>
                          <select
                            value={nationality}
                            onChange={(e) => setNationality(e.target.value)}
                            className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white ${errors.nationality ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'}`}
                          >
                            <option value="">Select Nationality</option>
                            {Country.getAllCountries().map((c) => (
                              <option key={c.isoCode} value={c.isoCode}>{c.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="md:col-span-2 grid grid-cols-3 gap-2">
                          <div className="col-span-1">
                            <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                              Country Code
                            </label>
                            <select
                              value={profileCountryCode}
                              onChange={(e) => {
                                setProfileCountryCode(e.target.value);
                                setStateCode('');
                                setCity('');
                              }}
                              className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white ${errors.profileCountryCode ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'}`}
                            >
                              <option value="">Select</option>
                              {Country.getAllCountries().map((c) => (
                                <option key={c.isoCode} value={c.isoCode}>{c.isoCode} (+{c.phonecode})</option>
                              ))}
                            </select>
                            {errors.profileCountryCode && <p className="text-red-400 text-[10px] mt-1">{errors.profileCountryCode}</p>}
                          </div>
                          <div className="col-span-2">
                            <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                              Mobile number
                            </label>
                            <input
                              type="tel"
                              value={mobile}
                              onChange={(e) => setMobile(e.target.value)}
                              placeholder="Number"
                              className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white ${errors.mobile ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'}`}
                            />
                            {errors.mobile && <p className="text-red-400 text-[10px] mt-1">{errors.mobile}</p>}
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
                          onChange={(e) => { setEmail(e.target.value); setBookingError(null); }}

                          maxLength={100}
                          placeholder="Confirmation will be sent here"
                          className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white ${errors.email ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'}`}
                        />
                        {errors.email && <p className="text-red-400 text-[10px] mt-1">{errors.email}</p>}
                      </div>

                      {hotelData?.id?.startsWith('TJ:') && (
                        <div id="traveler-form" className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 p-4 bg-white/10 rounded-lg border border-white/20 animate-in fade-in duration-500">
                          <div>
                            <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1 flex items-center gap-1">
                              Primary Guest PAN {dynamicPanRequired ? <span className="text-red-400 text-[14px]">*</span> : <span className="font-normal lowercase opacity-70">(optional)</span>}
                            </label>
                            <input
                              type="text"
                              value={panNumber}
                              onChange={(e) => setPanNumber(e.target.value.replace(/\s/g, '').toUpperCase())}
                              onBlur={(e) => setPanNumber(e.target.value.trim().toUpperCase())}
                              placeholder="10-digit PAN"
                              className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white uppercase ${errors.panNumber ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'}`}
                            />
                            {errors.panNumber && <p className="text-red-400 text-[10px] mt-1">{errors.panNumber}</p>}
                          </div>

                          <div>
                            <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1 flex items-center gap-1">
                              Primary Guest Aadhar <span className="font-normal lowercase opacity-70">(optional)</span>
                            </label>
                            <input
                              type="text"
                              value={aadharNumber}
                              onChange={(e) => setAadharNumber(e.target.value.replace(/\D/g, '').substring(0, 12))}
                              placeholder="12-digit UID"
                              className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white ${errors.aadharNumber ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'}`}
                            />
                            {errors.aadharNumber && <p className="text-red-400 text-[10px] mt-1">{errors.aadharNumber}</p>}
                          </div>

                          <div>
                            <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1 flex items-center gap-1">
                              Primary Guest Passport {dynamicPassportRequired ? <span className="text-red-400 text-[14px]">*</span> : <span className="font-normal lowercase opacity-70">(optional)</span>}
                            </label>
                            <input
                              type="text"
                              value={passportNumber}
                              onChange={(e) => setPassportNumber(e.target.value.replace(/\s/g, '').toUpperCase())}
                              onBlur={(e) => setPassportNumber(e.target.value.trim().toUpperCase())}
                              placeholder="Passport No."
                              className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white uppercase ${errors.passportNumber ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'}`}
                            />
                            {errors.passportNumber && <p className="text-red-400 text-[10px] mt-1">{errors.passportNumber}</p>}
                          </div>
                        </div>
                      )}

                      {/* Additional Guests Toggle */}
                      <div className="mt-6 flex items-center gap-3 p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={useSameDetailsForAll}
                            onChange={(e) => setUseSameDetailsForAll(e.target.checked)}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1e1e6e]"></div>
                        </label>
                        <div>
                          <p className="text-sm font-bold text-[#1e1e6e]">Use primary guest details for all travelers</p>
                          <p className="text-[10px] text-blue-600">Uncheck to provide individual PAN/Passport for each guest</p>
                        </div>
                      </div>

                      {/* Individual Guest Inputs */}
                      {!useSameDetailsForAll && (
                        <div className="mt-4 space-y-4 animate-in slide-in-from-top-2 duration-300">
                          {roomsToBook.map((room: any, rIdx: number) => {
                            const adults = room.adults || 1;
                            const children = room.children || 0;
                            const paxList = [];
                            for (let i = 0; i < adults + children; i++) {
                              if (rIdx === 0 && i === 0) continue; // Skip lead
                              paxList.push(i);
                            }

                            return paxList.map((pIdx) => {
                              const key = `${rIdx}-${pIdx}`;
                              return (
                                <div key={key} className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <FaUserCircle className="text-gray-300" /> Room {rIdx + 1} - Guest {pIdx + 1} {pIdx < adults ? '(Adult)' : '(Child)'}
                                  </p>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                      <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">First Name</label>
                                      <input
                                        type="text"
                                        value={extraPaxDetails[key]?.fN || ''}
                                        onChange={(e) => setExtraPaxDetails(prev => ({
                                          ...prev,
                                          [key]: { ...prev[key], fN: e.target.value.toUpperCase() }
                                        }))}
                                        placeholder="First Name"
                                        className={`w-full px-3 py-2 text-sm text-gray-900 rounded border outline-none bg-white uppercase focus:ring-2 ${errors[`extra-${key}-fN`] ? 'border-red-500 focus:ring-red-100' : 'border-gray-200 focus:ring-blue-100'}`}
                                      />
                                      {errors[`extra-${key}-fN`] && <p className="text-red-400 text-[10px] mt-1">{errors[`extra-${key}-fN`]}</p>}
                                    </div>
                                    <div>
                                      <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Last Name</label>
                                      <input
                                        type="text"
                                        value={extraPaxDetails[key]?.lN || ''}
                                        onChange={(e) => setExtraPaxDetails(prev => ({
                                          ...prev,
                                          [key]: { ...prev[key], lN: e.target.value.toUpperCase() }
                                        }))}
                                        placeholder="Last Name"
                                        className={`w-full px-3 py-2 text-sm text-gray-900 rounded border outline-none bg-white uppercase focus:ring-2 ${errors[`extra-${key}-lN`] ? 'border-red-500 focus:ring-red-100' : 'border-gray-200 focus:ring-blue-100'}`}
                                      />
                                      {errors[`extra-${key}-lN`] && <p className="text-red-400 text-[10px] mt-1">{errors[`extra-${key}-lN`]}</p>}
                                    </div>
                                    <div>
                                      <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">
                                        PAN Number {dynamicPanRequired ? <span className="text-red-500">*</span> : <span className="font-normal lowercase opacity-70">(optional)</span>}
                                      </label>
                                      <input
                                        type="text"
                                        value={extraPaxDetails[key]?.pan || ''}
                                        onChange={(e) => setExtraPaxDetails(prev => ({
                                          ...prev,
                                          [key]: { ...prev[key], pan: e.target.value.replace(/\s/g, '').toUpperCase() }
                                        }))}
                                        onBlur={(e) => setExtraPaxDetails(prev => ({
                                          ...prev,
                                          [key]: { ...prev[key], pan: (prev[key]?.pan || '').trim().toUpperCase() }
                                        }))}
                                        placeholder="10-digit PAN"
                                        className={`w-full px-3 py-2 text-sm text-gray-900 rounded border outline-none bg-white uppercase focus:ring-2 ${errors[`extra-${key}-pan`] ? 'border-red-500 focus:ring-red-100' : 'border-gray-200 focus:ring-blue-100'}`}
                                      />
                                      {errors[`extra-${key}-pan`] && <p className="text-red-400 text-[10px] mt-1">{errors[`extra-${key}-pan`]}</p>}
                                    </div>
                                    <div>
                                      <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">
                                        Passport Number {dynamicPassportRequired ? <span className="text-red-500">*</span> : <span className="font-normal lowercase opacity-70">(optional)</span>}
                                      </label>
                                      <input
                                        type="text"
                                        value={extraPaxDetails[key]?.pNum || ''}
                                        onChange={(e) => setExtraPaxDetails(prev => ({
                                          ...prev,
                                          [key]: { ...prev[key], pNum: e.target.value.replace(/\s/g, '').toUpperCase() }
                                        }))}
                                        onBlur={(e) => setExtraPaxDetails(prev => ({
                                          ...prev,
                                          [key]: { ...prev[key], pNum: (prev[key]?.pNum || '').trim().toUpperCase() }
                                        }))}
                                        placeholder="Passport No."
                                        className={`w-full px-3 py-2 text-sm text-gray-900 rounded border outline-none bg-white uppercase focus:ring-2 ${errors[`extra-${key}-pNum`] ? 'border-red-500 focus:ring-red-100' : 'border-gray-200 focus:ring-blue-100'}`}
                                      />
                                      {errors[`extra-${key}-pNum`] && <p className="text-red-400 text-[10px] mt-1">{errors[`extra-${key}-pNum`]}</p>}
                                    </div>
                                    <div>
                                      <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">
                                        Aadhar Number <span className="font-normal lowercase">(Optional)</span>
                                      </label>
                                      <input
                                        type="text"
                                        value={extraPaxDetails[key]?.aadhar || ''}
                                        onChange={(e) => setExtraPaxDetails(prev => ({
                                          ...prev,
                                          [key]: { ...prev[key], aadhar: e.target.value.replace(/\D/g, '').substring(0, 12) }
                                        }))}
                                        onBlur={(e) => setExtraPaxDetails(prev => ({
                                          ...prev,
                                          [key]: { ...prev[key], aadhar: (prev[key]?.aadhar || '').trim() }
                                        }))}
                                        placeholder="12-digit UID"
                                        className={`w-full px-3 py-2 text-sm text-gray-900 rounded border outline-none bg-white focus:ring-2 ${errors[`extra-${key}-aadhar`] ? 'border-red-500 focus:ring-red-100' : 'border-gray-200 focus:ring-blue-100'}`}
                                      />
                                      {errors[`extra-${key}-aadhar`] && <p className="text-red-400 text-[10px] mt-1">{errors[`extra-${key}-aadhar`]}</p>}
                                    </div>
                                  </div>
                                </div>
                              );
                            });
                          })}
                        </div>
                      )}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div>
                          <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                            Address Line 1
                          </label>
                          <input
                            type="text"
                            value={addressLine1}
                            onChange={(e) => setAddressLine1(e.target.value)}
                            placeholder="Street address"
                            className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white ${errors.addressLine1 ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'}`}
                          />
                          {errors.addressLine1 && <p className="text-red-400 text-[10px] mt-1">{errors.addressLine1}</p>}
                        </div>
                        <div>
                          <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                            State
                          </label>
                          <select
                            value={stateCode}
                            onChange={(e) => {
                              setStateCode(e.target.value);
                              setCity('');
                            }}
                            disabled={!profileCountryCode}
                            className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white ${errors.stateCode ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'} disabled:bg-gray-200 disabled:cursor-not-allowed`}
                          >
                            <option value="">Select State</option>
                            {profileCountryCode && State.getStatesOfCountry(profileCountryCode).map((s) => (
                              <option key={s.isoCode} value={s.isoCode}>{s.name}</option>
                            ))}
                          </select>
                          {errors.stateCode && <p className="text-red-400 text-[10px] mt-1">{errors.stateCode}</p>}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div>
                          <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                            City
                          </label>
                          <select
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            disabled={!stateCode}
                            className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white ${errors.city ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'} disabled:bg-gray-200 disabled:cursor-not-allowed`}
                          >
                            <option value="">Select City</option>
                            {profileCountryCode && stateCode && City.getCitiesOfState(profileCountryCode, stateCode).map((c) => (
                              <option key={c.name} value={c.name}>{c.name}</option>
                            ))}
                          </select>
                          {errors.city && <p className="text-red-400 text-[10px] mt-1">{errors.city}</p>}
                        </div>
                        <div>
                          <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                            Postal Code
                          </label>
                          <input
                            type="text"
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                            placeholder="Zip code"
                            className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white ${errors.postalCode ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'}`}
                          />
                          {errors.postalCode && <p className="text-red-400 text-[10px] mt-1">{errors.postalCode}</p>}
                        </div>
                      </div>

                      {/* GST Fields Toggle */}
                      <div className="mt-6 pt-4 border-t border-blue-400/30">
                        <label className="flex items-center gap-2 text-sm cursor-pointer group font-semibold">
                          <input
                            type="checkbox"
                            checked={showGSTForm}
                            onChange={(e) => {
                              setShowGSTForm(e.target.checked);
                              if (!e.target.checked) {
                                setGstDetails({ gstNumber: '', companyName: '', companyAddress: '' });
                              }
                            }}
                            className="w-4 h-4 rounded text-blue-500 focus:ring-blue-400 bg-white border-gray-300"
                          />
                          <span className="text-white group-hover:text-blue-200 transition-colors">
                            Enter GST Details (Optional)
                          </span>
                        </label>
                      </div>

                      {/* GST Inputs Condition */}
                      {showGSTForm && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 bg-white/10 p-4 rounded border border-white/20">
                          <div className="col-span-1">
                            <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                              GST Number
                            </label>
                            <input
                              type="text"
                              value={gstDetails.gstNumber}
                              onChange={(e) => setGstDetails({ ...gstDetails, gstNumber: e.target.value.toUpperCase() })}
                              placeholder="e.g. 22AAAAA0000A1Z5"
                              className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white ${errors.gstNumber ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'}`}
                            />
                            {errors.gstNumber && <p className="text-red-400 text-[10px] mt-1">{errors.gstNumber}</p>}
                          </div>
                          <div className="col-span-2">
                            <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                              Company Name
                            </label>
                            <input
                              type="text"
                              value={gstDetails.companyName}
                              onChange={(e) => setGstDetails({ ...gstDetails, companyName: e.target.value })}
                              placeholder="Required"
                              className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white ${errors.companyName ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'}`}
                            />
                            {errors.companyName && <p className="text-red-400 text-[10px] mt-1">{errors.companyName}</p>}
                          </div>
                          <div className="col-span-3">
                            <label className="text-[10px] uppercase font-bold text-blue-200 block mb-1">
                              Company Address
                            </label>
                            <input
                              type="text"
                              value={gstDetails.companyAddress}
                              onChange={(e) => setGstDetails({ ...gstDetails, companyAddress: e.target.value })}
                              placeholder="Registered Address"
                              className={`w-full px-3 py-2 text-sm text-gray-900 rounded border focus:ring-2 outline-none bg-white ${errors.companyAddress ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-400'}`}
                            />
                            {errors.companyAddress && <p className="text-red-400 text-[10px] mt-1">{errors.companyAddress}</p>}
                          </div>
                        </div>
                      )}

                      <div className="mt-6 flex flex-col gap-2">
                        <button
                          onClick={handleSaveDetails}
                          className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition-colors text-sm shadow-md hover:shadow-lg self-start"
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
              <div 
                style={{
                  width: '407px',
                  minHeight: '459.26px',
                  borderRadius: '8px',
                  borderWidth: '1px',
                  borderColor: '#E2E8F0',
                  padding: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  backgroundColor: '#FFFFFF',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
                  boxSizing: 'border-box'
                }}
                className="shadow-sm sticky top-6"
              >
                {/* Header */}
                <div 
                  style={{
                    width: '100%',
                    height: '49px',
                    display: 'flex',
                    alignItems: 'center',
                    paddingTop: '10px',
                    paddingRight: '10px',
                    paddingBottom: '10px',
                    paddingLeft: '18px',
                    borderBottomWidth: '0.6px',
                    borderBottomColor: '#E2E8F0',
                    borderBottomStyle: 'solid',
                    boxSizing: 'border-box'
                  }}
                >
                  <h3 
                    style={{
                      fontFamily: 'Poppins, sans-serif',
                      fontWeight: 600,
                      fontSize: '16px',
                      color: '#1E293B',
                      margin: 0
                    }}
                  >
                    Price Information
                  </h3>
                </div>

                {/* Content Down Box */}
                <div 
                  style={{
                    width: '366.99px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '26px',
                    margin: '0 auto',
                    paddingTop: '16px',
                    boxSizing: 'border-box'
                  }}
                >
                  {/* Base Fare Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', height: '21px' }}>
                    <span style={{ fontFamily: 'Poppins', fontWeight: 400, fontSize: '12px', lineHeight: '100%', color: '#64748B' }}>
                      Base Fare
                    </span>
                    <span style={{ fontFamily: 'Poppins', fontWeight: 400, fontSize: '12px', lineHeight: '100%', color: '#64748B' }}>
                      INR {truncateToTwoDecimals(providerBasePrice)}
                    </span>
                  </div>

                  {/* Taxes & Fees Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', height: '21px' }}>
                    <span style={{ fontFamily: 'Poppins', fontWeight: 400, fontSize: '12px', lineHeight: '100%', color: '#64748B' }}>
                      Taxes & Fees
                    </span>
                    <span style={{ fontFamily: 'Poppins', fontWeight: 400, fontSize: '12px', lineHeight: '100%', color: '#64748B' }}>
                      {isTaxesIncluded ? 'Included' : `INR ${truncateToTwoDecimals(providerTaxes + providerMF + providerMFT)}`}
                    </span>
                  </div>

                  {/* Markup Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', height: '22px' }}>
                    <span style={{ fontFamily: 'Poppins', fontWeight: 400, fontSize: '14.72px', lineHeight: '100%', color: '#1E293B' }}>
                      Markup
                    </span>
                    <span style={{ fontFamily: 'Poppins', fontWeight: 400, fontSize: '14.72px', lineHeight: '100%', color: '#1E293B' }}>
                      INR {truncateToTwoDecimals(adminMarkup)}
                    </span>
                  </div>

                  {/* Commission Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', height: '21px' }}>
                    <span style={{ fontFamily: 'Poppins', fontWeight: 400, fontSize: '12px', lineHeight: '100%', color: '#64748B' }}>
                      Commission
                    </span>
                    <span style={{ fontFamily: 'Poppins', fontWeight: 400, fontSize: '12px', lineHeight: '100%', color: '#64748B' }}>
                      INR -{agentCommission}
                    </span>
                  </div>

                  {/* Commission TDS Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', height: '21px' }}>
                    <span style={{ fontFamily: 'Poppins', fontWeight: 400, fontSize: '12px', lineHeight: '100%', color: '#64748B' }}>
                      Commission TDS
                    </span>
                    <span style={{ fontFamily: 'Poppins', fontWeight: 400, fontSize: '12px', lineHeight: '100%', color: '#64748B' }}>
                      INR {commissionTDS}
                    </span>
                  </div>

                  {/* Additional Markup & Discount Selection and Counter */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    {/* Radio Options */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <label 
                        onClick={() => {
                          setMarkupActive(true);
                          setAdditionalDiscount(0);
                        }}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', userSelect: 'none' }}
                      >
                        <div 
                          style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            border: markupActive ? '2px solid #1E3A8A' : '2px solid #94A3B8',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxSizing: 'border-box'
                          }}
                        >
                          {markupActive && (
                            <div 
                              style={{
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                backgroundColor: '#1E3A8A'
                              }}
                            />
                          )}
                        </div>
                        <span style={{ fontFamily: 'Poppins', fontSize: '12px', fontWeight: 500, color: markupActive ? '#1E293B' : '#64748B' }}>
                          Additional Markup
                        </span>
                      </label>

                      <label 
                        onClick={() => {
                          setMarkupActive(false);
                          setAdditionalMarkup(0);
                        }}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', userSelect: 'none' }}
                      >
                        <div 
                          style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            border: !markupActive ? '2px solid #1E3A8A' : '2px solid #94A3B8',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxSizing: 'border-box'
                          }}
                        >
                          {!markupActive && (
                            <div 
                              style={{
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                backgroundColor: '#1E3A8A'
                              }}
                            />
                          )}
                        </div>
                        <span style={{ fontFamily: 'Poppins', fontSize: '12px', fontWeight: 500, color: !markupActive ? '#1E293B' : '#64748B' }}>
                          Additional Discount
                        </span>
                      </label>
                    </div>

                    {/* Counter Control */}
                    <div 
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        border: '1px solid #E2E8F0',
                        borderRadius: '6px',
                        padding: '4px 10px',
                        backgroundColor: '#FFFFFF',
                        boxSizing: 'border-box'
                      }}
                    >
                      <button
                        onClick={() => {
                          if (markupActive) {
                            setAdditionalMarkup(prev => Math.max(0, prev - 100));
                          } else {
                            setAdditionalDiscount(prev => Math.max(0, prev - 100));
                          }
                        }}
                        style={{
                          fontSize: '16px',
                          fontWeight: 600,
                          color: '#3B82F6',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '0 4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        -
                      </button>
                      <span 
                        style={{
                          fontFamily: 'Poppins',
                          fontSize: '14px',
                          fontWeight: 600,
                          color: '#1E3A8A',
                          minWidth: '24px',
                          textAlign: 'center'
                        }}
                      >
                        {markupActive ? additionalMarkup : additionalDiscount}
                      </span>
                      <button
                        onClick={() => {
                          if (markupActive) {
                            setAdditionalMarkup(prev => prev + 100);
                          } else {
                            setAdditionalDiscount(prev => prev + 100);
                          }
                        }}
                        style={{
                          fontSize: '16px',
                          fontWeight: 600,
                          color: '#3B82F6',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '0 4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Total Amount Box */}
                  <div 
                    style={{
                      backgroundColor: '#E8F2FF',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      width: '100%',
                      boxSizing: 'border-box'
                    }}
                  >
                    <span style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: '13px', color: '#1E3A8A' }}>
                      Total Amount
                    </span>
                    <span style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '16px', color: '#1E3A8A' }}>
                      INR {truncateToTwoDecimals(totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Promo Code & Payment Options Card */}
              <div 
                style={{
                  width: '407px',
                  borderRadius: '8px',
                  borderWidth: '1px',
                  borderColor: '#E2E8F0',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '24px',
                  backgroundColor: '#FFFFFF',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
                  boxSizing: 'border-box'
                }}
                className="shadow-sm sticky top-[485px]"
              >
                {/* Secret Coupon Field */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Promo Code</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className={`w-full px-4 py-2 border rounded-xl text-xs font-bold transition-all outline-none ${couponCode === import.meta.env.VITE_SECRET_COUPON
                        ? 'bg-blue-50 border-blue-200 text-blue-700'
                        : 'bg-gray-50 border-gray-100 focus:border-blue-200 focus:bg-white'
                        }`}
                      placeholder="Enter code"
                    />
                    {couponCode === import.meta.env.VITE_SECRET_COUPON && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <FaCheckCircle className="text-blue-500" size={12} />
                      </div>
                    )}
                  </div>
                  {couponCode === import.meta.env.VITE_SECRET_COUPON && (
                    <p className="text-[10px] text-blue-600 font-bold">✓ Corporate Promo Applied: 35% Adjustment</p>
                  )}
                </div>

                {/* Payment Options */}
                <div>
                  <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider mb-3">
                    Payment Method
                  </h4>
                  <div className="space-y-2 text-[11px]">
                    {[
                      { id: 'wallet', label: 'Wallet Balance', desc: (walletBalance !== null && walletBalance !== undefined) ? `Available: ₹${walletBalance.toLocaleString()}` : 'Loading balance...' },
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
                </div>

                {onHoldAllowed && (
                  <button
                    onClick={() => handleContinueBooking(true)}
                    disabled={isBooking}
                    className={`w-full text-blue-700 font-bold py-3 rounded-xl transition-all border-2 border-blue-100 mb-3 text-xs uppercase tracking-widest flex items-center justify-center gap-2 ${isBooking
                      ? 'bg-gray-50 text-gray-400 border-gray-100 cursor-not-allowed'
                      : 'bg-blue-50 hover:bg-blue-100 active:scale-[0.98]'
                      }`}
                  >
                    {isBooking ? (
                      <div className="animate-spin h-3 w-3 border-b-2 border-blue-600 rounded-full"></div>
                    ) : (
                      <Clock size={14} />
                    )}
                    Hold Booking (No Payment)
                  </button>
                )}
                
                <button
                  onClick={() => handleContinueBooking(false)}
                  disabled={isBooking}
                  className={`w-full text-white font-black py-4 rounded-xl transition-all shadow-lg text-sm uppercase tracking-widest flex flex-col items-center justify-center gap-1 ${isBooking
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-[#E81919] hover:bg-red-700 active:scale-[0.98]'
                    }`}
                >
                  {isBooking ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin h-4 w-4 border-b-2 border-white rounded-full"></div>
                      <span>Processing...</span>
                    </div>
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

      {/* SECURE BOOKING OVERLAY */}
      {isBooking && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/90 backdrop-blur-md">
          <div className="max-w-md w-full p-8 text-center space-y-6">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <FaLock className="text-blue-600 text-2xl animate-pulse" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-black text-gray-900">Secure Booking in Progress</h3>
              <p className="text-sm text-gray-500 font-medium animate-pulse">{bookingStep}</p>
            </div>

            <div className="pt-4 flex flex-col items-center gap-3">
              <div className="flex gap-1">
                {[1, 2, 3].map((i) => (
                  <div key={i} className={`h-1.5 w-8 rounded-full transition-colors duration-500 ${(i === 1) ? 'bg-blue-600' :
                    (i === 2 && (bookingStep.includes('wallet') || bookingStep.includes('payment') || bookingStep.includes('hotel'))) ? 'bg-blue-600' :
                      (i === 3 && (bookingStep.includes('hotel') || bookingStep.includes('confirmed'))) ? 'bg-blue-600' : 'bg-gray-200'
                    }`}></div>
                ))}
              </div>
              <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">
                Protected by 256-bit Encryption
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HotelReviewBooking;
