import React, { useState, useEffect, useRef } from 'react';
import {
  FaStar,
  FaMapMarkerAlt,
  FaCamera,
  FaCalendarAlt,
  FaSearch,
  FaChevronRight,
  FaCheckCircle,
  FaInfoCircle,
  FaPen,
} from 'react-icons/fa';
import {
  Utensils,
  Bell,
  Wifi,
  Waves,
  Dumbbell,
  Wine,
  Car,
  Sparkles,
  Briefcase,
  Snowflake,
  Tv,
  Shirt,
  Bus,
  Coffee,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useNavigate, useParams, useLocation, useSearchParams } from 'react-router-dom';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import { getHotelProducts, flattenFacilities, extractFeatures } from '../../features/hotels/services/hotelSearchService';
import { useAuth } from '../../features/authentication/hooks/useAuth';
import LoginForm from '../../features/authentication/components/LoginForm';
import Footer from '../../components/layout/Footer';
import { formatHotelImageUrl, calculateNights, decodeRoomsFromUrl, encodeRoomsToUrl } from '../../utils/hotelUtils';
import { sortHotelImagesByDimensions } from '../../utils/imageUtils';
import HotelAutocomplete from '@/features/hotels/components/HotelAutocomplete';
import DestinationAutocomplete from '@/features/hotels/components/DestinationAutocomplete';
import RoomGuestSelector from '@/features/hotels/components/RoomGuestSelector';
import { config } from '@/config/env.config';
import { precheckBooking } from '../../features/hotels/services/hotelBookingService';
import { precheckTJ } from '../../features/hotels/services/tripjackBookingService';
import { ChildInfo } from '../../features/bookings/types/booking.types';
import InteractiveHotelMap from '../../features/hotels/components/InteractiveHotelMap';

// Helper: truncate (not round) to 2 decimal places for UI display only
const truncateToTwoDecimals = (num: number): string => {
  if (isNaN(num)) return '0';
  const [integerPart, decimalPart] = num.toString().split('.');
  if (!decimalPart) return integerPart;
  const truncatedDecimal = decimalPart.slice(0, 2);
  const paddedDecimal = truncatedDecimal.padEnd(2, '0');
  return `${integerPart}.${paddedDecimal}`;
};

const safeGetImageUrl = (img: any): string => {
  if (!img) return '';
  if (typeof img === 'string') return img;
  if (typeof img === 'object') {
    const links = img.links || {};
    const firstLink = Object.values(links)[0] as any;
    return (
      img.links?.original?.href ||
      img.links?.large?.href ||
      img.links?.medium?.href ||
      firstLink?.href ||
      img.href ||
      img.url ||
      img.src ||
      img.link ||
      img['1000px']?.href ||
      img.default?.href ||
      ''
    );
  }
  return String(img);
};

interface RoomCardProps {
  title: string;
  price: string | number;
  netPrice: number;
  image: string;
  images?: string[];
  features: string[];
  oldPrice?: string | number;
  savePercent?: string;
  rateKey?: string;
  boardName?: string;
  adults?: number;
  children?: number;
  roomTypeCode?: string;
  numberOfRooms?: number;
  allotment?: number;
  hotelData: any;
  searchParams: any;
  rateComments?: string;
  cancellationPolicies?: any[];
  offers?: any[];
  taxesInfo?: any;
  isMandatory?: boolean;
  isSelected?: boolean;
  onSelect?: (roomData: any) => void;
  onRequireLogin?: () => void;
  buttonLabel?: string;
  roomIndex?: number;
  variant?: 'featured' | 'grid';
  mealBasis?: string;
  compliance?: {
    panRequired: boolean;
    passportRequired: boolean;
    gstType?: string;
  };
  pricingBreakdown?: any;
  onHoldAllowed?: boolean;
  optionType?: string;
  roomInfo?: any[];
  bookingNotes?: string | null;
  ris?: any[];
  reviewHash?: string;
  correlationId?: string;
  hid?: string;
  bed_config?: string;
  amenities?: string[];
}

interface ValidationPanelProps {
  products: any[];
  isMultiRoom: boolean;
  isLoading: boolean;
}

const HotelValidationPanel: React.FC<ValidationPanelProps> = ({ products, isMultiRoom, isLoading }) => {
  if (isLoading) return null;

  if (!products || products.length === 0) {
    return (
      <div className="mx-4 my-6 p-6 bg-amber-50 border border-amber-200 rounded-xl flex flex-col items-center text-center">
        <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 text-xl font-bold mb-3">
          ⚠️
        </div>
        <h3 className="text-lg font-bold text-amber-900">Rooms Unavailable for Selected Criteria</h3>
        <p className="text-amber-700 text-sm mt-1 max-w-md">
          {isMultiRoom
            ? "The requested multi-room bundle configuration is sold out at this property for your dates. Try reducing the room count or altering your guest distribution."
            : "This property has no individual rooms matching your room occupancy rules left for these dates."}
        </p>
        <button
          onClick={() => window.history.back()}
          className="mt-4 px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg transition shadow-sm"
        >
          Modify Search Parameters
        </button>
      </div>
    );
  }

  return null;
};

const RoomCard: React.FC<RoomCardProps> = ({
  title,
  price,
  netPrice,
  image,
  images = [],
  features,
  oldPrice,
  savePercent,
  rateKey,
  boardName,
  adults,
  children,
  roomTypeCode,
  hotelData,
  searchParams,
  rateComments,
  cancellationPolicies,
  offers,
  taxesInfo,
  isMandatory,
  isSelected = false,
  onSelect,
  onRequireLogin,
  buttonLabel,
  roomIndex = 0,
  variant = 'grid',
  reviewHash,
  correlationId,
  hid,
  mealBasis,
  compliance,
  pricingBreakdown,
  onHoldAllowed,
  optionType,
  roomInfo,
  bookingNotes,
  ris,
  bed_config,
  amenities,
}) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isPrechecking, setIsPrechecking] = useState(false);
  const [precheckErrorMsg, setPrecheckErrorMsg] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const totalAdults = roomInfo?.reduce((sum, room) => sum + (room.adt || room.adults || 0), 0) || adults || 0;
  const totalChildren = roomInfo?.reduce((sum, room) => sum + (room.chd || room.children || 0), 0) || children || 0;
  const totalRooms = roomInfo?.length || 1;

  const formattedBedConfig = typeof bed_config === 'object' ? formatBedConfig(bed_config) : bed_config;
  const hasValidBedConfig = typeof formattedBedConfig === 'string' &&
    formattedBedConfig.trim() !== '' &&
    formattedBedConfig.toLowerCase() !== 'null' &&
    formattedBedConfig.toLowerCase() !== 'undefined';

  // Enforce capacity limits (mga, maa, mca) from radi object
  const capacityErrors = React.useMemo(() => {
    if (!roomInfo || !Array.isArray(roomInfo) || !searchParams?.rooms || !Array.isArray(searchParams.rooms)) {
      return null;
    }

    const errorsList: string[] = [];

    roomInfo.forEach((ri: any, idx: number) => {
      const searchRoom = searchParams.rooms[idx] || searchParams.rooms[0];
      if (!searchRoom) return;

      const adultsCount = Number(searchRoom.Adults || searchRoom.adults || 0);
      const childrenCount = Number(searchRoom.Children || searchRoom.children || 0);
      const guestsCount = adultsCount + childrenCount;

      const radi = ri.radi;
      if (radi) {
        const mga = radi.mga !== undefined && radi.mga !== null ? Number(radi.mga) : Infinity;
        const maa = radi.maa !== undefined && radi.maa !== null ? Number(radi.maa) : Infinity;
        const mca = radi.mca !== undefined && radi.mca !== null ? Number(radi.mca) : Infinity;

        if (guestsCount > mga) {
          errorsList.push(`Room ${idx + 1}: Max ${mga} guests allowed (searched ${guestsCount})`);
        } else {
          if (adultsCount > maa) {
            errorsList.push(`Room ${idx + 1}: Max ${maa} adults allowed (searched ${adultsCount})`);
          }
          if (childrenCount > mca) {
            errorsList.push(`Room ${idx + 1}: Max ${mca} children allowed (searched ${childrenCount})`);
          }
        }
      }
    });

    return errorsList.length > 0 ? errorsList : null;
  }, [roomInfo, searchParams?.rooms]);

  const isCapacityExceeded = !!capacityErrors;

  const allImages = React.useMemo(() => {
    if (images && images.length > 0) return images;
    if (image) return [image];
    return ['https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg'];
  }, [image, images]);

  useEffect(() => {
    console.log(`🔍 [RoomCard: "${title}"] images count:`, allImages.length, 'URLs:', allImages);
  }, [title, allImages]);

  const maxImages = Math.min(allImages.length, 15);

  useEffect(() => {
    if (!isHovered || maxImages <= 1) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % maxImages);
    }, 2500);
    return () => clearInterval(interval);
  }, [isHovered, maxImages]);

  // Sync scroll position with currentImageIndex (auto-rotation or click updates scroll)
  useEffect(() => {
    if (scrollRef.current) {
      const container = scrollRef.current;
      const targetScrollLeft = container.clientWidth * currentImageIndex;
      if (Math.abs(container.scrollLeft - targetScrollLeft) > 10) {
        container.scrollTo({ left: targetScrollLeft, behavior: 'smooth' });
      }
    }
  }, [currentImageIndex]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const index = Math.round(scrollLeft / (clientWidth || 1));
      if (index !== currentImageIndex && index < maxImages) {
        setCurrentImageIndex(index);
      }
    }
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (scrollRef.current) {
      const nextIndex = (currentImageIndex + 1) % maxImages;
      scrollRef.current.scrollTo({
        left: scrollRef.current.clientWidth * nextIndex,
        behavior: 'smooth'
      });
      setCurrentImageIndex(nextIndex);
    }
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (scrollRef.current) {
      const prevIndex = (currentImageIndex - 1 + maxImages) % maxImages;
      scrollRef.current.scrollTo({
        left: scrollRef.current.clientWidth * prevIndex,
        behavior: 'smooth'
      });
      setCurrentImageIndex(prevIndex);
    }
  };

  const nights = React.useMemo(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const inDate = searchParams?.checkIn || searchParams?.checkin || urlParams.get('checkin') || urlParams.get('checkIn');
    const outDate = searchParams?.checkOut || searchParams?.checkout || urlParams.get('checkout') || urlParams.get('checkOut');
    return calculateNights(inDate, outDate);
  }, [searchParams]);

  // EXACT per‑night prices – no rounding (keep full precision for backend)
  const perNightNetPrice = React.useMemo(() => {
    return Number(netPrice) / nights;
  }, [netPrice, nights]);

  const perNightTotalPrice = React.useMemo(() => {
    return Number(price) / nights;
  }, [price, nights]);

  const perNightOldPrice = React.useMemo(() => {
    return oldPrice ? Number(oldPrice) / nights : null;
  }, [oldPrice, nights]);

  const taxesDetails = (() => {
    let included = 0;
    let excluded = 0;
    const breakdown: any[] = [];

    if (taxesInfo?.taxes && Array.isArray(taxesInfo.taxes)) {
      taxesInfo.taxes.forEach((t: any) => {
        const amt = t.clientCurrency === 'INR'
          ? Number(t.clientAmount)
          : 0; // Simplified for this snippet

        const isIncluded = t.included === true || t.included === 'true' || t.included === 1;

        if (isIncluded) {
          included += amt;
        } else {
          excluded += amt;
        }

        breakdown.push({
          name: t.description || 'Tax',
          amount: amt,
          included: isIncluded
        });
      });
    } else if (typeof taxesInfo === 'number') {
      excluded = taxesInfo;
      breakdown.push({ name: 'Taxes & Fees', amount: excluded, included: false });
    }

    return { included, excluded, breakdown };
  })();

  const taxesAmountInINR = taxesDetails.excluded;
  const includedTaxesAmount = taxesDetails.included;

  const buildRoomData = () => ({
    title,
    price,           // full precision
    image,
    rateKey,
    boardName: boardName || mealBasis || '',
    mealBasis: mealBasis || boardName || '',
    adults,
    children,
    roomTypeCode,
    rateComments,
    cancellationPolicies,
    amenities: features || [],
    checkInTime: hotelData.checkInTime,
    checkOutTime: hotelData.checkOutTime,
    offers: offers || [],
    taxesInfo: taxesInfo || null,
    isMandatory: isMandatory || false,
    netPriceInINR: Number(netPrice || 0),
    discountAmountInINR: Number(offers?.reduce((sum: number, o: any) => sum + Math.abs(parseFloat(o.value || o.amount || '0') || 0), 0) || 0),
    taxesAmountInINR,
    roomIndex,
    reviewHash: reviewHash || '',
    correlationId: correlationId || '',
    hid: hid || '',
    pricing: pricingBreakdown || null,
    onHoldAllowed: onHoldAllowed,
    optionType,
    roomInfo,
    optionId: rateKey,
  });

  const handleSelect = async () => {
    const localToken = localStorage.getItem('token') || localStorage.getItem('authToken');
    const isReallyAuthenticated = isAuthenticated || !!localToken;

    if (!isReallyAuthenticated && onRequireLogin) {
      onRequireLogin();
      return;
    }

    setPrecheckErrorMsg(null);
    setIsPrechecking(true);
    const roomData = buildRoomData(); // full precision preserved

    try {
      let precheckResponse: any = { status: true }; // Default to true for RateGain

      if (hotelData?.id?.startsWith('TJ:')) {
        const tjPrecheckPayload = {
          propertyId: hotelData.id,
          optionId: rateKey || roomData.rateKey || '',
          reviewHash: roomData.reviewHash || '',
          correlationId: roomData.correlationId || '',
          hid: roomData.hid || '',
        };
        precheckResponse = await precheckTJ(tjPrecheckPayload);
      } else {
        console.log('Skipping RateGain precheck on room selection. Will precheck at Review Booking after taking user data.');
      }

      if (
        precheckResponse.status === 'success' ||
        precheckResponse.status === true ||
        precheckResponse.statusCode === 200
      ) {
        if (onSelect) {
          onSelect(roomData);
        } else {
          const searchParamsUrl = new URLSearchParams();
          searchParamsUrl.set('hotelId', hotelData?.id || '');
          searchParamsUrl.set('checkIn', searchParams?.checkIn || '');
          searchParamsUrl.set('checkOut', searchParams?.checkOut || '');
          searchParamsUrl.set('optionId', rateKey || roomData.rateKey || '');
          searchParamsUrl.set('rooms', encodeRoomsToUrl(searchParams?.rooms || []));
          if (searchParams?.destinationCode) searchParamsUrl.set('destCode', searchParams.destinationCode);

          if (hotelData?.id?.startsWith('TJ:')) {
            if (roomData.reviewHash) searchParamsUrl.set('reviewHash', roomData.reviewHash);
            if (roomData.correlationId) searchParamsUrl.set('correlationId', roomData.correlationId);
            if (roomData.hid) searchParamsUrl.set('hid', roomData.hid);
            if (roomData.onHoldAllowed) searchParamsUrl.set('hold', '1');
          }

          navigate(`/hotels/review-booking?${searchParamsUrl.toString()}`, {
            state: {
              hotelData,
              searchParams,
              selectedRoom: roomData,
              selectedRooms: [roomData],
              precheckResponseData: precheckResponse,
            },
          });
        }
      } else {
        setPrecheckErrorMsg(precheckResponse.message || 'This room is no longer available. Please select another.');
      }
    } catch (err: any) {
      console.error('Precheck Failed:', err);
      let errorMessage = err.response?.data?.description ||
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.message ||
        err.message ||
        'This room is no longer available. Please try again.';

      if (errorMessage.toLowerCase().includes('expired') || err.response?.data?.errors?.[0]?.errCode === '2503') {
        errorMessage = 'Session expired. Please refresh the page and try again.';
      }
      setPrecheckErrorMsg(errorMessage);
    } finally {
      setIsPrechecking(false);
    }
  };

  if (variant === 'featured') {
    return (
      <div className={`flex flex-col h-full bg-[#F8F9FB] rounded-xl border border-gray-200 overflow-hidden transition-all ${isSelected ? 'ring-2 ring-blue-500' : ''}`}>

        <div className="p-6 flex flex-col h-full flex-grow">
          <div className="mb-4">
            <h3 className="text-xl font-medium text-gray-800 mb-2">
              {(optionType === 'CRCM' || optionType === 'CRSM') ? 'Mixed Rooms / Mixed Meals' : title}
            </h3>
            {optionType && optionType !== 'SRSM' && roomInfo && roomInfo.length > 0 && (
              <div className="mb-2 space-y-1">
                {roomInfo.map((ri, idx) => (
                  <div key={idx} className="text-xs text-gray-600 bg-gray-50 px-2 py-1.5 rounded border border-gray-100 flex flex-col">
                    <span className="font-semibold text-gray-800">Room {idx + 1}: {optionType === 'SRCM' ? title : (ri.name || title)}</span>
                    {(optionType === 'SRCM' || optionType === 'CRCM') && (
                      <span className="text-green-700 text-[10px] mt-0.5 font-medium flex items-center gap-1">
                        <Utensils size={10} className="shrink-0" />
                        {ri.mealBasis || 'Room Only'}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
            {/* Bed Config & Capacity Badges */}
            <div className="flex flex-wrap gap-1.5 mt-2 mb-3">
              {hasValidBedConfig && (
                <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded border border-blue-200">
                  🛏️ {formattedBedConfig}
                </span>
              )}
              {roomInfo && roomInfo.length > 1 ? (
                <span className="bg-gray-100 text-gray-700 text-[10px] font-bold px-2 py-0.5 rounded border border-gray-200">
                  👥 Package Capacity: {totalAdults} Adults, {totalChildren} Children (Across {totalRooms} Rooms)
                </span>
              ) : (
                (adults !== undefined || roomInfo?.[0]?.adults !== undefined) && (
                  <span className="bg-gray-100 text-gray-700 text-[10px] font-bold px-2 py-0.5 rounded border border-gray-200">
                    👥 Max Capacity: {roomInfo?.[0]?.adults ?? adults} Adults {(roomInfo?.[0]?.children ?? children) > 0 ? `, ${(roomInfo?.[0]?.children ?? children)} Children` : ''}
                  </span>
                )
              )}
            </div>

            {/* Check-in / Check-out Times */}
            {(hotelData?.checkInTime || hotelData?.checkOutTime) && (
              <div className="flex items-center gap-3 text-[11px] text-gray-500 mt-2 bg-white px-2.5 py-1 rounded-lg border border-gray-200 self-start shadow-sm">
                {hotelData.checkInTime && (
                  <span className="flex items-center gap-1 font-medium">
                    🔑 In: <strong className="text-gray-700">{hotelData.checkInTime}</strong>
                  </span>
                )}
                {hotelData.checkOutTime && (
                  <span className="flex items-center gap-1 font-medium">
                    🚪 Out: <strong className="text-gray-700">{hotelData.checkOutTime}</strong>
                  </span>
                )}
              </div>
            )}
          </div>

          {compliance && (compliance.panRequired || compliance.passportRequired) && (
            <div className="mb-4 flex flex-wrap gap-2">
              {compliance.panRequired && (
                <span className="bg-amber-50 text-amber-700 text-[9px] font-bold px-2 py-0.5 rounded border border-amber-200 uppercase">
                  PAN Required
                </span>
              )}
              {compliance.passportRequired && (
                <span className="bg-purple-50 text-purple-700 text-[9px] font-bold px-2 py-0.5 rounded border border-purple-200 uppercase">
                  Passport Required
                </span>
              )}
            </div>
          )}

          {isCapacityExceeded && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold space-y-1">
              <div className="flex items-center gap-1.5 text-red-800 font-bold uppercase text-[10px] tracking-wider mb-1">
                ⚠️ Capacity Exceeded
              </div>
              {capacityErrors.map((err, i) => (
                <div key={i}>• {err}</div>
              ))}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 mb-6">
            {features.length > 0 ? features.slice(0, 6).map((feature: string, idx: number) => {
              const f = String(feature);
              const isCancellation = f.includes('Cancellation') || f.includes('Refundable');
              const isMeal = f.includes('Breakfast') || f.includes('Board') || f.includes('Meal') || f.includes('Inclusive') || f.includes('Only');
              const isUrgent = f.includes('left!');

              return (
                <div key={idx} className={`flex items-center gap-2.5 text-[12px] font-medium ${isUrgent ? 'text-red-600 animate-pulse' :
                  isCancellation ? 'text-blue-700' :
                    isMeal ? 'text-green-700' : 'text-gray-600'
                  }`}>
                  {isMeal ? <Utensils size={12} className="shrink-0" /> :
                    isCancellation ? <FaCheckCircle size={12} className="shrink-0" /> :
                      isUrgent ? <Bell size={12} className="shrink-0" /> :
                        <div className="shrink-0 w-1.5 h-1.5 rounded-full bg-blue-100" />}
                  <span className="line-clamp-1">{f}</span>
                </div>
              );
            }) : (
              <div className="col-span-full flex items-center gap-2 text-[12px] text-gray-400 italic py-2 px-3 bg-gray-50/50 rounded-lg border border-dashed border-gray-200">
                <Sparkles size={12} className="shrink-0 text-blue-400" />
                <span>Standard room amenities included</span>
              </div>
            )}
          </div>

          <div className="mt-auto">
            <p className="text-[11px] text-gray-400 mb-1">
              {roomInfo && roomInfo.length > 1 ? 'Package Total / Night :' : 'Per Room / Night :'}
            </p>
            <div className="flex flex-col gap-1 mb-4">
              <span className="text-xl font-bold text-gray-900">
                INR {truncateToTwoDecimals(perNightTotalPrice)}
              </span>
              {nights >= 1 && (
                <span className="text-blue-600 text-[12px] font-bold">
                  Total INR {truncateToTwoDecimals(Number(price))} for {nights} night{nights > 1 ? 's' : ''}
                </span>
              )}
              {taxesAmountInINR > 0 ? (
                <div className="flex flex-col mt-2 bg-gray-50 p-2 rounded border border-gray-100">
                  <span className="text-xs text-blue-600 font-bold">
                    + INR {truncateToTwoDecimals(taxesAmountInINR)} Taxes & Fees
                  </span>
                  <p className="text-[10px] text-gray-400 italic mt-1 leading-tight">
                    * Taxes/fees are securely collected.
                  </p>
                </div>
              ) : (
                <span className="text-[10px] text-green-600 font-bold uppercase tracking-widest mt-1">
                  Inclusive of all taxes
                </span>
              )}
            </div>

            {offers && offers.length > 0 && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                <div className="text-[10px] uppercase font-bold text-blue-600 mb-1">Special Offers</div>
                {offers.map((offer: any, idx: number) => (
                  <div key={idx} className="text-xs text-gray-700 font-medium">
                    {(offer.name || offer.description || 'Offer').replace(/\s?\(\d+\)/g, '')}: <span className="text-blue-700">{offer.value || 'Applied'}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between gap-4">
              <button
                onClick={handleSelect}
                disabled={isCapacityExceeded}
                className={`flex-1 font-bold py-3 rounded text-sm uppercase transition-colors ${isCapacityExceeded ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-[#2C599D] hover:bg-blue-800 text-white'}`}
              >
                {isCapacityExceeded ? 'Capacity Exceeded' : 'BOOK NOW'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid variant (Available Rooms section)
  return (
    <div className={`bg-[#F0F1FA] rounded-[15px] border border-[#D2D2D2] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] flex flex-col xl:flex-row px-[20px] py-[10px] gap-6 xl:gap-[36px] transition-all duration-300 hover:shadow-lg xl:w-[1214px] xl:h-[294px] overflow-hidden ${isSelected ? 'ring-2 ring-blue-600' : ''}`}>

      {/* Left Column: Image & View Details */}
      <div className="flex flex-col shrink-0 w-full xl:w-[276.6px] mt-0 xl:mt-[18.5px]">
        <div
          className="relative w-full h-[200px] xl:h-[187.35px] rounded-[8.78px] overflow-hidden bg-[#D9D9D9] group/room mb-2"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {allImages.length > 0 ? (
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="w-full h-full flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
            >
              {allImages.slice(0, 5).map((imgUrl, idx) => (
                <img
                  key={idx}
                  src={formatHotelImageUrl(imgUrl)}
                  alt={`${title} - view ${idx + 1}`}
                  className="w-full h-full object-cover object-center shrink-0 snap-start transition-transform duration-700 hover:scale-105"
                />
              ))}
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
              <FaCamera size={32} className="mb-2 opacity-20" />
              <span className="text-[10px] font-black uppercase tracking-widest opacity-30">No Photo</span>
            </div>
          )}

          {allImages.length > 1 && (
            <div className="absolute inset-0 flex items-center justify-between px-2 opacity-0 group-hover/room:opacity-100 transition-opacity z-20">
              <button
                onClick={handlePrevImage}
                className="w-8 h-8 flex items-center justify-center bg-black/30 hover:bg-black/50 text-white rounded-full backdrop-blur-sm transition-all"
              >
                <FaChevronRight className="rotate-180" size={12} />
              </button>
              <button
                onClick={handleNextImage}
                className="w-8 h-8 flex items-center justify-center bg-black/30 hover:bg-black/50 text-white rounded-full backdrop-blur-sm transition-all"
              >
                <FaChevronRight size={12} />
              </button>
            </div>
          )}

          {/* Indicators */}
          {allImages.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
              {allImages.slice(0, 5).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentImageIndex ? 'w-4 bg-white shadow-sm' : 'w-1.5 bg-white/50'
                    }`}
                />
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Details Container */}
      <div className="flex flex-col md:flex-row flex-grow gap-6 md:gap-[81px] py-2 xl:py-0 mt-0 xl:mt-[18.5px]">

        {/* Middle Column: Room Info */}
        <div className="flex flex-col md:w-[398px] shrink-0 justify-start gap-[11px]">
          <h3 className="text-[20px] font-bold text-[#000000] leading-none" style={{ fontFamily: 'Inter, sans-serif' }}>
            {(optionType === 'CRCM' || optionType === 'CRSM') ? 'Mixed Rooms / Mixed Meals' : title}
          </h3>

          {optionType && optionType !== 'SRSM' && roomInfo && roomInfo.length > 0 && (
            <div className="mt-1 space-y-1.5">
              {roomInfo.map((ri, idx) => (
                <div key={idx} className="text-xs text-gray-600 bg-gray-50 px-2 py-1.5 rounded border border-gray-100 flex flex-col">
                  <span className="font-semibold text-gray-800 line-clamp-1">Room {idx + 1}: {optionType === 'SRCM' ? title : (ri?.name || title)}</span>
                  {(optionType === 'SRCM' || optionType === 'CRCM') && (
                    <span className="text-green-700 text-[10px] mt-0.5 font-medium flex items-center gap-1">
                      <Utensils size={10} className="shrink-0" />
                      {ri?.mealBasis || 'Room Only'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <p className="text-[#000000] text-[16px] font-medium flex flex-wrap items-center gap-x-3 gap-y-1.5" style={{ fontFamily: 'Inter, sans-serif' }}>
              {roomInfo && roomInfo.length > 1 ? (
                <span className="flex items-center">Package Capacity: {totalAdults} Adults, {totalChildren} Children (Across {totalRooms} Rooms)</span>
              ) : (
                (adults !== undefined || roomInfo?.[0]?.adults !== undefined) && (
                  <span className="flex items-center">
                    Fits {roomInfo?.[0]?.adults ?? adults} Adult{(roomInfo?.[0]?.adults ?? adults) > 1 ? 's' : ''} - {(roomInfo?.[0]?.children ?? children)} Child{(roomInfo?.[0]?.children ?? children) > 1 ? 'ren' : ''}
                  </span>
                )
              )}
              {hasValidBedConfig && (
                <span className="flex items-center gap-1 text-[13px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                  🛏️ {formattedBedConfig}
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-col gap-1.5 mt-1 text-[#000000] text-[14px] font-medium leading-snug" style={{ fontFamily: 'Inter, sans-serif', width: '354px', maxWidth: '100%' }}>
            {(() => {
              const mealStr = features.find(f => f.includes('Room Only') || f.includes('Breakfast') || f.includes('Board') || f.includes('Inclusive')) || mealBasis;
              const rawCancelStr = features.find(f => f.includes('Cancellation') || f.includes('Refundable')) ||
                (cancellationPolicies && cancellationPolicies.length > 0 ?
                  (cancellationPolicies.some(p => p.isRefundable) ? '✓ Refundable' : 'X Non Refundable') :
                  'X Non Refundable');

              const shortenCancelPolicy = (policy: string) => {
                if (policy === 'X Non Refundable') return 'Non-Refundable';
                if (policy === '✓ Refundable') return 'Free Cancellation';
                const match = policy.match(/apply from (.*)/i);
                if (match) return `Free cancellation till ${match[1]}`;
                return policy;
              };
              const cancelStr = rawCancelStr ? shortenCancelPolicy(rawCancelStr) : null;

              const otherFeatures = features.filter(f => f !== mealStr && f !== rawCancelStr);
              const allAmenities = [...new Set([...(amenities || []), ...otherFeatures])];

              return (
                <>
                  {mealStr && (
                    <div className="flex items-start gap-2">
                      <Utensils size={14} className="shrink-0 mt-0.5 text-gray-700" />
                      <span>{mealStr}</span>
                    </div>
                  )}
                  {cancelStr && (
                    <div className="flex items-start gap-2">
                      {cancelStr.includes('Refundable') && !cancelStr.includes('Non') ? (
                        <FaCheckCircle size={14} className="shrink-0 mt-0.5 text-green-600" />
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 mt-0.5 text-red-500">
                          <line x1="18" y1="6" x2="6" y2="18"></line>
                          <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                      )}
                      <span>{cancelStr}</span>
                    </div>
                  )}
                  {allAmenities.length > 0 && (
                    <div className="flex items-start gap-2">
                      <svg width="16" height="13" viewBox="0 0 18 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0 mt-0.5">
                        <path d="M4 14V11H12V14H14V9H2V14H4ZM0 6H16V8H0V6ZM2 0H14V4H2V0Z" fill="#000000" />
                      </svg>
                      <span className="line-clamp-2">{allAmenities.join(' • ')}</span>
                    </div>
                  )}
                </>
              );
            })()}
          </div>



          {isCapacityExceeded && (
            <div className="mb-2 p-2 bg-red-50 border border-red-200 rounded text-[10px] text-red-700 font-semibold space-y-1">
              <div className="font-bold uppercase tracking-wider">⚠️ Capacity Exceeded</div>
              {capacityErrors.map((err, i) => <div key={i}>• {err}</div>)}
            </div>
          )}

          {/* Offers */}
          {(savePercent || (offers && offers.length > 0)) && (
            <div className="flex flex-wrap gap-2">
              {savePercent && (
                <span className="bg-[#E81919] text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-tighter">
                  Save {savePercent}
                </span>
              )}
              {offers && offers.map((offer: any, idx: number) => {
                const cleanedName = (offer.name || 'Offer').replace(/\s?\(\d+\)/g, '');
                return (
                  <span key={idx} className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-0.5 rounded">
                    {cleanedName}
                  </span>
                );
              })}
            </div>
          )}

          {compliance && (compliance.panRequired || compliance.passportRequired) && (
            <div className="mt-2 flex flex-wrap gap-2">
              {compliance.panRequired && (
                <span className="bg-amber-50 text-amber-700 text-[9px] font-bold px-2 py-0.5 rounded border border-amber-200 uppercase">
                  PAN Required
                </span>
              )}
              {compliance.passportRequired && (
                <span className="bg-purple-50 text-purple-700 text-[9px] font-bold px-2 py-0.5 rounded border border-purple-200 uppercase">
                  Passport Required
                </span>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Pricing & Action */}
        <div className="flex flex-col flex-grow justify-start xl:w-[353px] relative">
          <div className="flex flex-col items-start xl:w-[250px]">
            {perNightOldPrice && perNightOldPrice > perNightTotalPrice && (
              <span className="text-[13px] text-gray-400 line-through font-medium mb-1">
                ₹ {truncateToTwoDecimals(perNightOldPrice)}
              </span>
            )}

            <div className="flex items-baseline gap-1.5">
              <span className="text-[22px] font-black text-[#000000] tracking-tight">
                ₹ {truncateToTwoDecimals((Number(price) - taxesAmountInINR) / nights)}
              </span>
            </div>

            <p className="text-[12px] text-[#737474] font-medium mt-0.5 flex items-center gap-1">
              {taxesAmountInINR > 0 || pricingBreakdown ? (
                pricingBreakdown ? (
                  <div className="relative group/tooltip inline-block">
                    <span className="text-blue-600 cursor-pointer border-b border-dashed border-blue-600">
                      + ₹ {truncateToTwoDecimals(taxesAmountInINR / nights)} taxes & fees
                    </span>
                    <div className="absolute bottom-full left-0 mb-2 w-48 p-2 bg-gray-900 text-white text-[10px] rounded shadow-xl opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-30">
                      <div className="font-bold border-b border-gray-700 pb-1 mb-1">Price Breakdown</div>
                      <div className="flex justify-between">
                        <span>Base:</span>
                        <span>{truncateToTwoDecimals(pricingBreakdown.basePrice)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Taxes:</span>
                        <span>{truncateToTwoDecimals(pricingBreakdown.taxes)}</span>
                      </div>
                      {pricingBreakdown.mf > 0 && (
                        <div className="flex justify-between text-blue-300">
                          <span>Mgmt Fee:</span>
                          <span>{truncateToTwoDecimals(pricingBreakdown.mf)}</span>
                        </div>
                      )}
                      {pricingBreakdown.mft > 0 && (
                        <div className="flex justify-between text-blue-300">
                          <span>Mgmt Fee Tax:</span>
                          <span>{truncateToTwoDecimals(pricingBreakdown.mft)}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold border-t border-gray-700 mt-1 pt-1 text-green-400">
                        <span>Total:</span>
                        <span>{truncateToTwoDecimals(pricingBreakdown.totalPrice)}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <span>+ ₹ {truncateToTwoDecimals(taxesAmountInINR / nights)} taxes & fees</span>
                )
              ) : (
                <span>Includes taxes & fees</span>
              )}
              <span className="text-gray-400">/ per night</span>
            </p>

            {nights > 1 && (
              <div className="mt-2">
                {/* <span className="text-[#000000] text-[12px] font-bold bg-gray-100 px-2 py-1 rounded">
                  Total ₹ {truncateToTwoDecimals(Number(price))} for {nights} nights
                </span> */}
              </div>
            )}

            <div className="mt-3">
              {/* <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider border border-gray-200 px-1.5 py-0.5 rounded bg-white">
                B2B Net: ₹ {truncateToTwoDecimals(pricingBreakdown?.basePrice || perNightNetPrice || 0)}
              </span> */}
            </div>
          </div>

          {precheckErrorMsg && (
            <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700 font-semibold w-full">
              {precheckErrorMsg}
            </div>
          )}

          <div className="w-full flex items-center justify-between mt-6 md:mt-[36px] xl:w-[353px]">
            <button
              onClick={handleSelect}
              disabled={isCapacityExceeded || isPrechecking}
              className={`font-medium rounded-[5px] uppercase text-[11px] flex items-center justify-center transition-all p-[10px] xl:min-w-[95.69px] xl:h-[35px] ${isCapacityExceeded || isPrechecking ? 'bg-gray-400 text-white cursor-not-allowed' : isSelected ? 'bg-green-600 text-white' : 'bg-[#1A1F4D] hover:bg-[#2C599D] text-white active:scale-95'}`}
            >
              {isCapacityExceeded ? (
                'Exceeded'
              ) : isPrechecking ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                </span>
              ) : isSelected ? (
                <span className="flex items-center justify-center gap-1 text-white">
                  <FaCheckCircle size={10} />
                </span>
              ) : (buttonLabel || 'BOOK NOW')}
            </button>


          </div>
        </div>
      </div>
    </div>
  );
};

interface GalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  images: string[];
  hotelName: string;
}

const GalleryModal: React.FC<GalleryModalProps> = ({ isOpen, onClose, images, hotelName }) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedImageIndex !== null) {
      setSelectedImageIndex((selectedImageIndex + 1) % images.length);
    }
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedImageIndex !== null) {
      setSelectedImageIndex((selectedImageIndex - 1 + images.length) % images.length);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-white overflow-y-auto animate-in fade-in duration-300">
      <div className="sticky top-0 bg-white/80 backdrop-blur-md z-10 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{hotelName}</h2>
          <p className="text-sm text-gray-500">{images.length} Photos</p>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600 hover:text-gray-900"
        >
          <FaChevronRight className="rotate-180" size={24} />
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
          {images.map((img, idx) => (
            <div
              key={idx}
              className="break-inside-avoid relative group cursor-pointer overflow-hidden rounded-xl shadow-sm hover:shadow-xl transition-all duration-500"
              onClick={() => setSelectedImageIndex(idx)}
            >
              <img
                src={formatHotelImageUrl(img)}
                alt={`${hotelName} - ${idx + 1}`}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
            </div>
          ))}
        </div>
      </div>

      {selectedImageIndex !== null && (
        <div
          className="fixed inset-0 z-[110] bg-black/95 flex flex-col items-center justify-center p-4 animate-in zoom-in duration-300"
          onClick={() => setSelectedImageIndex(null)}
        >
          <button
            className="absolute top-6 right-6 text-white/70 hover:text-white p-2 text-3xl transition-colors"
            onClick={() => setSelectedImageIndex(null)}
          >
            ✕
          </button>

          <div className="relative w-full max-w-5xl max-h-[85vh] flex items-center justify-center">
            <button
              className="absolute -left-12 lg:-left-20 text-white/50 hover:text-white p-4 transition-colors"
              onClick={handlePrev}
            >
              <FaChevronRight className="rotate-180" size={40} />
            </button>

            <img
              src={formatHotelImageUrl(images[selectedImageIndex])}
              alt="Full View"
              className="max-w-full max-h-[85vh] object-contain shadow-2xl rounded-lg"
            />

            <button
              className="absolute -right-12 lg:-right-20 text-white/50 hover:text-white p-4 transition-colors"
              onClick={handleNext}
            >
              <FaChevronRight size={40} />
            </button>
          </div>

          <div className="mt-8 text-white/70 text-sm font-medium">
            {selectedImageIndex + 1} / {images.length}
          </div>
        </div>
      )}
    </div>
  );
};

interface FacilitiesModalProps {
  isOpen: boolean;
  onClose: () => void;
  amenities: string[];
  hotelName: string;
}

const FacilitiesModal: React.FC<FacilitiesModalProps> = ({
  isOpen,
  onClose,
  amenities,
  hotelName,
}) => {
  if (!isOpen) return null;

  const categories = categorizeAmenities(amenities);

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div
        className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[24px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Hotel Facilities</h2>
            <p className="text-sm text-gray-500 mt-1">{hotelName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 hover:bg-gray-100 rounded-full transition-all text-gray-400 hover:text-gray-900 shadow-sm hover:shadow-md"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-8 space-y-10 custom-scrollbar">
          {Object.entries(categories).map(([category, list]) => (
            <div key={category}>
              <h3 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
                {category}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {list.map((amenity: string, i: number) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-3 rounded-full border border-gray-100 bg-gray-50 hover:bg-white hover:shadow-md hover:border-gray-200 transition-all text-gray-700 hover:text-gray-900"
                  >
                    <div className="flex items-center justify-center text-gray-500">
                      {getAmenityIcon(amenity)}
                    </div>
                    <span className="text-sm font-medium leading-tight line-clamp-2">
                      {amenity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const getAmenityIcon = (name: string) => {
  const lower = name.toLowerCase();
  if (lower.includes('wifi') || lower.includes('internet'))
    return <Wifi size={18} className="text-blue-500" />;
  if (lower.includes('pool') || lower.includes('swimming'))
    return <Waves size={18} className="text-cyan-500" />;
  if (lower.includes('gym') || lower.includes('fitness') || lower.includes('health club'))
    return <Dumbbell size={18} className="text-gray-700" />;
  if (
    lower.includes('restaurant') ||
    lower.includes('dining') ||
    lower.includes('breakfast') ||
    lower.includes('buffet')
  )
    return <Utensils size={18} className="text-orange-500" />;
  if (lower.includes('bar') || lower.includes('cocktail') || lower.includes('lounge'))
    return <Wine size={18} className="text-purple-500" />;
  if (lower.includes('parking') || lower.includes('valet'))
    return <Car size={18} className="text-blue-600" />;
  if (
    lower.includes('spa') ||
    lower.includes('sauna') ||
    lower.includes('massage') ||
    lower.includes('steam')
  )
    return <Sparkles size={18} className="text-pink-500" />;
  if (lower.includes('business') || lower.includes('meeting') || lower.includes('conference'))
    return <Briefcase size={18} className="text-stone-600" />;
  if (lower.includes('air conditioning') || lower.includes('ac'))
    return <Snowflake size={18} className="text-blue-300" />;
  if (lower.includes('tv') || lower.includes('television'))
    return <Tv size={18} className="text-slate-800" />;
  if (lower.includes('laundry') || lower.includes('dry cleaning'))
    return <Shirt size={18} className="text-teal-500" />;
  if (
    lower.includes('concierge') ||
    lower.includes('reception') ||
    lower.includes('bellboy') ||
    lower.includes('room service')
  )
    return <Bell size={18} className="text-amber-600" />;
  if (lower.includes('shuttle') || lower.includes('transfer') || lower.includes('bus'))
    return <Bus size={18} className="text-red-500" />;
  if (lower.includes('coffee') || lower.includes('cafe'))
    return <Coffee size={18} className="text-amber-800" />;
  if (lower.includes('board') || lower.includes('segment'))
    return <Sparkles size={18} className="text-blue-400" />;

  return <CheckCircle2 size={18} className="text-green-500" />;
};

const categorizeAmenities = (amenities: string[]) => {
  const categories: { [key: string]: string[] } = {
    'Food & Drink': [],
    'Wellness & Spa': [],
    'Services & Convenience': [],
    'Business & Meeting': [],
    'Room Features': [],
    'Hotel Information': [],
    'General Facilities': [],
  };

  amenities.forEach((amenity) => {
    const lower = amenity.toLowerCase();
    if (
      lower.includes('restaurant') ||
      lower.includes('bar') ||
      lower.includes('breakfast') ||
      lower.includes('dining') ||
      lower.includes('coffee') ||
      lower.includes('buffet') ||
      lower.includes('lounge')
    ) {
      if (categories['Food & Drink']) categories['Food & Drink'].push(amenity);
    } else if (
      lower.includes('pool') ||
      lower.includes('swimming') ||
      lower.includes('gym') ||
      lower.includes('fitness') ||
      lower.includes('spa') ||
      lower.includes('sauna') ||
      lower.includes('massage') ||
      lower.includes('wellness')
    ) {
      if (categories['Wellness & Spa']) categories['Wellness & Spa'].push(amenity);
    } else if (
      lower.includes('wifi') ||
      lower.includes('internet') ||
      lower.includes('parking') ||
      lower.includes('laundry') ||
      lower.includes('reception') ||
      lower.includes('concierge') ||
      lower.includes('shuttle') ||
      lower.includes('transfer')
    ) {
      if (categories['Services & Convenience']) categories['Services & Convenience'].push(amenity);
    } else if (
      lower.includes('business') ||
      lower.includes('meeting') ||
      lower.includes('conference')
    ) {
      if (categories['Business & Meeting']) categories['Business & Meeting'].push(amenity);
    } else if (
      lower.includes('air conditioning') ||
      lower.includes('tv') ||
      lower.includes('television') ||
      lower.includes('safe') ||
      lower.includes('mini bar')
    ) {
      if (categories['Room Features']) categories['Room Features'].push(amenity);
    } else if (
      lower.includes('board') ||
      lower.includes('segment')
    ) {
      if (categories['Hotel Information']) categories['Hotel Information'].push(amenity);
    } else {
      if (categories['General Facilities']) categories['General Facilities'].push(amenity);
    }
  });

  return Object.fromEntries(Object.entries(categories).filter(([_, list]) => list.length > 0));
};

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

const DescriptionRenderer = ({ description }: { description: any }) => {
  if (!description) return <p className="text-gray-500 italic">data is not there</p>;

  const cleanText = (str: string) => {
    if (!str) return '';
    let cleaned = str
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/<\/?(ul|ol)[^>]*>/gi, '\n')
      .replace(/<li>/gi, '\n• ')
      .replace(/<\/li>/gi, '')
      .replace(/<\/?p[^>]*>/gi, '\n\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '');

    // Strip out the raw distances text since we now show them beautifully in the Attractions tab
    cleaned = cleaned.replace(/Distances are displayed to the nearest [^.]+\./ig, '');
    cleaned = cleaned.replace(/The nearest airports are:?/ig, '');
    cleaned = cleaned.replace(/The preferred airport for [^.]+\./ig, '');
    cleaned = cleaned.replace(/[^.:;?!]*?\s*-\s*[\d.]+\s*km(?:\s*\/\s*[\d.]+\s*mi)?/ig, '');

    return cleaned.replace(/\n{3,}/g, '\n\n').trim();
  };

  let content = description;
  if (typeof content === 'string') {
    let trimmed = content.trim();
    if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
      try {
        trimmed = JSON.parse(trimmed);
      } catch (e) { }
    }
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        content = JSON.parse(trimmed);
      } catch (e) { }
    } else {
      content = trimmed;
    }
  }

  if (typeof content === 'object' && content !== null) {
    const entries = Object.entries(content).filter(([_, v]) => v && String(v).trim().length > 0);

    if (entries.length === 0) return <p className="text-gray-500 italic">No description available</p>;

    return (
      <div className="space-y-8">
        {entries.map(([key, value]) => {
          const label = key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
          return (
            <div key={key} className="group">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1.5 h-4 bg-blue-600/20 rounded-full group-hover:bg-blue-600 transition-colors"></div>
                <h4 className="font-black text-gray-900 uppercase text-[11px] tracking-[0.1em]">{label}</h4>
              </div>
              <p className="text-gray-600 text-[14px] leading-[1.8] font-medium pl-3.5 border-l border-gray-100 group-hover:border-blue-100 transition-colors whitespace-pre-line">
                {cleanText(String(value))}
              </p>
            </div>
          );
        })}
      </div>
    );
  }

  return <p className="text-gray-700 leading-relaxed text-sm whitespace-pre-line">{cleanText(String(description))}</p>;
};

const HotelDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState<any>(location.state?.searchParams || null);
  const [hotelData, setHotelData] = useState<HotelData | null>(location.state?.hotel || null);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [urlSearchParams] = useSearchParams();

  const [roomProducts, setRoomProducts] = useState<any[]>([]);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const [roomsError, setRoomsError] = useState<string | null>(null);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isFacilitiesModalOpen, setIsFacilitiesModalOpen] = useState(false);
  const [selectedRooms, setSelectedRooms] = useState<Record<number, any>>({});
  const [allTjOptions, setAllTjOptions] = useState<any[]>([]);
  const [selectedRoomType, setSelectedRoomType] = useState('All');

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [sortedImages, setSortedImages] = useState<string[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const hasFetchedRef = useRef(false);

  const { isAuthenticated } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isMapInteractive, setIsMapInteractive] = useState(false);
  const [activeAttractionTab, setActiveAttractionTab] = useState('Monuments');
  const [selectedAttraction, setSelectedAttraction] = useState<string | null>(null);
  const [customMapSearch, setCustomMapSearch] = useState('');

  const dynamicAttractions = React.useMemo(() => {
    let textToParse = '';
    const safeString = (val: any) => typeof val === 'string' ? val + ' ' : '';
    textToParse += safeString(hotelData?.description);
    textToParse += safeString(hotelData?.location);
    textToParse += safeString(hotelData?.locationInfo);
    textToParse += safeString(hotelData?.facilities);

    const attractions: { name: string, dist: string, type: string }[] = [];
    const regex = /(.*?)\s*-\s*([\d.]+)\s*km(?:\s*\/\s*[\d.]+\s*mi)?/g;
    let match;
    while ((match = regex.exec(textToParse)) !== null) {
      let rawName = match[1];
      let dist = `${match[2]} km`;
      let parts = rawName.split(/[.:;]/);
      let name = parts[parts.length - 1].trim();
      if (name.includes(' mi ')) {
        parts = name.split(' mi ');
        name = parts[parts.length - 1].trim();
      }
      name = name.replace(/nearest airports are/i, '').trim();

      let type = 'Monuments';
      const nameLower = name.toLowerCase();
      if (nameLower.includes('airport') || nameLower.includes('station') || nameLower.includes('transit') || nameLower.includes('metro') || nameLower.includes('train')) {
        type = 'Trasnsportation';
      } else if (nameLower.includes('restaurant') || nameLower.includes('cafe') || nameLower.includes('dining') || nameLower.includes('bar') || nameLower.includes('bistro')) {
        type = 'Restaurants';
      } else if (nameLower.includes('gallery') || nameLower.includes('museum') || nameLower.includes('art')) {
        type = 'Galleries';
      }

      if (name && name.length > 2 && name.length < 60) {
        if (!attractions.find(a => a.name === name)) {
          attractions.push({ name, dist, type });
        }
      }
    }
    return attractions;
  }, [hotelData]);

  const getAttractionsForTab = (tab: string) => {
    if (dynamicAttractions.length > 0) {
      return dynamicAttractions.filter(a => a.type === tab);
    }
    return [];
  };

  const dynamicTabs = React.useMemo(() => {
    const tabs = Array.from(new Set(dynamicAttractions.map(a => a.type)));
    return tabs.length > 0 ? tabs : ['Monuments'];
  }, [dynamicAttractions]);

  useEffect(() => {
    if (dynamicTabs.length > 0 && !dynamicTabs.includes(activeAttractionTab)) {
      setActiveAttractionTab(dynamicTabs[0]);
    }
  }, [dynamicTabs, activeAttractionTab]);

  const displayAmenities = React.useMemo(() => {
    const list: string[] = [];
    if (Array.isArray(hotelData?.amenities)) {
      hotelData.amenities.forEach((item: any) => {
        if (typeof item === 'string' && item.trim().startsWith('[')) {
          try {
            const parsed = JSON.parse(item);
            if (Array.isArray(parsed)) {
              parsed.forEach(p => {
                if (p && typeof p === 'string') list.push(p.trim());
              });
              return;
            }
          } catch (e) { }
        }
        if (item && typeof item === 'string') {
          list.push(item.trim());
        }
      });
    }
    return Array.from(new Set(list));
  }, [hotelData?.amenities]);

  const isMultiRoom = (searchParams?.rooms?.length || 1) > 1;
  const isTJ = hotelData?.id?.startsWith('TJ:') || searchParams?.provider === 'tripjack';
  const totalSlots = searchParams?.rooms?.length || 1;
  const allSlotsSelected = Object.keys(selectedRooms).length === totalSlots;

  useEffect(() => {
    const selectedCount = Object.keys(selectedRooms).length;
    if (selectedCount === 0) return;

    console.log(`%c[Hotel Room Selection Update - ${selectedCount}/${totalSlots} Rooms Chosen]`, "color: #1565D8; font-weight: bold; font-size: 13px;");

    let combinedTotal = 0;
    const urlParams = new URLSearchParams(window.location.search);
    const inDate = searchParams?.checkIn || searchParams?.checkin || urlParams.get('checkin');
    const outDate = searchParams?.checkOut || searchParams?.checkout || urlParams.get('checkout');
    const roomNights = calculateNights(inDate, outDate) || 1;

    Object.entries(selectedRooms).forEach(([slotIdx, room]: [string, any]) => {
      const roomTotal = Number(room.price || 0);
      const perNightPrice = roomTotal / roomNights; // exact
      combinedTotal += roomTotal;

      console.log(
        `%c  Room Slot ${Number(slotIdx) + 1}:%c\n` +
        `     - Name:         ${room.title || room.roomTypeName || 'Room'}\n` +
        `     - Board/Meal:   ${room.boardName || room.mealBasis || 'Room Only'}\n` +
        `     - Price/Night:  INR ${perNightPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\n` +
        `     - Total Stay:   INR ${roomTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${roomNights} night${roomNights > 1 ? 's' : ''})`,
        "color: #bebed6ff; font-weight: bold;",
        "color: #f0e7e7ff;"
      );
    });

    if (selectedCount === totalSlots) {
      console.log(`%c  >> Combined Total Stay Cost (All Rooms): INR ${combinedTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <<`, "color: #10B981; font-weight: bold; font-size: 12px;");
    }
  }, [selectedRooms, searchParams, totalSlots]);

  const handleRoomSelect = (roomData: any, slotIndex: number) => {
    setSelectedRooms(prev => ({ ...prev, [slotIndex]: { ...roomData, roomIndex: slotIndex } }));
  };

  const navigateToBooking = (overrideFirstRoom?: any) => {
    const roomsArray = overrideFirstRoom
      ? (isTJ && isMultiRoom && overrideFirstRoom.roomInfo
        ? overrideFirstRoom.roomInfo.map((ri: any, idx: number) => ({
          ...overrideFirstRoom,
          title: ri.name,
          roomTypeName: ri.name,
          boardName: ri.mealBasis || overrideFirstRoom.boardName || overrideFirstRoom.mealBasis,
          roomIndex: idx,
          price: overrideFirstRoom.price
        }))
        : [overrideFirstRoom])
      : Array.from({ length: totalSlots }, (_, i) => selectedRooms[i]).filter(Boolean);

    const firstRoom = roomsArray[0];

    const searchParamsUrl = new URLSearchParams();
    searchParamsUrl.set('hotelId', hotelData.id);
    searchParamsUrl.set('checkIn', searchParams.checkIn || '');
    searchParamsUrl.set('checkOut', searchParams.checkOut || '');
    searchParamsUrl.set('optionId', overrideFirstRoom?.optionId || firstRoom?.optionId || firstRoom?.rateKey || firstRoom?.RoomSelectionKey || '');
    searchParamsUrl.set('rooms', encodeRoomsToUrl(searchParams?.rooms || []));
    if (searchParams.destinationCode) searchParamsUrl.set('destCode', searchParams.destinationCode);

    const reviewHash = overrideFirstRoom?.reviewHash || firstRoom?.reviewHash;
    const correlationId = overrideFirstRoom?.correlationId || firstRoom?.correlationId;
    const hid = overrideFirstRoom?.hid || firstRoom?.hid;
    if (reviewHash) searchParamsUrl.set('reviewHash', reviewHash);
    if (correlationId) searchParamsUrl.set('correlationId', correlationId);
    if (hid) searchParamsUrl.set('hid', hid);

    const totalAggregatePrice = isTJ ? (overrideFirstRoom?.price || 0) : roomsArray.reduce((acc, r) => acc + (r.price || 0), 0);

    const providerContext = {
      hotelId: hotelData.id,
      totalAggregatePrice,
      currency: hotelData.currency || 'INR',
      ...(isTJ ? {
        tjContext: {
          optionId: overrideFirstRoom?.optionId || firstRoom?.optionId || '',
          reviewHash: reviewHash || '',
          correlationId: correlationId || '',
          bookingId: ''
        }
      } : {
        rgContext: {
          roomSelectionKeys: roomsArray.map(r => r.rateKey || r.RoomSelectionKey),
          allocationDetails: firstRoom?.allocationDetails || ''
        }
      })
    };

    const selectedOptionId = overrideFirstRoom?.optionId || firstRoom?.optionId || firstRoom?.rateKey || firstRoom?.RoomSelectionKey || '';

    let patchedHotelData = { ...hotelData };
    if (isTJ && allTjOptions && allTjOptions.length > 0 && patchedHotelData.rawPayload) {
      const selectedOption = allTjOptions.find(opt => opt.optionId === selectedOptionId);
      if (selectedOption && selectedOption.pricing) {
        patchedHotelData.rawPayload = {
          ...patchedHotelData.rawPayload,
          options: [{
            ...(patchedHotelData.rawPayload.options?.[0] || {}),
            pricing: {
              totalPrice: selectedOption.pricing.totalPrice,
              basePrice: selectedOption.pricing.basePrice,
              taxes: selectedOption.pricing.taxes,
              mf: selectedOption.pricing.mf,
              mft: selectedOption.pricing.mft,
              currency: selectedOption.pricing.currency,
              gstClaimableAmount: selectedOption.pricing.gstClaimableAmount
            }
          }]
        };
      }
    }

    navigate(`/hotels/review-booking?${searchParamsUrl.toString()}`, {
      state: {
        hotelData: patchedHotelData,
        searchParams,
        selectedRoom: firstRoom,
        selectedRooms: roomsArray,
        onHoldAllowed: overrideFirstRoom?.onHoldAllowed ?? firstRoom?.onHoldAllowed ?? false,
        holdConfirm: overrideFirstRoom?.holdConfirm ?? firstRoom?.holdConfirm ?? false,
        providerContext,
      },
    });
  };

  useEffect(() => {
    hasFetchedRef.current = false;
    setSelectedRooms({});
    setAllTjOptions([]);
    setRoomProducts([]);

    if (location.state?.hotel) {
      setHotelData(location.state.hotel);
    } else if (id) {
      const isTJ = id.startsWith('TJ:') || /^\d+$/.test(id);
      const isRG = id.startsWith('RG:');
      const normalizedId = isTJ && !id.startsWith('TJ:') ? `TJ:${id}` : id;
      const propertyCode = isTJ ? normalizedId.replace('TJ:', '') : isRG ? id.replace('RG:', '') : id;

      setHotelData((prev: any) => {
        if (prev?.id === normalizedId) return prev;
        return {
          id: normalizedId,
          propertyCode,
          brandCode: '',
          name: 'Loading Hotel Details...',
          images: [],
          amenities: [],
          address: '',
          city: urlSearchParams.get('city') || '',
        };
      });
    }

    const checkin = urlSearchParams.get('checkin');
    if (checkin) {
      const city = urlSearchParams.get('city');
      const decodedRooms = decodeRoomsFromUrl(urlSearchParams.get('rooms'));

      setSearchParams((prev: any) => {
        const isSame = prev &&
          prev.checkIn === checkin &&
          prev.checkOut === urlSearchParams.get('checkout') &&
          prev.location === (city || location.state?.searchParams?.location || '') &&
          JSON.stringify(prev.rooms) === JSON.stringify(decodedRooms);

        if (isSame) return prev;

        return {
          location: city || location.state?.searchParams?.location || '',
          destinationCode: urlSearchParams.get('destCode') || location.state?.searchParams?.destinationCode || '',
          checkIn: checkin,
          checkOut: urlSearchParams.get('checkout') || '',
          rooms: decodedRooms,
          bookForGroup: false
        };
      });
    } else if (location.state?.searchParams) {
      setSearchParams(location.state.searchParams);
    }
  }, [id, location.search]);

  useEffect(() => {
    if (hotelData && searchParams && id) {
      try {
        const recentHotels = JSON.parse(localStorage.getItem('recentHotels') || '[]');
        const newEntry = {
          id: id,
          name: hotelData.name,
          location: hotelData.city || hotelData.address || hotelData.location || 'Unknown',
          rating: hotelData.rating || hotelData.starRating || 0,
          reviews: hotelData.reviewCount || hotelData.reviews || 0,
          price: hotelData.minPrice || hotelData.price || 0,
          image: (hotelData.images && hotelData.images[0]) || hotelData.image || 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg',
          searchParams: searchParams,
          hotel: hotelData
        };

        const filtered = recentHotels.filter((h: any) => h.id !== id);
        const updated = [newEntry, ...filtered].slice(0, 10);
        localStorage.setItem('recentHotels', JSON.stringify(updated));
      } catch (error) {
        console.error('Error saving to recent hotels:', error);
      }
    }
  }, [hotelData, searchParams, id]);

  useEffect(() => {
    if (hotelData?.propertyCode && searchParams && !hasFetchedRef.current) {
      hasFetchedRef.current = true;
      fetchRoomProducts();
    }
  }, [hotelData?.propertyCode, searchParams]);

  const fetchRoomProducts = async () => {
    if (!hotelData?.propertyCode || !searchParams) {
      console.log('Missing required data for fetching rooms (propertyCode or searchParams)');
      return;
    }

    setIsLoadingRooms(true);
    setRoomsError(null);

    try {
      console.log('Fetching room products for:', {
        propertyId: id,
        propertyCode: hotelData.propertyCode,
        brandCode: hotelData.brandCode,
        searchParams,
      });

      const response = await getHotelProducts(hotelData.id, {
        PropertyCode: hotelData.propertyCode,
        BrandCode: hotelData.brandCode,
        checkin: searchParams.checkIn,
        checkout: searchParams.checkOut,
        Rooms: searchParams.rooms.map((room: any) => {
          const childCount = room.Children || 0;
          let childAges = room.childrenAges || [];
          if (childCount > 0 && childAges.length === 0) {
            childAges = Array(childCount).fill(5);
          }
          return {
            numberOfRoom: 1,
            adults: room.Adults,
            children: childCount,
            childrenAges: childAges,
          };
        }),
        destinationCode: searchParams.destinationCode || searchParams.destCode,
        correlationId: hotelData?.correlationId || hotelData?.rawPayload?._correlationId,
      });

      console.log('Room products response:', response);
      if (response.body) {
        console.log('🔍 [HotelDetailPage] Detailed Info Body:', JSON.stringify(response.body, null, 2));
      }

      if (response.body) {
        const detailedInfo = response.body;
        const baseAmenities: string[] = detailedInfo.hotelFacility
          ? flattenFacilities(detailedInfo.hotelFacility) || []
          : [];

        const parseNames = (data: any): string[] => {
          if (typeof data === 'string' && data.trim().startsWith('[')) {
            try {
              const parsed = JSON.parse(data);
              if (Array.isArray(parsed)) return parsed.map((d: any) => d.name || d).filter(Boolean);
            } catch (e) { }
          }
          if (Array.isArray(data)) return data.map((d: any) => d.name || d).filter(Boolean);
          if (typeof data === 'string' && data.trim()) {
            return data.split(',').map(s => s.trim()).filter(Boolean);
          }
          return [];
        };

        setHotelData((prev: any) => {
          const finalAmenities = baseAmenities.length > 0 ? [...baseAmenities] : (prev?.amenities ? [...prev.amenities] : []);

          const segments = parseNames(detailedInfo?.hotelSegments || detailedInfo?.categoryName || detailedInfo?.segment || detailedInfo?.hotelSegment || prev?.hotelSegment);
          segments.forEach((seg: string) => {
            if (!finalAmenities.some((a: string) => a.toLowerCase() === seg.toLowerCase())) {
              finalAmenities.push(seg);
            }
          });

          const boards = parseNames(detailedInfo?.hotelBoard || detailedInfo?.boardName || detailedInfo?.board || prev?.hotelBoard);
          boards.forEach((brd: string) => {
            if (!finalAmenities.some((a: string) => a.toLowerCase() === brd.toLowerCase())) {
              finalAmenities.push(brd);
            }
          });

          const updatedData = {
            ...prev,
            name: detailedInfo.name || detailedInfo.hotelName || prev.name,
            starRating: detailedInfo.starRating || detailedInfo.rating || prev.starRating || 0,
            description: detailedInfo.description || '',
            latitude: detailedInfo.latitude || prev.latitude,
            longitude: detailedInfo.longitude || prev.longitude,
            images: Array.isArray(detailedInfo.images) && detailedInfo.images.length > 0 ? detailedInfo.images : (prev.images || []),
            address: detailedInfo.address || prev.address || '',
            city: detailedInfo.city || prev.city,
            phoneNumber: detailedInfo.phone || prev.phoneNumber,
            amenities: finalAmenities,
            reviewScore: detailedInfo.reviewScore || prev.reviewScore || 0,
            rateComments: detailedInfo.rateComments || detailedInfo.RateComments || prev.rateComments || '',
            checkInTime: detailedInfo.checkInTime || detailedInfo.checkinTime || prev.checkInTime || '',
            checkOutTime: detailedInfo.checkOutTime || detailedInfo.checkoutTime || prev.checkOutTime || '',
            propertyCode: detailedInfo.propertyCode || detailedInfo.PropertyCode || prev.propertyCode || '',
            brandCode: detailedInfo.brandCode || detailedInfo.BrandCode || prev.brandCode || '',
            policies: detailedInfo.policies || prev.policies || null,
            checkInInstructions: detailedInfo.checkInInstructions || prev.checkInInstructions || '',
            specialInstructions: detailedInfo.specialInstructions || prev.specialInstructions || '',
            fees: detailedInfo.fees || prev.fees || [],
          };
          return updatedData;
        });
      }

      const apiHotelImages: string[] = (() => {
        const imgs = Array.isArray(response.body?.images) && response.body.images.length > 0
          ? response.body.images.map(safeGetImageUrl).filter(Boolean)
          : [];
        if (imgs.length > 0) return imgs;
        return Array.isArray(hotelData?.images)
          ? hotelData.images.map(safeGetImageUrl).filter(Boolean)
          : [];
      })();

      if (response.body?.options && Array.isArray(response.body.options) && response.body.options.length > 0) {
        setAllTjOptions(response.body.options);
        console.log('[TJ Combos] Saved', response.body.options.length, 'raw options for combo matching');
      }

      let rawRooms = response.body?.products || response.products || response.body || response.rooms || [];

      if (rawRooms && !Array.isArray(rawRooms) && typeof rawRooms === 'object') {
        rawRooms = [rawRooms];
      }

      if (!Array.isArray(rawRooms)) {
        rawRooms = [];
      }

      const flattenedRooms: any[] = [];
      rawRooms.forEach((room: any) => {
        const rates = Array.isArray(room.rate)
          ? room.rate
          : room.rates
            ? Array.isArray(room.rates)
              ? room.rates
              : [room.rates]
            : [];

        const roomAmenities = room.roomFacility ? flattenFacilities(room.roomFacility) : [];

        if (rates.length > 0) {
          rates.forEach((rate: any) => {
            flattenedRooms.push({
              ...room,
              rateKey: rate.rateKey || rate.RoomSelectionKey,
              price: (() => {
                const net = Number(rate.price || rate.net || rate.rate || rate.totalPrice || 0);
                const discount = (rate.offers || []).reduce((sum: number, offer: any) => {
                  const val = parseFloat(offer.value || offer.amount || '0');
                  if (!isNaN(val)) return sum + Math.abs(val);
                  return sum;
                }, 0);
                return net + discount;
              })(),
              netPrice: Number(rate.netPrice || rate.net || rate.rate || rate.totalPrice || 0),
              taxes: Number(rate.taxes || rate.taxAmount || rate.tax || rate.totalTax || rate.fees || (rate.totalPrice && rate.net && rate.totalPrice > rate.net ? (rate.totalPrice - rate.net) : 0) || 0),
              totalPriceInclusive: (() => {
                const currency = rate.currency || hotelData.currency || 'INR';
                const baseInINR = convertToINR(Number(rate.net || rate.rate || 0), currency);
                const itemizedTaxes = rate.taxesInfo?.taxes || [];
                let taxTotalInINR = 0;
                if (itemizedTaxes.length > 0) {
                  itemizedTaxes.forEach((t: any) => {
                    taxTotalInINR += convertToINR(Number(t.amount), t.currency || 'INR');
                  });
                } else {
                  taxTotalInINR = convertToINR(Number(rate.taxes || rate.taxAmount || 0), currency);
                }
                return baseInINR + taxTotalInINR; // no rounding
              })(),
              boardName: rate.boardName || room.boardName || '',
              adults: rate.adults || (searchParams?.rooms?.[0]?.Adults ?? 0),
              children: rate.children || (searchParams?.rooms?.[0]?.Children ?? 0),
              roomTypeName: room.name || room.roomTypeName || '',
              roomTypeCode: room.roomCode || room.roomTypeCode || '',
              allotment: rate.allotment,
              rateComments: rate.rateComments || rate.RateComments || room.rateComments || room.RateComments || '',
              cancellationPolicies: rate.cancellationPolicies || room.cancellationPolicies || [],
              offers: rate.offers || room.offers || [],
              taxesInfo: rate.taxesInfo || rate.taxes || room.taxes || null,
              isMandatory: rate.isMandatory || room.isMandatory || false,
              reviewHash: rate.reviewHash || rate.ReviewHash || rate.review_hash || response.body?.reviewHash || '',
              correlationId: rate.correlationId || rate.CorrelationId || rate._correlationId || response.body?.correlationId || '',
              hid: rate.hid || rate.tjHotelId || response.body?.hid || '',
              allocationDetails: rate.allocationDetails || room.allocationDetails || '',
              mealBasis: rate.mealBasis || room.mealBasis || '',
              optionType: rate.optionType || null,
              roomInfo: rate.roomInfo || [],
              bookingNotes: rate.bookingNotes || room.bookingNotes || null,
              compliance: rate.compliance || room.compliance || null,
              pricingBreakdown: rate.pricing || room.pricing || null,
              isRefundable: rate.isRefundable ?? room.isRefundable ?? false,
              onHoldAllowed: rate.onHoldAllowed ?? room.onHoldAllowed ?? response.body?.onHoldAllowed ?? false,
              holdConfirm: rate.holdConfirm ?? room.holdConfirm ?? response.body?.holdConfirm ?? false,
              amenities: roomAmenities,
              images: (room.images && room.images.length > 0)
                ? room.images.map(safeGetImageUrl).filter(Boolean)
                : [],
              features: extractFeatures({
                hotelBoard: rate.boardName || room.boardName || rate.mealBasis || room.mealBasis,
                cancellationPolicies: rate.cancellationPolicies || room.cancellationPolicies,
                allotment: rate.allotment,
                amenities: roomAmenities,
                ...rate
              })
            });
          });
        } else {
          flattenedRooms.push({
            ...room,
            rateKey: room.rateKey || room.optionId || room.RoomSelectionKey || '',
            optionId: room.optionId || room.RoomSelectionKey || room.rateKey || '',
            price: room.price || room.rate || 0,
            roomTypeName: room.name || room.roomTypeName || '',
            allotment: room.allotment,
            reviewHash: room.reviewHash || room.ReviewHash || room.review_hash || response.body?.reviewHash || '',
            correlationId: room.correlationId || room.CorrelationId || room._correlationId || response.body?.correlationId || '',
            hid: room.hid || room.tjHotelId || response.body?.hid || '',
            allocationDetails: room.allocationDetails || '',
            bookingNotes: room.bookingNotes || null,
            isRefundable: room.isRefundable ?? false,
            onHoldAllowed: room.onHoldAllowed ?? response.body?.onHoldAllowed ?? false,
            holdConfirm: room.holdConfirm ?? response.body?.holdConfirm ?? false,
            amenities: roomAmenities,
            images: (room.images && room.images.length > 0)
              ? room.images.map(safeGetImageUrl).filter(Boolean)
              : [],
            features: extractFeatures({
              hotelBoard: room.boardName,
              amenities: roomAmenities,
              ...room
            })
          });
        }
      });

      const seen = new Set<string>();
      const uniqueRooms = flattenedRooms.filter((r: any) => {
        const key = `${r.roomTypeName}-${r.price}-${r.boardName}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      console.log('Final flattened room products (deduped):', uniqueRooms);

      setRoomProducts(uniqueRooms);

      Promise.all(uniqueRooms.map(async (room) => {
        const formatted = (room.images || []).map(formatHotelImageUrl).filter(Boolean);
        if (formatted.length > 1) {
          const sortedFormatted = await sortHotelImagesByDimensions(formatted, 1.33);
          return { ...room, images: sortedFormatted.filter(Boolean) };
        }
        return { ...room, images: formatted };
      })).then(sortedRooms => {
        setRoomProducts(sortedRooms);
      });
    } catch (error: any) {
      console.error('Error fetching room products:', error);
      setRoomsError(error.message || 'Failed to fetch room products');
    } finally {
      setIsLoadingRooms(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' });
  };

  const getRoomsGuestsSummary = () => {
    if (!searchParams?.rooms || searchParams.rooms.length === 0) {
      return '1 Room, 2 Guests';
    }
    const totalRooms = searchParams.rooms.length;
    const totalAdults = searchParams.rooms.reduce((sum: number, room: any) => sum + room.Adults, 0);
    const totalChildren = searchParams.rooms.reduce((sum: number, room: any) => sum + room.Children, 0);
    const totalGuests = totalAdults + totalChildren;
    return `${totalRooms} Room${totalRooms > 1 ? 's' : ''}, ${totalGuests} Guest${totalGuests > 1 ? 's' : ''}`;
  };

  useEffect(() => {
    if (hotelData?.images && hotelData.images.length > 0) {
      const formatted = hotelData.images.map(formatHotelImageUrl).filter(Boolean);
      setSortedImages(formatted);
      if (formatted.length > 1) {
        sortHotelImagesByDimensions(formatted).then(newSorted => {
          setSortedImages(newSorted.filter(Boolean));
        });
      }
    } else {
      setSortedImages([]);
    }
  }, [hotelData?.images]);

  const handleAutocompleteChange = (loc: string, code: string, hId?: string) => {
    setSearchParams((prev: any) => {
      if (!prev) return null;
      return {
        ...prev,
        location: loc,
        destinationCode: code,
        hotelId: hId
      };
    });
  };

  const handleSearchClick = () => {
    if (!searchParams) return;

    const roomsStr = encodeRoomsToUrl(searchParams.rooms);

    const urlSearchParams = new URLSearchParams(window.location.search);
    const city = urlSearchParams.get('city');
    if (searchParams.location !== city) {
      navigate(`/hotels/search?city=${encodeURIComponent(searchParams.location)}&destCode=${searchParams.destinationCode || ''}&checkin=${searchParams.checkIn}&checkout=${searchParams.checkOut}&rooms=${roomsStr}`, {
        state: { triggerSearch: true }
      });
    } else {
      urlSearchParams.set('city', searchParams.location || '');
      urlSearchParams.set('destCode', searchParams.destinationCode || '');
      urlSearchParams.set('checkin', searchParams.checkIn || '');
      urlSearchParams.set('checkout', searchParams.checkOut || '');
      urlSearchParams.set('rooms', roomsStr);
      navigate({ search: urlSearchParams.toString() }, { replace: true });
      setIsMobileSearchOpen(false);
    }
  };

  if (!hotelData) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <PackagesHeader activeService="hotels" />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600 mb-4">Hotel information not found</p>
            <button
              onClick={() => navigate('/hotels/search')}
              className="bg-[#1e1e6e] text-white px-6 py-2 rounded hover:bg-blue-900"
            >
              Back to Search
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gray-50 flex flex-col overflow-x-hidden">
      {/* Mobile Compact Header */}
      <div className="md:hidden bg-[#1e1e6e] text-white px-4 py-3 flex justify-between items-center sticky top-0 z-[70] shadow-md">
        <div className="flex flex-col truncate pr-4 justify-center">
          <span className="font-bold text-[15px] leading-tight truncate">{hotelData.name || searchParams?.location || 'Selected Hotel'}</span>
          <span className="text-[11px] text-[#c4c7eb] truncate mt-0.5">
            {searchParams?.checkIn ? new Date(searchParams.checkIn).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'In'} - {searchParams?.checkOut ? new Date(searchParams.checkOut).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Out'} • {getRoomsGuestsSummary()}
          </span>
        </div>
        <button
          onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
          className="bg-white/10 hover:bg-white/20 w-8 h-8 rounded-full transition-colors flex-shrink-0 flex items-center justify-center"
        >
          <FaPen size={10} />
        </button>
      </div>

      {/* Search Header */}
      <div className={`bg-gray-50/50 py-6 sticky top-0 z-[60] shadow-sm border-b border-gray-200/50 backdrop-blur-md px-4 ${!isMobileSearchOpen ? 'hidden md:block' : 'block'}`}>
        <div
          className="w-full max-w-[1216px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 md:gap-0 bg-white border-[0.67px] border-slate-300 rounded-[10px] p-[12px]"
          style={{ minHeight: '98px' }}
        >
          {isMobileSearchOpen && (
            <div className="w-full flex justify-between items-center mb-2 md:hidden">
              <h3 className="text-gray-900 font-bold text-lg">Edit Search</h3>
              <button onClick={() => setIsMobileSearchOpen(false)} className="text-gray-600 p-2 bg-gray-100 rounded-full"><FaChevronRight className="rotate-90" /></button>
            </div>
          )}

          {/* Inside Box holding single input fields */}
          <div className="flex flex-col md:flex-row gap-4 md:gap-[16px] items-center w-full md:w-[1035px] md:h-[46.52px]">

            {/* Destination */}
            <div className="relative w-full md:w-[194.2px] h-[46.52px] bg-[#F8F9FA] border-[0.79px] border-[#272E7C]/10 rounded-[4px] px-[8px] py-[4.73px] flex flex-col justify-between cursor-pointer">
              <span className="text-[#3B3F47] font-medium text-[11.83px] leading-[15.77px] font-sans" style={{ fontFamily: 'Inter, sans-serif' }}>LOCATION</span>
              <div className="flex items-center h-[22px] relative w-full">
                <FaMapMarkerAlt className="text-gray-400 absolute left-1 z-10 shrink-0 w-3.5 h-3.5" />
                {config.dashboardSearchEnabled ? (
                  <HotelAutocomplete
                    value={searchParams?.location || ''}
                    onChange={handleAutocompleteChange}
                    placeholder="Select Location"
                    className="w-full h-full bg-transparent !border-0 text-[14.98px] font-semibold text-black focus:outline-none focus:!ring-0 pl-6 pr-0 py-0 placeholder-gray-400 truncate"
                    style={{ fontFamily: 'Poppins, sans-serif' }}
                  />
                ) : (
                  <DestinationAutocomplete
                    value={searchParams?.location || ''}
                    onChange={handleAutocompleteChange}
                    placeholder="Select Location"
                    className="w-full h-full bg-transparent !border-0 text-[14.98px] font-semibold text-black focus:outline-none focus:!ring-0 pl-6 pr-0 py-0 placeholder-gray-400 truncate"
                    style={{ fontFamily: 'Poppins, sans-serif' }}
                  />
                )}
              </div>
            </div>

            {/* DEPART */}
            <div className="flex-1 px-2 sm:px-4 py-2 sm:py-0 sm:border-r sm:border-gray-200 border-t sm:border-t-0 border-gray-100">
              <p className="text-[10px] sm:text-[11px] text-gray-400 font-semibold uppercase tracking-wider mb-0.5">
                Depart
              </p>
              <p className="text-[13px] sm:text-[14px] font-semibold text-gray-800 truncate flex items-center gap-1.5">
                <FaCalendarAlt className="text-gray-400 text-[10px] flex-shrink-0" />
                {searchParams?.checkIn ? formatDate(searchParams.checkIn) : 'Select Date'}
              </p>
            </div>

            {/* RETURN */}
            <div className="flex-1 px-2 sm:px-4 py-2 sm:py-0 sm:border-r sm:border-gray-200 border-t sm:border-t-0 border-gray-100">
              <p className="text-[10px] sm:text-[11px] text-gray-400 font-semibold uppercase tracking-wider mb-0.5">
                Return
              </p>
              <p className="text-[13px] sm:text-[14px] font-semibold text-gray-800 truncate flex items-center gap-1.5">
                <FaCalendarAlt className="text-gray-400 text-[10px] flex-shrink-0" />
                {searchParams?.checkOut ? formatDate(searchParams.checkOut) : 'Select Date'}
              </p>
            </div>

            {/* NO OF GUESTS */}
            <div className="flex-1 px-2 sm:px-4 py-2 sm:py-0 border-t sm:border-t-0 border-gray-100">
              <p className="text-[10px] sm:text-[11px] text-gray-400 font-semibold uppercase tracking-wider mb-0.5">
                No of Guests
              </p>
              <p className="text-[13px] sm:text-[14px] font-semibold text-gray-800 truncate flex items-center gap-1.5">
                👤 {getRoomsGuestsSummary()}
              </p>
            </div>
          </div>

          {/* Search Button */}
          <div className="mt-3 sm:mt-0 sm:ml-3 flex-shrink-0">
            <button
              onClick={() => setIsMobileSearchOpen(false)}
              className="w-full sm:w-auto px-6 lg:px-8 py-2.5 rounded-lg font-bold text-[13px] transition-all active:scale-95 hover:shadow-md"
              style={{
                backgroundColor: '#F5A623',
                color: '#fff',
                minWidth: '100px',
              }}
            >
              Search
            </button>
          </div>
        </div>
      </div>

      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 py-4 md:py-6">
          {/* Breadcrumb */}
          <div className="flex items-center text-[12px] sm:text-[13px] text-gray-500 mb-4 font-medium gap-1.5">
            <span className="cursor-pointer hover:underline hover:text-gray-800 transition-colors" onClick={() => navigate('/dashboard')}>
              Home
            </span>
            <FaChevronRight className="text-gray-300" size={8} />
            <span className="cursor-pointer hover:underline font-bold text-gray-900 transition-colors" onClick={() => navigate('/hotels/search')}>
              Hotels in {searchParams?.location || 'Selected Location'}
            </span>
          </div>

          {/* Hotel Name, Location, Images and Price wrapper */}
          <div className="w-full lg:max-w-[1210px] lg:h-auto flex flex-col gap-[24px] mx-auto mb-6 px-4 lg:px-0 mt-[16px]">
            {/* hotel name location box */}
            <div className="w-full lg:max-w-[554px] lg:h-auto flex flex-col gap-[15px] justify-between">
              {/* Hotel Name & Rating */}
              <div className="flex items-center gap-[6px] flex-wrap">
                <h1 className="text-[20px] sm:text-[24px] lg:text-[28px] font-bold text-[#1C1B20] leading-none" style={{ fontFamily: 'Inter, sans-serif' }}>
                  {hotelData.name}
                </h1>
                <div className="flex items-center gap-1 bg-white px-2 py-0.5 rounded shrink-0">
                  <FaStar className="text-[#EF4348] text-[14px]" />
                  <span className="text-[14px] font-bold text-[#1C1B20]">{hotelData.rating || '4.5'}</span>
                </div>
              </div>

              {/* Address + See On Map */}
              <div className="w-full lg:max-w-[550.73px] lg:h-auto flex items-center text-[13px] sm:text-[14px] text-gray-600 font-medium">
                <FaMapMarkerAlt className="text-[#EF4348] mr-1.5 flex-shrink-0 text-[12px]" />
                <span className="truncate">{hotelData.address || hotelData.location || hotelData.city || ''}</span>
                {hotelData.latitude && hotelData.longitude ? (
                  <a
                    href={`https://www.google.com/maps?q=${hotelData.latitude},${hotelData.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] font-semibold text-[#EF4348] hover:text-[#c53236] underline transition-colors ml-2 shrink-0"
                  >
                    See On Map
                  </a>
                ) : (
                  <span
                    className="text-[13px] font-semibold text-[#EF4348] hover:text-[#c53236] underline transition-colors cursor-pointer ml-2 shrink-0"
                    onClick={() => {
                      const q = encodeURIComponent(hotelData.address || hotelData.name || '');
                      window.open(`https://www.google.com/maps/search/${q}`, '_blank');
                    }}
                  >
                    See On Map
                  </span>
                )}
              </div>
            </div>

            {/* hotel images and price container */}
            <div className="w-full lg:min-h-[385px] flex flex-col lg:flex-row justify-between items-stretch gap-4 lg:gap-6">
              {/* Hotel Images - Left Side */}
              <div className="w-full lg:max-w-[785.97px] min-w-0 flex-1 h-[250px] sm:h-[300px] lg:h-[384.94px] relative rounded-[8.78px] overflow-hidden">
                {/* Desktop exact fluid grid layout */}
                <div className="hidden lg:grid w-full h-full grid-cols-[1.8fr_1fr] gap-[8.78px]">
                  {/* Image 1 */}
                  <div className="rounded-[8.78px] overflow-hidden bg-[#D9D9D9] h-full w-full">
                    {sortedImages[0] ? (
                      <img src={sortedImages[0]} alt="Main" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs italic">No Photo</div>
                    )}
                  </div>

                  {/* Column for Image 2 and 3 */}
                  <div className="grid grid-rows-2 gap-[8.78px] h-full">
                    {/* Image 2 */}
                    <div className="rounded-[8.78px] overflow-hidden bg-[#D9D9D9] h-full w-full">
                      {sortedImages[1] || sortedImages[0] ? (
                        <img src={sortedImages[1] || sortedImages[0]} alt="Secondary" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs italic">No Photo</div>
                      )}
                    </div>

                    {/* Image 3 */}
                    <div className="rounded-[8.78px] overflow-hidden relative bg-[#D9D9D9] h-full w-full">
                      {sortedImages[2] || sortedImages[0] ? (
                        <img src={sortedImages[2] || sortedImages[0]} alt="Tertiary" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs italic">No Photo</div>
                      )}
                      {sortedImages.length > 3 && (
                        <div
                          className="absolute bottom-3 right-3 bg-white/90 px-2.5 py-1 rounded-lg flex items-center gap-1.5 text-[11px] font-bold text-gray-700 backdrop-blur-sm cursor-pointer shadow-lg hover:bg-white transition-all transform hover:scale-105"
                          onClick={() => setIsGalleryOpen(true)}
                        >
                          <FaCamera className="text-gray-500 w-3 h-3" />
                          <span>{sortedImages.length} Photos</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Mobile/Tablet responsive layout */}
                <div className="block lg:hidden w-full h-full">
                  <div className="grid grid-cols-[60%_40%] gap-2 h-full">
                    <div className="rounded-[8.78px] overflow-hidden h-full w-full bg-[#D9D9D9]">
                      {sortedImages[0] ? (
                        <img src={sortedImages[0]} alt="Main" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs italic">No Photo</div>
                      )}
                    </div>
                    <div className="grid grid-rows-2 gap-2 h-full">
                      <div className="rounded-[8.78px] overflow-hidden h-full w-full bg-[#D9D9D9]">
                        <img src={sortedImages[1] || sortedImages[0]} alt="Secondary" className="w-full h-full object-cover" />
                      </div>
                      <div className="rounded-[8.78px] overflow-hidden relative h-full w-full bg-[#D9D9D9]">
                        <img src={sortedImages[2] || sortedImages[0]} alt="Tertiary" className="w-full h-full object-cover" />
                        {sortedImages.length > 3 && (
                          <div
                            className="absolute bottom-2 right-2 bg-white/90 px-2 py-0.5 rounded text-[10px] font-bold text-gray-700 cursor-pointer shadow"
                            onClick={() => setIsGalleryOpen(true)}
                          >
                            {sortedImages.length} Photos
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Price Card - Right Side */}
              <div
                className="w-full lg:w-[407px] flex-shrink-0"
                style={{
                  borderRadius: '20px',
                  padding: '20px',
                  background: '#E9EBF8B2',
                  boxShadow: '0px 4px 4px 0px rgba(0,0,0,0.25)',
                }}
              >
                {/* inside booking box */}
                <div className="w-full h-full flex flex-col justify-between" style={{ gap: '10px' }}>
                  {(() => {
                    const availableRooms = selectedRoomType === 'All' ? roomProducts : roomProducts.filter(r => (r.roomTypeName || r.roomType) === selectedRoomType);
                    if (availableRooms.length > 0) {
                      const nights = calculateNights(searchParams?.checkIn, searchParams?.checkOut) || 1;
                      const rawFeatured = availableRooms[0];
                      const apiTotal = rawFeatured.totalPriceInclusive || rawFeatured.price || 0;
                      const retailTotal = apiTotal;
                      const featuredRoom = {
                        ...rawFeatured,
                        apiPrice: rawFeatured.price || 0,
                        apiTotalPriceInclusive: apiTotal,
                        totalPriceInclusive: retailTotal,
                        price: retailTotal,
                      };

                      const perNightPrice = Number(featuredRoom.price) / nights;
                      const featuredFeatures = extractFeatures({
                        hotelBoard: featuredRoom.boardName,
                        cancellationPolicies: featuredRoom.cancellationPolicies,
                        allotment: featuredRoom.allotment,
                        amenities: featuredRoom.amenities,
                        ...featuredRoom
                      })
                    }
                    rateKey = { featuredRoom.rateKey }
                    boardName = { featuredRoom.boardName }
                    adults = { featuredRoom.adults }
                    children = { featuredRoom.children }
                    roomTypeCode = { featuredRoom.roomTypeCode }
                    hotelData = { hotelData }
                    searchParams = { searchParams }
                    rateComments = { featuredRoom.rateComments }
                    taxesInfo = { featuredRoom.taxesInfo }
                    cancellationPolicies = { featuredRoom.cancellationPolicies }
                    offers = { featuredRoom.offers || [] }
                    roomInfo = { featuredRoom.roomInfo }
                    variant = "featured"
                    reviewHash = { featuredRoom.reviewHash }
                    correlationId = { featuredRoom.correlationId }
                    hid = { featuredRoom.hid }
                    mealBasis = { featuredRoom.mealBasis }
                    compliance = { featuredRoom.compliance }
                    pricingBreakdown = { featuredRoom.pricing || featuredRoom.pricingBreakdown }
                    onHoldAllowed = { featuredRoom.onHoldAllowed }
                    bed_config = { featuredRoom.bed_config }
                    amenities = { hotelData?.amenities || featuredRoom.amenities
                  }
                    />
                  );
                }
                  return (
                  <div className="h-full bg-white rounded-xl border border-dashed border-gray-300 flex items-center justify-center text-gray-400">
                    {roomProducts.length === 0 ? 'Loading best room option...' : 'No rooms match this filter.'}
                  </div>
                  );
              })()}
                </div>
              </div>

              {/* Section Tab Navigation */}
              <div
                className="mb-10 w-full max-w-[1210px] mx-auto flex items-center justify-between overflow-x-auto no-scrollbar bg-white"
                style={{
                  height: '62px',
                  borderRadius: '8px',
                  border: '0.6px solid #00000066',
                  padding: '16px',
                }}
              >
                {['Description', 'Rooms', 'Location', 'Facilities', 'Policies', 'Ratings'].map((tab, idx) => (
                  <button
                    key={tab}
                    onClick={() => {
                      const sectionMap: Record<string, string> = {
                        'Description': 'description-section',
                        'Rooms': 'rooms-section',
                        'Location': 'location-section',
                        'Facilities': 'facilities-section',
                        'Policies': 'policies-section',
                        'Ratings': 'ratings-section',
                      };
                      const el = document.getElementById(sectionMap[tab]);
                      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className={`whitespace-nowrap flex items-center justify-center transition-colors shrink-0`}
                    style={{
                      padding: '4px',
                      gap: '10px',
                      borderBottom: idx === 0 ? '2px solid #3771D4' : 'none',
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 600,
                      fontSize: '18px',
                      lineHeight: '100%',
                      color: idx === 0 ? '#3771D4' : '#000000'
                    }}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Popular Facilities */}
              <div
                id="facilities-section"
                className="mb-8 flex flex-col w-full mx-auto"
                style={{ maxWidth: '1214px', gap: '24px' }}
              >
                {/* Title row */}
                <div
                  className="flex items-center justify-between w-full"
                  style={{ height: '29px' }}
                >
                  <h2
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 700,
                      fontSize: '24px',
                      lineHeight: '100%',
                      color: '#3771D4',
                      margin: 0
                    }}
                  >
                    Popular Facilities
                  </h2>
                  <button
                    onClick={() => setIsFacilitiesModalOpen(true)}
                    style={{
                      fontFamily: '"M PLUS 1p", sans-serif',
                      fontWeight: 500,
                      fontSize: '12px',
                      lineHeight: '100%',
                      textDecoration: 'underline',
                      color: '#000000',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    + view more
                  </button>
                </div>
                {/* Facilities list */}
                {displayAmenities.length > 0 ? (
                  <div
                    className="flex items-center justify-between w-full overflow-x-auto no-scrollbar gap-4 sm:gap-0"
                    style={{ minHeight: '35px' }}
                  >
                    {displayAmenities.slice(0, 6).map((amenity: string, i: number) => (
                      <div
                        key={i}
                        className="flex items-center gap-[4px] flex-shrink-0"
                        style={{ width: '140px', height: '35px' }}
                      >
                        <span className="text-gray-800 flex items-center justify-center w-[20px] shrink-0">
                          {getAmenityIcon(amenity)}
                        </span>
                        <span
                          className="whitespace-nowrap truncate"
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 500,
                            fontSize: '15px',
                            lineHeight: '100%',
                            color: '#000000'
                          }}
                        >
                          {amenity}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-500 italic text-sm">No facilities data available</div>
                )}
              </div>

              {/* Description */}
              <div
                id="description-section"
                className="mb-8 flex flex-col w-full mx-auto"
                style={{ maxWidth: '1214px', gap: '24px' }}
              >
                <h2
                  className="w-full flex items-center"
                  style={{
                    height: '29px',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 700,
                    fontSize: '24px',
                    lineHeight: '100%',
                    color: '#3771D4',
                    margin: 0
                  }}
                >
                  Description
                </h2>
                <div
                  className="w-full overflow-hidden [&_p]:!text-[16px] [&_p]:!text-[#1A1F4D] [&_p]:!leading-[24px] [&_p]:!tracking-[-0.004em] [&_p]:!text-justify [&_p]:!font-['Inter']"
                >
                  <DescriptionRenderer description={hotelData.description} />
                </div>
              </div>

              <div id="rooms-section" className="mb-8 md:mb-12">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 md:mb-6 gap-3">
                  <div className="flex items-center gap-2 md:gap-3">
                    <div className="w-1.5 h-5 md:h-6 bg-blue-600 rounded-full"></div>
                    <h2 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight">Available Rooms</h2>
                    {roomProducts.length > 0 && (
                      <span className="ml-2 px-2.5 py-0.5 bg-blue-600 text-white text-xs font-bold rounded-full">
                        {roomProducts.length} {roomProducts.length === 1 ? 'offer' : 'offers'}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-xs font-bold text-gray-400 uppercase tracking-widest hidden md:flex">
                    <span>{Array.from(new Set(roomProducts.map(r => r.roomTypeName || r.roomType).filter(Boolean))).length} Categories Found</span>
                    <div className="w-px h-4 bg-gray-200"></div>
                    <span>{roomProducts.length} Total Offers</span>
                  </div>
                </div>

                <div
                  className="flex flex-col lg:flex-row items-start lg:items-center justify-between mx-auto mb-6 w-full"
                  style={{ maxWidth: '1214px', minHeight: '39px', gap: '16px' }}
                >
                  {/* Room Type Dropdown Container */}
                  <div
                    className="flex items-center shrink-0 w-full lg:w-auto"
                    style={{ minWidth: '221px', height: '19px', gap: '16px' }}
                  >
                    <span
                      className="shrink-0"
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 400,
                        fontSize: '16px',
                        lineHeight: '100%',
                        color: '#000000'
                      }}
                    >
                      Room Type :
                    </span>
                    <div className="relative flex-1 lg:flex-none" ref={dropdownRef} style={{ maxWidth: '150px', height: '19px' }}>
                      <div onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="w-full h-full flex items-center justify-between bg-transparent cursor-pointer select-none" style={{ gap: '12px' }}>
                        <span
                          className="truncate"
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 600,
                            fontSize: '14px',
                            color: '#000000'
                          }}
                        >
                          {selectedRoomType === 'All' ? 'All Rooms' : selectedRoomType}
                        </span>
                        <svg className={`fill-current h-4 w-4 text-gray-800 shrink-0 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                      </div>
                      {isDropdownOpen && (
                        <div className="absolute top-full left-0 mt-4 w-[280px] bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 origin-top animate-in fade-in slide-in-from-top-2 duration-200">
                          <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                            <div className={`px-5 py-3 cursor-pointer text-[13.5px] transition-colors flex items-center justify-between ${selectedRoomType === 'All' ? 'bg-[#1565D8] text-white font-bold' : 'text-[#1e1e6e] hover:bg-gray-50 font-medium'}`} onClick={() => { setSelectedRoomType('All'); setIsDropdownOpen(false); }}>
                              All Rooms
                              {selectedRoomType === 'All' && <FaCheckCircle size={14} className="text-white" />}
                            </div>
                            {Array.from(new Set(roomProducts.map(r => r.roomTypeName || r.roomType).filter(Boolean))).map(type => (
                              <div key={type as string} className={`px-5 py-3 cursor-pointer text-[13.5px] border-t border-gray-50 flex items-center justify-between transition-colors ${selectedRoomType === type ? 'bg-[#1565D8] text-white font-bold' : 'text-[#1e1e6e] hover:bg-gray-50 font-medium'}`} onClick={() => { setSelectedRoomType(type as string); setIsDropdownOpen(false); }}>
                                <span className="truncate pr-2">{type as string}</span>
                                {selectedRoomType === type && <FaCheckCircle size={14} className="text-white shrink-0" />}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Properties Pills */}
                  <div
                    className="flex items-center overflow-x-auto no-scrollbar w-full lg:flex-1 lg:max-w-[511px] lg:ml-auto min-w-0"
                    style={{ minHeight: '39px', gap: '15px' }}
                  >
                    {displayAmenities.slice(0, 15).map((amenity: string, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-center justify-center whitespace-nowrap flex-shrink-0 transition-all cursor-default"
                        style={{
                          minWidth: '108px',
                          height: '38.34px',
                          borderRadius: '13.76px',
                          border: '0.98px solid #E2E2E2',
                          padding: '8.9px',
                          background: '#FFFFFFF7',
                          gap: '8.9px'
                        }}
                      >
                        <span
                          className="truncate"
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 400,
                            fontSize: '15px',
                            lineHeight: '100%',
                            color: '#000000'
                          }}
                        >
                          {amenity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {(() => {
                const pol = hotelData.policies || {};
                const checkInCheckOut = pol.checkInCheckOut || {};
                const checkinFrom = checkInCheckOut.checkin_from || hotelData.checkInTime || '';
                const checkoutFrom = checkInCheckOut.checkout_from || hotelData.checkOutTime || '';

                // Parse know_before_you_go — may be a JSON string or plain object
                let knowBefore: Record<string, string> = {};
                try {
                  const raw = pol.know_before_you_go;
                  if (typeof raw === 'string') {
                    let trimmed = raw.trim();
                    if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
                      try {
                        trimmed = JSON.parse(trimmed);
                      } catch (e) { }
                    }
                    if (trimmed.startsWith('{')) {
                      knowBefore = JSON.parse(trimmed);
                    } else if (trimmed) {
                      knowBefore = { 'Policy': trimmed };
                    }
                  } else if (typeof raw === 'object' && raw !== null) {
                    knowBefore = raw;
                  }
                } catch {
                  // ignore parse errors
                }

                const knowBeforeEntries = Object.entries(knowBefore).filter(([, v]) => v);
                const hasAnyPolicy = checkinFrom || checkoutFrom || knowBeforeEntries.length > 0 ||
                  hotelData.checkInInstructions || hotelData.specialInstructions || hotelData.rateComments ||
                  (hotelData.fees && hotelData.fees.length > 0);

                if (!hasAnyPolicy) return null;
                return (
                  <div id="policies-section" className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 mb-10">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
                      <h2 className="text-xl font-black text-gray-900 tracking-tight">Hotel Policies & Instructions</h2>
                    </div>

                    {/* Check-in / Check-out */}
                    {(checkinFrom || checkoutFrom) && (
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        {checkinFrom && (
                          <div className="flex items-center gap-3 bg-blue-50 rounded-xl px-4 py-4 border border-blue-100/60">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-blue-600 flex-shrink-0">
                              <FaCalendarAlt size={16} />
                            </div>
                            <div>
                              <p className="text-[10px] text-blue-500 font-bold uppercase tracking-wider mb-0.5">Check-in From</p>
                              <p className="text-gray-900 font-bold text-sm">{checkinFrom}</p>
                            </div>
                          </div>
                        )}
                        {checkoutFrom && (
                          <div className="flex items-center gap-3 bg-amber-50 rounded-xl px-4 py-4 border border-amber-100/60">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-amber-600 flex-shrink-0">
                              <FaCalendarAlt size={16} />
                            </div>
                            <div>
                              <p className="text-[10px] text-amber-500 font-bold uppercase tracking-wider mb-0.5">Check-out By</p>
                              <p className="text-gray-900 font-bold text-sm">{checkoutFrom}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Know Before You Go */}
                    {knowBeforeEntries.length > 0 && (
                      <div className="mb-5">
                        <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                          <span className="text-base">📋</span> Know Before You Go
                        </p>
                        <div className="space-y-3">
                          {knowBeforeEntries.map(([key, val]) => (
                            <div key={key} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                              <p className="text-[11px] font-bold text-[#1e1e6e] uppercase tracking-wider mb-1">{key}</p>
                              <p className="text-gray-700 text-[13px] leading-relaxed whitespace-pre-line">{val}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Additional Fees & Charges */}
                    {hotelData.fees && hotelData.fees.length > 0 && (
                      <div className="mb-5">
                        <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <span className="text-base">💵</span> Additional Fees & Charges
                        </p>
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-2">
                          {hotelData.fees.map((fee: any, idx: number) => {
                            const feeText = typeof fee === 'string' ? fee : fee.description || fee.name || JSON.stringify(fee);
                            return (
                              <div key={idx} className="text-gray-700 text-[13px] leading-relaxed flex items-start gap-2">
                                <span className="text-blue-500 mt-0.5">•</span>
                                <span>{feeText}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Check-in Instructions */}
                    {hotelData.checkInInstructions && (
                      <div className="mb-5">
                        <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <span className="text-base">📝</span> Check-in Instructions
                        </p>
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 text-gray-700 text-[13px] leading-relaxed whitespace-pre-line">
                          {hotelData.checkInInstructions}
                        </div>
                      </div>
                    )}

                    {/* Special Instructions */}
                    {hotelData.specialInstructions && (
                      <div className="mb-5">
                        <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <span className="text-base">⚠️</span> Special Instructions
                        </p>
                        <div className="bg-amber-50 rounded-xl p-4 border border-amber-100 text-gray-700 text-[13px] leading-relaxed whitespace-pre-line">
                          {hotelData.specialInstructions}
                        </div>
                      </div>
                    )}

                    {/* Tariff Notes / Rate Comments */}
                    {hotelData.rateComments && (
                      <div>
                        <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <span className="text-base">💡</span> Tariff Notes
                        </p>
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 text-gray-700 text-[13px] leading-relaxed whitespace-pre-line">
                          {hotelData.rateComments}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}


              <div className="mb-20" id="rooms">
                {(() => {
                  // Exact pricing – no rounding
                  const markedUpRoomProducts = roomProducts.map((room: any) => {
                    const nights = calculateNights(searchParams?.checkIn, searchParams?.checkOut) || 1;
                    const apiTotal = room.price || room.totalPriceInclusive || 0;
                    // Use exact total – do NOT round per‑night and multiply back
                    const retailTotal = apiTotal;
                    return {
                      ...room,
                      apiPrice: room.price || 0,
                      apiTotalPriceInclusive: apiTotal,
                      totalPriceInclusive: retailTotal,
                      price: retailTotal,
                    };
                  });

                  return (
                    <>
                      {isLoadingRooms && (
                        <div className="flex items-center justify-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
                          <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                            <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Loading Rooms...</p>
                          </div>
                        </div>
                      )}

                      {roomsError && (
                        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-8 text-center shadow-sm">
                          <div className="text-5xl mb-4">⚠️</div>
                          <p className="text-gray-800 font-semibold mb-2 text-lg">No API data</p>
                          <p className="text-sm text-gray-600 mb-4">We couldn't retrieve room products at this time.</p>
                          <button onClick={fetchRoomProducts} className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-semibold shadow-md hover:shadow-lg transition-all">Try Again</button>
                        </div>
                      )}

                      {!roomsError && <HotelValidationPanel products={roomProducts} isMultiRoom={isMultiRoom} isLoading={isLoadingRooms} />}

                      {!isLoadingRooms && !roomsError && roomProducts.length > 0 && (
                        <>
                          {isMultiRoom && !isTJ ? (
                            <div className="space-y-10">
                              {Array.from({ length: totalSlots }, (_, slotIdx) => {
                                const slotConfig = searchParams.rooms[slotIdx];
                                const slotAdults = slotConfig?.Adults || 1;
                                const slotChildren = slotConfig?.Children || 0;
                                const selected = selectedRooms[slotIdx];
                                const otherSelected = Object.values(selectedRooms).find((r: any) => r && r.roomIndex !== slotIdx) as any;
                                const otherBoard = otherSelected ? (otherSelected.boardName || otherSelected.mealBasis || '').trim().toLowerCase() : null;

                                return (
                                  <div key={slotIdx}>
                                    <div className={`flex items-center justify-between mb-4 p-4 rounded-xl border-2 ${selected ? 'border-green-400 bg-green-50' : 'border-blue-200 bg-blue-50'}`}>
                                      <div>
                                        <h3 className="font-bold text-gray-900 text-base">Room {slotIdx + 1}</h3>
                                        <p className="text-sm text-gray-600">
                                          {slotAdults} Adult{slotAdults > 1 ? 's' : ''}
                                          {slotChildren > 0 ? `, ${slotChildren} Child${slotChildren > 1 ? 'ren' : ''}` : ''}
                                        </p>
                                      </div>
                                      {selected && (
                                        <div className="flex items-center gap-2 text-green-700 font-semibold text-sm">
                                          <FaCheckCircle className="text-green-500" size={16} />
                                          {selected.title || 'Room selected'}
                                        </div>
                                      )}
                                      {!selected && (() => {
                                        if (otherSelected && isTJ) {
                                          return (
                                            <span className="text-amber-700 text-[10px] uppercase tracking-wider font-extrabold bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg animate-pulse flex items-center gap-1.5 shadow-sm">
                                              ⚠️ Must match board: "{otherSelected.boardName || otherSelected.mealBasis || 'Room Only'}"
                                            </span>
                                          );
                                        }
                                        return <span className="text-blue-600 text-sm font-semibold">← Choose a room</span>;
                                      })()}
                                    </div>
                                    {/* Cards for this slot */}
                                    <div className="grid grid-cols-1 gap-6">
                                      {(selectedRoomType === 'All' ? markedUpRoomProducts : markedUpRoomProducts.filter(r => (r.roomTypeName || r.roomType) === selectedRoomType)).map((room: any, index: number) => {
                                        const currentBoard = (room.boardName || room.mealBasis || '').trim().toLowerCase();
                                        const isSelectable = isTJ && isMultiRoom && otherBoard ? (otherBoard === currentBoard) : true;

                                        return (
                                          <div key={index} className={`transition-all duration-300 ${isSelectable ? '' : 'opacity-30 filter grayscale-[40%] pointer-events-none'}`}>
                                            <RoomCard
                                              onRequireLogin={() => setShowLoginModal(true)}
                                              title={room.roomTypeName || 'Room'}
                                              price={room.totalPriceInclusive || room.price || 0}
                                              netPrice={room.apiTotalPriceInclusive || room.apiPrice || 0}
                                              image={formatHotelImageUrl(room.images?.[0] || room.image) || ''}
                                              images={(room.images || []).map(formatHotelImageUrl).filter(Boolean)}
                                              features={extractFeatures({
                                                hotelBoard: room.boardName,
                                                cancellationPolicies: room.cancellationPolicies,
                                                allotment: room.allotment,
                                                amenities: room.amenities,
                                                ...room
                                              })}
                                              rateKey={room.rateKey}
                                              boardName={room.boardName}
                                              adults={slotAdults}
                                              children={slotChildren}
                                              roomTypeCode={room.roomTypeCode}
                                              numberOfRooms={room.numberOfRooms}
                                              allotment={room.allotment}
                                              hotelData={hotelData}
                                              searchParams={searchParams}
                                              rateComments={room.rateComments}
                                              cancellationPolicies={room.cancellationPolicies || []}
                                              offers={room.offers || []}
                                              roomInfo={room.roomInfo}
                                              taxesInfo={room.taxesInfo || null}
                                              isMandatory={room.isMandatory || false}
                                              isSelected={selected?.rateKey === room.rateKey && selected?.roomIndex === slotIdx}
                                              onSelect={(roomData) => handleRoomSelect(roomData, slotIdx)}
                                              roomIndex={slotIdx}
                                              variant="grid"
                                              reviewHash={room.reviewHash}
                                              correlationId={room.correlationId}
                                              hid={room.hid}
                                              mealBasis={room.mealBasis}
                                              compliance={room.compliance}
                                              pricingBreakdown={room.pricing || room.pricingBreakdown}
                                              onHoldAllowed={room.onHoldAllowed}
                                              bookingNotes={room.bookingNotes}
                                              bed_config={room.bed_config}
                                              amenities={hotelData?.amenities || room.amenities}
                                            />
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                );
                              })}
                              {allSlotsSelected && (() => {
                                const matchedTjCombo = isTJ && isMultiRoom && allTjOptions && allTjOptions.length > 0
                                  ? allTjOptions.find(opt => {
                                    if (!opt.roomInfo || opt.roomInfo.length !== totalSlots) return false;
                                    return opt.roomInfo.every((ri: any, idx: number) => {
                                      const sel = selectedRooms[idx];
                                      if (!sel) return false;
                                      const selBoard = (sel.boardName || sel.mealBasis || '').trim().toLowerCase();
                                      const optBoard = (ri.mealBasis || opt.mealBasis || '').trim().toLowerCase();
                                      const selCode = sel.roomTypeCode || '';
                                      const optCode = ri.roomCode || '';
                                      return selCode === optCode && selBoard === optBoard;
                                    });
                                  })
                                  : null;

                                const isComboUnavailable = isTJ && isMultiRoom && !matchedTjCombo;
                                let comboPrice = Object.values(selectedRooms).reduce((s: number, r: any) => s + Number(r.price || 0), 0);
                                return (
                                  <div className="sticky bottom-4 z-20 animate-in slide-in-from-bottom-4 duration-300">
                                    <div className={`${isComboUnavailable ? 'bg-red-600' : 'bg-green-600'} text-white rounded-2xl shadow-2xl p-4 flex items-center justify-between`}>
                                      <div>
                                        <p className="font-bold text-base">All {totalSlots} rooms selected!</p>
                                        {isComboUnavailable ? (
                                          <p className="text-red-100 text-sm">⚠️ This combination is unavailable — please change a room</p>
                                        ) : (
                                          <>
                                            <p className="text-green-100 text-sm font-semibold">
                                              Total: ₹{comboPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </p>
                                            {isTJ && isMultiRoom && <p className="text-green-200 text-[10px]">Live price from TripJack API ✓</p>}
                                          </>
                                        )}
                                      </div>
                                      <button
                                        disabled={isComboUnavailable}
                                        onClick={() => {
                                          if (!isAuthenticated) {
                                            setShowLoginModal(true);
                                            return;
                                          }
                                          navigateToBooking(isTJ && isMultiRoom ? matchedTjCombo : undefined);
                                        }}
                                        className={`${isComboUnavailable ? 'bg-red-200 text-red-800 cursor-not-allowed' : 'bg-white text-green-700 hover:bg-green-50'} font-bold px-6 py-2.5 rounded-xl transition-all active:scale-95 shadow-md text-sm uppercase tracking-wide`}
                                      >
                                        {isComboUnavailable ? 'Combo Unavailable' : 'Book Selected Rooms →'}
                                      </button>
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          ) : (
                            /* Single-room mode: flat grid (original behaviour) */
                            <div className="grid grid-cols-1 gap-6">
                              {(selectedRoomType === 'All' ? markedUpRoomProducts : markedUpRoomProducts.filter(r => (r.roomTypeName || r.roomType) === selectedRoomType)).map((room: any, index: number) => (
                                <RoomCard
                                  onRequireLogin={() => setShowLoginModal(true)}
                                  key={index}
                                  title={room.roomTypeName || 'Room'}
                                  price={room.totalPriceInclusive || room.price || 0}
                                  netPrice={room.apiTotalPriceInclusive || room.apiPrice || 0}
                                  image={formatHotelImageUrl(room.images?.[0] || room.image) || ''}
                                  images={room.images || []}
                                  features={extractFeatures({
                                    hotelBoard: room.boardName,
                                    cancellationPolicies: room.cancellationPolicies,
                                    allotment: room.allotment,
                                    amenities: room.amenities,
                                    ...room
                                  })}
                                  rateKey={room.rateKey}
                                  boardName={room.boardName}
                                  adults={room.adults}
                                  children={room.children}
                                  roomTypeCode={room.roomTypeCode}
                                  numberOfRooms={room.numberOfRooms}
                                  allotment={room.allotment}
                                  hotelData={hotelData}
                                  searchParams={searchParams}
                                  rateComments={room.rateComments}
                                  cancellationPolicies={room.cancellationPolicies || []}
                                  offers={room.offers || []}
                                  roomInfo={room.roomInfo}
                                  taxesInfo={room.taxesInfo || null}
                                  isMandatory={room.isMandatory || false}
                                  isSelected={false}
                                  onSelect={() => navigateToBooking(room)}
                                  buttonLabel={isTJ && isMultiRoom ? 'Select Package' : 'Select This Room'}
                                  variant="grid"
                                  reviewHash={room.reviewHash}
                                  correlationId={room.correlationId}
                                  hid={room.hid}
                                  mealBasis={room.mealBasis}
                                  compliance={room.compliance}
                                  pricingBreakdown={room.pricing || room.pricingBreakdown}
                                  onHoldAllowed={room.onHoldAllowed}
                                  optionType={room.optionType}
                                  bookingNotes={room.bookingNotes}
                                  bed_config={room.bed_config}
                                  amenities={room.amenities}
                                />
                              ))}
                            </div>
                          )}
                        </>
                      )}

                      {!isLoadingRooms && !roomsError && roomProducts.length === 0 && (
                        <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center shadow-sm">
                          <div className="text-4xl mb-3">📭</div>
                          <p className="text-gray-800 font-semibold text-lg">No API data</p>
                          <p className="text-sm text-gray-600">No rooms are currently available for this property.</p>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>


              {/* Location & Attractions Section */}
              <div className="mb-20" id="location">

                <div className="flex flex-col lg:flex-row gap-4 justify-center items-center w-full my-6 px-4 lg:px-0">
                  {/* Left Column - Attractions */}
                  <div className="w-full lg:w-[500.56px] h-[450px] lg:h-[384.94px] rounded-[8.78px] flex-shrink-0 bg-white shadow-sm border border-gray-200 flex flex-col overflow-hidden relative z-10">
                    {/* Sub Tabs */}
                    <div className="flex flex-wrap gap-3 p-5 border-b border-gray-200 bg-white">
                      {dynamicTabs.map((tab) => (
                        <button
                          key={tab}
                          onClick={() => {
                            setActiveAttractionTab(tab);
                            setSelectedAttraction(null);
                          }}
                          className={`px-4 py-2 text-[13px] font-bold rounded-full border transition-colors ${activeAttractionTab === tab
                            ? 'bg-[#1565D8] text-white border-[#1565D8]'
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>

                    <div className="p-5 flex-1 overflow-y-auto custom-scrollbar">


                      <div className="space-y-4">
                        {getAttractionsForTab(activeAttractionTab).length > 0 ? (
                          getAttractionsForTab(activeAttractionTab).map((attr, idx) => (
                            <label key={idx} className="flex items-center justify-between group cursor-pointer hover:bg-gray-50 p-2 -mx-2 rounded-lg transition-colors">
                              <div className="flex items-center gap-4">
                                <input
                                  type="checkbox"
                                  checked={selectedAttraction === attr.name}
                                  onChange={() => {
                                    setSelectedAttraction(attr.name);
                                  }}
                                  className="w-5 h-5 rounded border-gray-300 text-[#1565D8] focus:ring-[#1565D8] cursor-pointer"
                                />
                                <span className={`text-[15px] font-medium group-hover:text-[#1565D8] ${selectedAttraction === attr.name ? 'text-[#1565D8]' : 'text-gray-700'}`}>{attr.name}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-[14px] font-medium text-gray-800">{attr.dist}</span>
                                <FaChevronRight className="text-[#1565D8] w-4 h-4" />
                              </div>
                            </label>
                          ))
                        ) : (
                          <div className="py-8 text-center">
                            <p className="text-[13px] font-medium text-gray-400">No nearby locations found for {activeAttractionTab.toLowerCase()}.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Map */}
                  <div className="w-full lg:w-[500.56px] h-[300px] lg:h-[384.94px] rounded-[8.78px] flex-shrink-0 relative bg-gray-100 shadow-sm border border-gray-200 overflow-hidden">
                    <InteractiveHotelMap hotelData={hotelData} selectedAttraction={selectedAttraction} />


                    {/* Map Overlay Controls */}
                    <div className="absolute top-4 right-4 z-20 bg-white rounded-md shadow border border-gray-200 flex items-center overflow-hidden">
                      <input
                        type="text"
                        placeholder="Search nearby places..."
                        value={customMapSearch}
                        onChange={(e) => setCustomMapSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && customMapSearch.trim() !== '') {
                            setSelectedAttraction(customMapSearch);
                          }
                        }}
                        className="px-3 py-2 text-sm text-gray-700 focus:outline-none w-48"
                      />
                      <button
                        onClick={() => {
                          if (customMapSearch.trim() !== '') {
                            setSelectedAttraction(customMapSearch);
                          }
                        }}
                        className="px-3 py-2 text-gray-500 hover:text-[#1565D8] bg-gray-50 border-l border-gray-200 transition-colors"
                      >
                        <FaSearch className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>

          <GalleryModal isOpen={isGalleryOpen} onClose={() => setIsGalleryOpen(false)} images={sortedImages} hotelName={hotelData.name} />
          <FacilitiesModal isOpen={isFacilitiesModalOpen} onClose={() => setIsFacilitiesModalOpen(false)} amenities={hotelData.amenities || []} hotelName={hotelData.name} />
          <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
          <Footer />
        </div>
        );
};

        const LoginModal = ({isOpen, onClose}: {isOpen: boolean; onClose: () => void }) => {
  const navigate = useNavigate();
        if (!isOpen) return null;
        return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <div className="relative bg-white rounded-3xl shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col md:flex-row animate-in fade-in zoom-in duration-300">
            <div className="hidden md:block md:w-1/2 relative bg-blue-900 h-full min-h-[500px]">
              <img src="https://images.pexels.com/photos/1008155/pexels-photo-1008155.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" alt="Travel" className="absolute inset-0 w-full h-full object-cover opacity-80" />
              <div className="absolute inset-0 bg-gradient-to-r from-blue-900/50 to-transparent"></div>
              <div className="absolute bottom-0 left-0 p-10 text-white">
                <h2 className="text-3xl font-bold mb-3">Almost There!</h2>
                <p className="text-sm opacity-90 leading-relaxed">Log in to your partner account to secure this booking and manage your travel business.</p>
              </div>
            </div>
            <div className="w-full md:w-1/2 p-2 relative bg-white flex flex-col">
              <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10 p-2 hover:bg-gray-100 rounded-full transition-all">
                <X size={24} />
              </button>
              <div className="flex-1 scale-90 -mt-8">
                <LoginForm
                  disableRedirect={true}
                  onLoginResult={(result) => {
                    if (result.type === 'DASHBOARD' || result.type === 'ACTIVE') {
                      onClose();
                      window.location.reload();
                    }
                  }}
                  onNavigateToSignup={() => {
                    onClose();
                    navigate('/signup');
                  }}
                />
              </div>
            </div>
          </div>
        </div>
        );
};

        export default HotelDetailPage;