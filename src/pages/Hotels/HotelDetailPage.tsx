import React, { useState, useEffect, useRef } from 'react';
import {
  FaStar,
  FaMapMarkerAlt,
  FaCamera,
  FaCalendarAlt,
  FaChevronRight,
  FaCheckCircle,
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
  // TripJack Support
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
}) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const totalAdults = roomInfo?.reduce((sum, room) => sum + (room.adt || room.adults || 0), 0) || adults || 0;
  const totalChildren = roomInfo?.reduce((sum, room) => sum + (room.chd || room.children || 0), 0) || children || 0;
  const totalRooms = roomInfo?.length || 1;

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
    return [];
  }, [image, images]);

  const maxImages = Math.min(allImages.length, 5);

  useEffect(() => {
    if (!isHovered || maxImages <= 1) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % maxImages);
    }, 2500);
    return () => clearInterval(interval);
  }, [isHovered, maxImages]);

  const nights = React.useMemo(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const inDate = searchParams?.checkIn || searchParams?.checkin || urlParams.get('checkin') || urlParams.get('checkIn');
    const outDate = searchParams?.checkOut || searchParams?.checkout || urlParams.get('checkout') || urlParams.get('checkOut');
    return calculateNights(inDate, outDate);
  }, [searchParams]);

  const perNightNetPrice = React.useMemo(() => {
    return Math.round(Number(netPrice) / nights);
  }, [netPrice, nights]);

  const perNightTotalPrice = React.useMemo(() => {
    return Math.round(Number(price) / nights);
  }, [price, nights]);

  const perNightOldPrice = React.useMemo(() => {
    return oldPrice ? Math.round(Number(oldPrice) / nights) : null;
  }, [oldPrice, nights]);


  const taxesDetails = (() => {
    let included = 0;
    let excluded = 0;
    const breakdown: any[] = [];

    if (taxesInfo?.taxes && Array.isArray(taxesInfo.taxes)) {
      taxesInfo.taxes.forEach((t: any) => {
        const amt = t.clientCurrency === 'INR'
          ? Number(t.clientAmount)
          : convertToINR(Number(t.amount), t.currency || hotelData?.currency || 'INR');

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
      excluded = convertToINR(taxesInfo, hotelData?.currency || 'INR');
      breakdown.push({ name: 'Taxes & Fees', amount: excluded, included: false });
    }

    return { included, excluded, breakdown };
  })();

  const taxesAmountInINR = taxesDetails.excluded;
  const includedTaxesAmount = taxesDetails.included;

  const buildRoomData = () => ({
    title,
    price,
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
    netPriceInINR: convertToINR(Number(netPrice || 0), hotelData?.currency || 'INR'),
    discountAmountInINR: convertToINR(Number(offers?.reduce((sum: number, o: any) => sum + Math.abs(parseFloat(o.value || o.amount || '0') || 0), 0) || 0), hotelData?.currency || 'INR'),
    taxesAmountInINR,
    roomIndex,
    // TripJack metadata
    reviewHash: reviewHash || '',
    correlationId: correlationId || '',
    hid: hid || '',
    pricing: pricingBreakdown || null,
    onHoldAllowed: onHoldAllowed,
    optionType,
    roomInfo,
    optionId: rateKey,
  });

  const handleSelect = () => {
    // Quick local check if token exists (per user request)
    const localToken = localStorage.getItem('token') || localStorage.getItem('authToken');
    const isReallyAuthenticated = isAuthenticated || !!localToken;

    console.log('[DEBUG] handleSelect called. Auth state:', {
      isAuthenticated,
      hasLocalToken: !!localToken,
      isReallyAuthenticated
    });

    if (!isReallyAuthenticated && onRequireLogin) {
      console.log('[DEBUG] Not authenticated, triggering onRequireLogin');
      // window.alert('Please log in to book this room');
      onRequireLogin();
      return;
    }

    console.log('[DEBUG] Authenticated, proceeding to build room data', { roomData: buildRoomData() });
    // window.alert('Proceeding to booking...');

    const roomData = buildRoomData();
    if (onSelect) {
      onSelect(roomData);
    } else {
      const searchParamsUrl = new URLSearchParams();
      // Required for hydration if state is missing
      searchParamsUrl.set('hotelId', hotelData?.id || '');
      searchParamsUrl.set('checkIn', searchParams?.checkIn || '');
      searchParamsUrl.set('checkOut', searchParams?.checkOut || '');
      searchParamsUrl.set('optionId', rateKey || roomData.rateKey || '');
      searchParamsUrl.set('rooms', encodeRoomsToUrl(searchParams?.rooms || []));
      if (searchParams?.destinationCode) searchParamsUrl.set('destCode', searchParams.destinationCode);

      // Inject TJ metadata into URL for session recovery/hydration
      if (hotelData?.id?.startsWith('TJ:')) {
        const reviewHash = roomData.reviewHash || '';
        const correlationId = roomData.correlationId || '';
        const hid = roomData.hid || '';
        if (reviewHash) searchParamsUrl.set('reviewHash', reviewHash);
        if (roomData.correlationId) searchParamsUrl.set('correlationId', roomData.correlationId);
        if (roomData.hid) searchParamsUrl.set('hid', roomData.hid);
        if (roomData.onHoldAllowed) searchParamsUrl.set('hold', '1');
      }

      console.log('[DEBUG] Navigating to review with URL:', `/hotels/review-booking?${searchParamsUrl.toString()}`);

      navigate(`/hotels/review-booking?${searchParamsUrl.toString()}`, {
        state: {
          hotelData,
          searchParams,
          selectedRoom: roomData,
          selectedRooms: [roomData],
        },
      });
    }
  };


  if (variant === 'featured') {
    return (
      <div className={`flex flex-col h-full bg-[#F8F9FB] rounded-xl border border-gray-200 overflow-hidden transition-all ${isSelected ? 'ring-2 ring-blue-500' : ''}`}>
        <div className="p-6 flex flex-col h-full">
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
            {roomInfo && roomInfo.length > 1 ? (
              <p className="text-xs text-gray-500 mt-1">
                <span className="font-semibold text-gray-700">Package Capacity:</span> {totalAdults} Adults, {totalChildren} Children (Across {totalRooms} Rooms)
              </p>
            ) : (
              <p className="text-xs text-gray-400">Fits {adults} Adult - {children} Child</p>
            )}
          </div>

          {/* Compliance Badges */}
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
                INR {perNightTotalPrice.toLocaleString()}
              </span>
              {perNightNetPrice && (
                <div className="flex items-baseline gap-1 mt-0.5 mb-1 px-1.5 py-0.5 rounded border border-gray-200 bg-gray-50 self-start">
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Net Price: </span>
                  <span className="text-[12px] font-black text-gray-700">INR {perNightNetPrice.toLocaleString()}</span>
                </div>
              )}
              {nights >= 1 && (
                <span className="text-blue-600 text-[12px] font-bold">
                  Total INR {Number(price).toLocaleString()} for {nights} night{nights > 1 ? 's' : ''}
                </span>
              )}
              {taxesAmountInINR > 0 || pricingBreakdown ? (
                <div className="flex flex-col mt-2 bg-gray-50 p-2 rounded border border-gray-100">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 border-b border-gray-200 pb-1">Price Breakdown</span>
                  {pricingBreakdown ? (
                    <div className="space-y-0.5 text-xs">
                      <div className="flex justify-between text-gray-600">
                        <span>Base Price:</span>
                        <span className="font-medium">INR {Math.round(pricingBreakdown.basePrice || 0).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>Taxes:</span>
                        <span className="font-medium">INR {Math.round(pricingBreakdown.taxes || 0).toLocaleString()}</span>
                      </div>
                      {pricingBreakdown.mf > 0 && (
                        <div className="flex justify-between text-blue-700">
                          <span>Management Fee:</span>
                          <span className="font-medium">INR {Math.round(pricingBreakdown.mf).toLocaleString()}</span>
                        </div>
                      )}
                      {pricingBreakdown.mft > 0 && (
                        <div className="flex justify-between text-blue-700">
                          <span>Management Fee Tax:</span>
                          <span className="font-medium">INR {Math.round(pricingBreakdown.mft).toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-gray-900 font-bold border-t border-gray-200 mt-1 pt-1">
                        <span>Total:</span>
                        <span>INR {Math.round(pricingBreakdown.totalPrice || 0).toLocaleString()}</span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <span className="text-xs text-blue-600 font-bold">
                        + INR {Math.round(taxesAmountInINR).toLocaleString()} Taxes & Fees
                      </span>
                      <p className="text-[10px] text-gray-400 italic mt-1 leading-tight">
                        * Taxes/fees are securely collected.
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <span className="text-[10px] text-green-600 font-bold uppercase tracking-widest mt-1">
                  Inclusive of all taxes
                </span>
              )}
            </div>

            {/* Offers Section */}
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
              {/* <button className="text-[#2C599D] text-sm font-medium hover:underline">
                1 More Options
              </button> */}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid variant (Available Rooms section)
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col h-full group transition-all duration-300 hover:shadow-xl hover:border-blue-100 ${isSelected ? 'ring-2 ring-blue-600 border-transparent shadow-blue-100' : ''}`}>
      {/* Image with Info Icon */}
      <div
        className="relative aspect-[16/9] md:aspect-[4/3] overflow-hidden bg-gray-50 group/room"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {allImages.length > 0 ? (
          allImages.slice(0, 5).map((imgUrl, idx) => (
            <img
              key={idx}
              src={formatHotelImageUrl(imgUrl)}
              alt={`${title} - view ${idx + 1}`}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ease-in-out ${idx === currentImageIndex ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
                }`}
            />
          ))
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-300">
            <FaCamera size={32} className="mb-2 opacity-20" />
            <span className="text-[10px] font-black uppercase tracking-widest opacity-30">No Room Photo</span>
          </div>
        )}

        {/* Navigation Arrows */}
        {allImages.length > 1 && (
          <div className="absolute inset-0 flex items-center justify-between px-2 opacity-0 group-hover/room:opacity-100 transition-opacity z-20">
            <button
              onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(prev => (prev - 1 + maxImages) % maxImages); }}
              className="w-8 h-8 flex items-center justify-center bg-black/30 hover:bg-black/50 text-white rounded-full backdrop-blur-sm transition-all"
            >
              <FaChevronRight className="rotate-180" size={12} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(prev => (prev + 1) % maxImages); }}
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

        <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md p-2 rounded-full text-white cursor-pointer hover:bg-white/40 transition-all shadow-sm z-20">
          <FaCamera size={16} />
        </div>
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-900 leading-tight group-hover:text-blue-700 transition-colors line-clamp-2 min-h-[3rem]">
            {(optionType === 'CRCM' || optionType === 'CRSM') ? 'Mixed Rooms / Mixed Meals' : title}
          </h3>
          {optionType && optionType !== 'SRSM' && roomInfo && roomInfo.length > 0 && (
            <div className="mt-2 space-y-1.5">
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
          {bookingNotes && (
            <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800 italic flex items-start gap-1.5">
              <FaInfoCircle className="mt-0.5 shrink-0" />
              <span className="whitespace-pre-line">{bookingNotes}</span>
            </div>
          )}
        </div>

        {/* Compliance Badges */}
        {compliance && (compliance.panRequired || compliance.passportRequired) && (
          <div className="mb-3 flex flex-wrap gap-2">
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
          <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold space-y-1">
            <div className="flex items-center gap-1.5 text-red-800 font-bold uppercase text-[10px] tracking-wider mb-1">
              ⚠️ Capacity Exceeded
            </div>
            {capacityErrors.map((err, i) => (
              <div key={i}>• {err}</div>
            ))}
          </div>
        )}

        <div className="space-y-2 mb-6 flex-grow ">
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
            <div className="flex items-center gap-2 text-[12px] text-gray-400 italic py-2 px-3 bg-gray-50/50 rounded-lg border border-dashed border-gray-200">
              <Sparkles size={12} className="shrink-0 text-blue-400" />
              <span>Standard room amenities included</span>
            </div>
          )}
        </div>

        {/* Offers below cancellation policy */}
        {(savePercent || (offers && offers.length > 0)) && (
          <div className="mt-2 pt-2 border-t border-gray-50 flex flex-col gap-1.5">
            {savePercent && (
              <div className="self-start bg-[#E81919] text-white text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-tighter">
                Save {savePercent}
              </div>
            )}
            {offers && offers.map((offer: any, idx: number) => {
              const cleanedName = (offer.name || 'Special Offer').replace(/\s?\(\d+\)/g, '');
              const offerValue = offer.amount || offer.value;
              return (
                <div key={idx} className="self-start text-green-600 text-[11px] font-bold flex items-center gap-1.5">
                  <FaCheckCircle className="text-[10px]" />
                  <span>{cleanedName}</span>
                  {offerValue && (
                    <span className="bg-green-100 text-green-800 px-1.5 py-0.5 rounded text-[10px] ml-1">
                      {offerValue.toString().includes('-') ? offerValue : `-${offerValue}`}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Pricing Section */}
        <div className="mt-auto pt-4 border-t border-gray-50">
          <div className="flex justify-between items-end mb-4">
            <div className="flex flex-col">
              {perNightOldPrice && perNightOldPrice > perNightTotalPrice && (
                <span className="text-xs text-gray-400 line-through font-medium">
                  INR {perNightOldPrice.toLocaleString()}
                </span>
              )}
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-gray-900 leading-none tracking-tight">
                  INR {perNightTotalPrice.toLocaleString()}
                </span>
                <span className="text-gray-400 text-[10px] font-bold">/ night</span>
              </div>
              {perNightNetPrice && (
                <div className="flex items-baseline gap-1 mt-0.5 mb-1 px-1.5 py-0.5 rounded border border-gray-200 bg-gray-50 self-start">
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Net Price: </span>
                  <span className="text-[12px] font-black text-gray-700">INR {perNightNetPrice.toLocaleString()}</span>
                </div>
              )}
              {nights >= 1 && (
                <span className="text-blue-600 text-[10px] font-bold mt-1">
                  Total INR {Number(price).toLocaleString()} ({nights} night{nights > 1 ? 's' : ''})
                </span>
              )}
            </div>
            <div className="text-right">
              {includedTaxesAmount > 0 && (
                <p className="text-[9px] text-green-600 font-bold leading-none mb-1 text-right">
                  Incl. INR {Math.round(includedTaxesAmount).toLocaleString()} Taxes
                </p>
              )}
              {taxesAmountInINR > 0 || pricingBreakdown ? (
                <div className="flex flex-col items-end mt-1 text-right">
                  {pricingBreakdown ? (
                    <div className="relative group/tooltip inline-block">
                      <span className="block text-[10px] text-blue-600 font-black cursor-pointer border-b border-dashed border-blue-600">
                        + INR {Math.round(taxesAmountInINR).toLocaleString()} TAXES & FEES
                      </span>
                      <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-gray-900 text-white text-[10px] rounded shadow-xl opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-30">
                        <div className="font-bold border-b border-gray-700 pb-1 mb-1">Price Breakdown</div>
                        <div className="flex justify-between"><span>Base:</span><span>{Math.round(pricingBreakdown.basePrice || 0).toLocaleString()}</span></div>
                        <div className="flex justify-between"><span>Taxes:</span><span>{Math.round(pricingBreakdown.taxes || 0).toLocaleString()}</span></div>
                        {pricingBreakdown.mf > 0 && <div className="flex justify-between text-blue-300"><span>Mgmt Fee:</span><span>{Math.round(pricingBreakdown.mf).toLocaleString()}</span></div>}
                        {pricingBreakdown.mft > 0 && <div className="flex justify-between text-blue-300"><span>Mgmt Fee Tax:</span><span>{Math.round(pricingBreakdown.mft).toLocaleString()}</span></div>}
                        <div className="flex justify-between font-bold border-t border-gray-700 mt-1 pt-1 text-green-400"><span>Total:</span><span>{Math.round(pricingBreakdown.totalPrice || 0).toLocaleString()}</span></div>
                      </div>
                    </div>
                  ) : (
                    <span className="block text-[10px] text-blue-600 font-black">
                      + INR {Math.round(taxesAmountInINR).toLocaleString()} TAXES
                    </span>
                  )}
                </div>
              ) : (
                <span className="block text-[9px] text-green-600 font-bold uppercase tracking-tighter mt-1 text-right">
                  Incl. Taxes
                </span>
              )}
            </div>
          </div>

          <button
            onClick={handleSelect}
            disabled={isCapacityExceeded}
            className={`w-full py-3.5 rounded-xl font-black text-[12px] uppercase tracking-widest transition-all shadow-md active:scale-95 ${isCapacityExceeded
              ? 'bg-gray-400 text-white cursor-not-allowed shadow-none'
              : isSelected
                ? 'bg-green-600 text-white shadow-green-100'
                : 'bg-[#2C599D] hover:bg-blue-800 text-white shadow-blue-50'
              }`}
          >
            {isCapacityExceeded ? (
              'Capacity Exceeded'
            ) : isSelected ? (
              <span className="flex items-center justify-center gap-2 text-white">
                <FaCheckCircle size={14} /> Selected
              </span>
            ) : (buttonLabel || 'Select This Room')}
          </button>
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
      {/* Header */}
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

      {/* Image Grid */}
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

      {/* Lightbox / Large View */}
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
        {/* Header */}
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

        {/* Content */}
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

        {/* Footer */}
        {/* <div className="px-8 py-5 border-t border-gray-100 bg-gray-50/50 flex justify-end">
          <button
            onClick={onClose}
            className="bg-[#1e1e6e] text-white px-8 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-900 transition-all shadow-lg hover:shadow-xl active:scale-95"
          >
            Close Window
          </button>
        </div> */}
      </div>
    </div>
  );
};

// Helper for mapping amenity names to icons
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

// Helper for categorizing amenities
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

  // Remove empty categories
  return Object.fromEntries(Object.entries(categories).filter(([_, list]) => list.length > 0));
};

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


// Helper for rendering rich descriptions (JSON or string)
const DescriptionRenderer = ({ description }: { description: any }) => {
  if (!description) return <p className="text-gray-500 italic">data is not there</p>;

  const cleanText = (str: string) => {
    if (!str) return '';
    return str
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
      .replace(/<[^>]+>/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  };

  let content = description;
  if (typeof description === 'string' && (description.trim().startsWith('{') || description.trim().startsWith('['))) {
    try {
      content = JSON.parse(description);
    } catch (e) {
      // Not valid JSON, keep as string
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


const HotelDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const [urlSearchParams] = useSearchParams();

  const [hotelData, setHotelData] = useState<any>(null);
  const [searchParams, setSearchParams] = useState<any>(null);
  const [roomProducts, setRoomProducts] = useState<any[]>([]);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const [roomsError, setRoomsError] = useState<string | null>(null);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isFacilitiesModalOpen, setIsFacilitiesModalOpen] = useState(false);
  // Multi-room selection: one selected room per search-room slot
  const [selectedRooms, setSelectedRooms] = useState<Record<number, any>>({});
  // Raw TripJack options (each option = one bookable combination with roomInfo[] array)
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

  // const { isAuthenticated } = useAuth();
  const { isAuthenticated } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);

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

  // Removed matchedTjCombo logic per package-based selection requirement

  // Console Logging for Selection Debugging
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
      const perNightPrice = Math.round(roomTotal / roomNights);
      combinedTotal += roomTotal;

      console.log(
        `%c  Room Slot ${Number(slotIdx) + 1}:%c\n` +
        `     - Name:         ${room.title || room.roomTypeName || 'Room'}\n` +
        `     - Board/Meal:   ${room.boardName || room.mealBasis || 'Room Only'}\n` +
        `     - Price/Night:  INR ${perNightPrice.toLocaleString('en-IN')}\n` +
        `     - Total Stay:   INR ${roomTotal.toLocaleString('en-IN')} (${roomNights} night${roomNights > 1 ? 's' : ''})`,
        "color: #bebed6ff; font-weight: bold;",
        "color: #f0e7e7ff;"
      );
    });

    if (selectedCount === totalSlots) {
      console.log(`%c  >> Combined Total Stay Cost (All Rooms): INR ${combinedTotal.toLocaleString('en-IN')} <<`, "color: #10B981; font-weight: bold; font-size: 12px;");
    }
  }, [selectedRooms, searchParams, totalSlots]);

  const handleRoomSelect = (roomData: any, slotIndex: number) => {
    setSelectedRooms(prev => ({ ...prev, [slotIndex]: { ...roomData, roomIndex: slotIndex } }));
  };

  const navigateToBooking = (overrideFirstRoom?: any) => {
    // Determine the array of rooms to pass to the review page.
    // For TripJack multi-room, the overrideFirstRoom is the entire pre-bundled package option.
    // We split it into totalSlots number of room objects so HotelReviewBooking can map travelers correctly.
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
    
    // Pass TripJack specific compliance and correlation fields for the whole package
    const reviewHash = overrideFirstRoom?.reviewHash || firstRoom?.reviewHash;
    const correlationId = overrideFirstRoom?.correlationId || firstRoom?.correlationId;
    const hid = overrideFirstRoom?.hid || firstRoom?.hid;
    if (reviewHash) searchParamsUrl.set('reviewHash', reviewHash);
    if (correlationId) searchParamsUrl.set('correlationId', correlationId);
    if (hid) searchParamsUrl.set('hid', hid);

    // Polymorphic Provider Context Mapper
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

    navigate(`/hotels/review-booking?${searchParamsUrl.toString()}`, {
      state: {
        hotelData,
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
    // Reset fetch guard on every hotel ID change (not every location change)
    hasFetchedRef.current = false;
    setSelectedRooms({});
    setAllTjOptions([]);
    setRoomProducts([]);

    if (location.state?.hotel) {
      setHotelData(location.state.hotel);
    } else if (id) {
      // Direct URL access fallback: initialize skeleton hotelData from ID
      const isTJ = id.startsWith('TJ:') || /^\d+$/.test(id);
      const isRG = id.startsWith('RG:');
      const normalizedId = isTJ && !id.startsWith('TJ:') ? `TJ:${id}` : id;
      const propertyCode = isTJ ? normalizedId.replace('TJ:', '') : isRG ? id.replace('RG:', '') : id;

      setHotelData((prev: any) => {
        // Only set if different to avoid redundant re-renders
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
        // Deep consistency check to avoid redundant state updates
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
  }, [id, location.search]); // More specific dependencies

  // Track recently viewed hotel
  useEffect(() => {
    console.log('RecentHotels Debug: Checking dependencies', { hotelData: !!hotelData, searchParams: !!searchParams, id });
    if (hotelData && searchParams && id) {
      try {
        const recentHotels = JSON.parse(localStorage.getItem('recentHotels') || '[]');
        console.log('RecentHotels Debug: Current list', recentHotels);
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
        console.log('RecentHotels Debug: Updating list', updated);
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
          // When children exist but ages are missing, generate default ages of 5
          const childCount = room.Children || 0;
          let childAges = room.childrenAges || [];

          // If children count > 0 but childrenAges is empty, generate defaults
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

      // RESTORE DESCRIPTION AND IMAGES FROM DETAILED RESPONSE
      if (response.body) {
        const detailedInfo = response.body;
        console.log('[DEBUG] Detailed Info received in frontend:', detailedInfo);

        // Extract amenities strictly from hotelFacility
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
            images:
              Array.isArray(detailedInfo.images) && detailedInfo.images.length > 0
                ? detailedInfo.images
                : (prev.images || []),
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
          };
          return updatedData;
        });
      }

      // Save raw TripJack options for combo matching
      if (response.body?.options && Array.isArray(response.body.options) && response.body.options.length > 0) {
        setAllTjOptions(response.body.options);
        console.log('[TJ Combos] Saved', response.body.options.length, 'raw options for combo matching');
      }

      // RateGain Product API returns { body: { products: [ { rate: [ ... ] } ] } }
      let rawRooms =
        response.body?.products || response.products || response.body || response.rooms || [];

      // Ensure we handle single object vs array
      if (rawRooms && !Array.isArray(rawRooms) && typeof rawRooms === 'object') {
        rawRooms = [rawRooms];
      }

      if (!Array.isArray(rawRooms)) {
        rawRooms = [];
      }

      // Flatten products so each rate is a separate card
      const flattenedRooms: any[] = [];
      rawRooms.forEach((room: any) => {
        const rates = Array.isArray(room.rate)
          ? room.rate
          : room.rates
            ? Array.isArray(room.rates)
              ? room.rates
              : [room.rates]
            : [];

        // Extract room amenities if they exist (RateGain usually has roomFacility)
        const roomAmenities = room.roomFacility ? flattenFacilities(room.roomFacility) : [];

        if (rates.length > 0) {
          rates.forEach((rate: any) => {
            flattenedRooms.push({
              ...room,
              // Use rate-specific fields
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
              // Support multiple tax field names from different provider mappings
              taxes: Number(rate.taxes || rate.taxAmount || rate.tax || rate.totalTax || rate.fees || (rate.totalPrice && rate.net && rate.totalPrice > rate.net ? (rate.totalPrice - rate.net) : 0) || 0),
              // Calculate total inclusive price in INR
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

                return Math.round(baseInINR + taxTotalInINR);
              })(),
              boardName: rate.boardName || room.boardName || '',
              adults: rate.adults || (searchParams?.rooms?.[0]?.Adults ?? 0),
              children: rate.children || (searchParams?.rooms?.[0]?.Children ?? 0),
              roomTypeName: room.name || room.roomTypeName || '',
              roomTypeCode: room.roomCode || room.roomTypeCode || '',
              allotment: rate.allotment,
              // Rate-specific dynamic data
              rateComments: rate.rateComments || rate.RateComments || room.rateComments || room.RateComments || '',
              cancellationPolicies: rate.cancellationPolicies || room.cancellationPolicies || [],
              offers: rate.offers || room.offers || [],
              taxesInfo: rate.taxesInfo || rate.taxes || room.taxes || null,
              isMandatory: rate.isMandatory || room.isMandatory || false,
              // TripJack specific metadata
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
              // Attach amenities strictly from roomFacility
              amenities: roomAmenities,
              // Extraction of features for display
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
          // Fallback for rooms without explicit rates array
          flattenedRooms.push({
            ...room,
            rateKey: room.rateKey || room.optionId || room.RoomSelectionKey || '',
            optionId: room.optionId || room.RoomSelectionKey || room.rateKey || '',
            price: room.price || room.rate || 0,
            roomTypeName: room.name || room.roomTypeName || '',
            allotment: room.allotment,
            // TripJack fallback metadata
            reviewHash: room.reviewHash || room.ReviewHash || room.review_hash || response.body?.reviewHash || '',
            correlationId: room.correlationId || room.CorrelationId || room._correlationId || response.body?.correlationId || '',
            hid: room.hid || room.tjHotelId || response.body?.hid || '',
            allocationDetails: room.allocationDetails || '',
            bookingNotes: room.bookingNotes || null,
            isRefundable: room.isRefundable ?? false,
            onHoldAllowed: room.onHoldAllowed ?? response.body?.onHoldAllowed ?? false,
            holdConfirm: room.holdConfirm ?? response.body?.holdConfirm ?? false,
            // Attach amenities strictly from roomFacility
            amenities: roomAmenities,
            features: extractFeatures({
              hotelBoard: room.boardName,
              amenities: roomAmenities,
              ...room
            })
          });
        }
      });

      // Aggressive deduplication by visual content (Name + Price + Board)
      const seen = new Set<string>();
      const uniqueRooms = flattenedRooms.filter((r: any) => {
        const key = `${r.roomTypeName}-${r.price}-${r.boardName}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      console.log('Final flattened room products (deduped):', uniqueRooms);

      // Initial set to allow rooms to show up fast
      setRoomProducts(uniqueRooms);

      // Async sort images in background without blocking the UI
      Promise.all(uniqueRooms.map(async (room) => {
        if (room.images && room.images.length > 1) {
          const formatted = room.images.map(formatHotelImageUrl);
          const sortedFormatted = await sortHotelImagesByDimensions(formatted, 1.33);
          const sortedOriginal = sortedFormatted.map(sf => {
            const idx = formatted.indexOf(sf);
            return room.images[idx] || sf;
          });
          return { ...room, images: sortedOriginal };
        }
        return room;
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
    const totalChildren = searchParams.rooms.reduce(
      (sum: number, room: any) => sum + room.Children,
      0,
    );
    const totalGuests = totalAdults + totalChildren;

    return `${totalRooms} Room${totalRooms > 1 ? 's' : ''}, ${totalGuests} Guest${totalGuests > 1 ? 's' : ''}`;
  };

  useEffect(() => {
    if (hotelData?.images && hotelData.images.length > 0) {
      const formatted = hotelData.images.map(formatHotelImageUrl);
      // Initial set to avoid empty gallery while loading
      setSortedImages(formatted);

      // Async sort by dimensions
      sortHotelImagesByDimensions(formatted).then(newSorted => {
        setSortedImages(newSorted);
      });
    } else {
      setSortedImages([]);
    }
  }, [hotelData?.images]);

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
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Search Sub-Header */}
      <div className="bg-[#1e1e6e] text-white p-3 py-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-6 items-end">
          <div className="flex-grow grid grid-cols-1 md:grid-cols-4 gap-6 w-full">
            <div className="relative group">
              <label className="text-[10px] text-gray-400 block mb-1 font-medium transition-colors group-hover:text-white">
                City or Location
              </label>
              <input
                type="text"
                value={hotelData.location || searchParams?.location || 'Selected Location'}
                className="w-full bg-transparent border-b border-gray-600 pb-2 text-sm font-semibold focus:outline-none focus:border-white transition-colors cursor-default"
                readOnly
              />
            </div>
            <div className="relative group">
              <label className="text-[10px] text-gray-400 block mb-1 font-medium transition-colors group-hover:text-white">
                Check In
              </label>
              <div className="flex justify-between items-center border-b border-gray-600 pb-2 transition-colors group-hover:border-white">
                <span className="text-sm font-semibold">
                  {searchParams?.checkIn ? formatDate(searchParams.checkIn) : 'Select Date'}
                </span>
                <FaCalendarAlt className="text-gray-400 group-hover:text-white" />
              </div>
            </div>
            <div className="relative group">
              <label className="text-[10px] text-gray-400 block mb-1 font-medium transition-colors group-hover:text-white">
                Check Out
              </label>
              <div className="flex justify-between items-center border-b border-gray-600 pb-2 transition-colors group-hover:border-white">
                <span className="text-sm font-semibold">
                  {searchParams?.checkOut ? formatDate(searchParams.checkOut) : 'Select Date'}
                </span>
                <FaCalendarAlt className="text-gray-400 group-hover:text-white" />
              </div>
            </div>
            <div className="relative group">
              <label className="text-[10px] text-gray-400 block mb-1 font-medium transition-colors group-hover:text-white">
                Rooms & Guests
              </label>
              <div className="flex justify-between items-center border-b border-gray-600 pb-2 transition-colors group-hover:border-white">
                <span className="text-sm font-semibold">{getRoomsGuestsSummary()}</span>
              </div>
            </div>
          </div>
          <button className="bg-white text-[#1e1e6e] px-10 py-2 rounded font-bold uppercase text-[12px] hover:bg-gray-100 transition-all shadow-md active:scale-95 w-full md:w-auto">
            Search
          </button>
        </div>
      </div>

      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          {/* Breadcrumb */}
          <div className="flex items-center text-[11px] text-[#4b4be0] mb-5 font-bold uppercase tracking-wider">
            <span
              className="cursor-pointer hover:underline flex items-center gap-1"
              onClick={() => navigate('/dashboard')}
            >
              Home
            </span>
            <FaChevronRight className="mx-2 text-gray-300" size={8} />
            <span
              className="cursor-pointer hover:underline"
              onClick={() => navigate('/hotels/search')}
            >
              Hotels In {searchParams?.location || 'Selected Location'}
            </span>
            <FaChevronRight className="mx-2 text-gray-300" size={8} />
            <span className="text-gray-500">{hotelData.name}</span>
          </div>

          {/* Hotel Header with Badges */}
          <div className="mb-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">
                    {hotelData.name}
                  </h1>
                  <div className="flex text-[#FFC107] text-sm">
                    {[...Array(Math.min(hotelData.rating || 5, 5))].map((_, i) => (
                      <FaStar key={i} />
                    ))}
                  </div>
                </div>

                {/* Badges */}
                {hotelData.offers && hotelData.offers.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {hotelData.offers.map((offer: any, idx: number) => (
                      <div key={idx} className="bg-green-100/50 border border-green-200 rounded-lg px-3 py-1.5 flex items-center gap-2">
                        <FaCheckCircle className="text-green-600 text-[10px]" />
                        <span className="text-[10px] font-bold text-green-700 uppercase tracking-tight">
                          {offer.name || 'Special Offer'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 mb-2">
                  {hotelData.badges &&
                    hotelData.badges.map((badge: string, i: number) => (
                      <span
                        key={i}
                        className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-md font-semibold"
                      >
                        {badge}
                      </span>
                    ))}
                  {hotelData.discount && (
                    <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-md font-bold">
                      {hotelData.discount}% OFF
                    </span>
                  )}
                </div>

                <div className="flex items-center text-sm text-gray-600 font-medium gap-4">
                  <div className="flex items-center">
                    <FaMapMarkerAlt className="text-[#E81919] mr-2" />
                    <span>
                      {hotelData.address ||
                        hotelData.location ||
                        hotelData.city ||
                        ''}
                    </span>
                  </div>
                  {hotelData.distance && (
                    <span className="text-blue-600">• {hotelData.distance}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Main Layout (Gallery + Featured Room) */}
          <div className="grid grid-cols-1 lg:grid-cols-[786px_1fr] gap-4 mb-4">
            {/* Gallery Section */}
            <div>
              <div
                className="grid grid-cols-[500px_1fr] gap-[10px] h-[385px]"
              >
                {/* Main Image */}
                <div
                  className="rounded-xl overflow-hidden shadow-sm h-full w-full"
                >
                  {sortedImages[0] ? (
                    <div className="relative h-full w-full">
                      <img src={sortedImages[0]} alt="Main" loading="lazy" className="w-full h-full object-cover block" />
                      {hotelData.offers && hotelData.offers.length > 0 && (
                        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
                          {hotelData.offers.map((offer: any, idx: number) => {
                            const cleanedName = (offer.name || 'Special Offer').replace(/\s?\(\d+\)/g, '');
                            return (
                              <div key={idx} className="bg-green-600/90 backdrop-blur-sm shadow-sm text-white px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 border border-white/20">
                                <FaCheckCircle className="text-[8px]" />
                                {cleanedName}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 text-xs italic">No hotel photo available</div>
                  )}
                </div>

                {/* Right Column Images */}
                <div className="grid grid-rows-2 gap-[10px] h-full">
                  <div className="rounded-xl overflow-hidden shadow-sm h-full w-full">
                    <img
                      src={sortedImages[1] || sortedImages[0]}
                      alt="Secondary"
                      loading="lazy"
                      className="w-full h-full object-cover block"
                    />
                  </div>
                  <div className="rounded-xl overflow-hidden shadow-sm relative h-full w-full">
                    <img
                      src={sortedImages[2] || sortedImages[0]}
                      alt="Tertiary"
                      loading="lazy"
                      className="w-full h-full object-cover block"
                    />
                    {sortedImages.length > 3 && (
                      <div className="absolute bottom-4 right-4 bg-white/90 px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs font-bold text-gray-700 backdrop-blur-sm cursor-pointer shadow-lg hover:bg-white transition-all transform hover:scale-105" onClick={() => setIsGalleryOpen(true)}>
                        <FaCamera size={14} className="text-blue-600" />
                        <span>{sortedImages.length} Photos</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Featured Room Card */}
            <div className="h-[385px]">
              {(() => {
                const availableRooms = selectedRoomType === 'All' ? roomProducts : roomProducts.filter(r => (r.roomTypeName || r.roomType) === selectedRoomType);
                if (availableRooms.length > 0) {
                  const nights = calculateNights(searchParams?.checkIn, searchParams?.checkOut) || 1;
                  const rawFeatured = availableRooms[0];
                  const apiTotal = rawFeatured.totalPriceInclusive || rawFeatured.price || 0;

                  // Use backend pricing directly
                  const perNightRetail = apiTotal / nights;
                  const roundedPerNightRetail = Math.round(perNightRetail);
                  const retailTotal = roundedPerNightRetail * nights;

                  const featuredRoom = {
                    ...rawFeatured,
                    apiPrice: rawFeatured.price || 0,
                    apiTotalPriceInclusive: apiTotal,
                    totalPriceInclusive: retailTotal,
                    price: retailTotal,
                  };
                  return (
                    <RoomCard
                      onRequireLogin={() => setShowLoginModal(true)}
                      title={featuredRoom.roomTypeName || 'Twin Room'}
                      price={featuredRoom.totalPriceInclusive || featuredRoom.price || 0}
                      netPrice={featuredRoom.apiTotalPriceInclusive || featuredRoom.apiPrice || 0}
                      image={formatHotelImageUrl(featuredRoom.images?.[0]) || ''}
                      images={featuredRoom.images || []}
                      features={extractFeatures({
                        hotelBoard: featuredRoom.boardName,
                        cancellationPolicies: featuredRoom.cancellationPolicies,
                        allotment: featuredRoom.allotment,
                        amenities: featuredRoom.amenities,
                        ...featuredRoom
                      })}
                      rateKey={featuredRoom.rateKey}
                      boardName={featuredRoom.boardName}
                      adults={featuredRoom.adults}
                      children={featuredRoom.children}
                      roomTypeCode={featuredRoom.roomTypeCode}
                      hotelData={hotelData}
                      searchParams={searchParams}
                      rateComments={featuredRoom.rateComments}
                      taxesInfo={featuredRoom.taxesInfo}
                      cancellationPolicies={featuredRoom.cancellationPolicies}
                      offers={featuredRoom.offers || []}
                      roomInfo={featuredRoom.roomInfo}
                      variant="featured"
                      reviewHash={featuredRoom.reviewHash}
                      correlationId={featuredRoom.correlationId}
                      hid={featuredRoom.hid}
                      mealBasis={featuredRoom.mealBasis}
                      compliance={featuredRoom.compliance}
                      pricingBreakdown={featuredRoom.pricing || featuredRoom.pricingBreakdown}
                      onHoldAllowed={featuredRoom.onHoldAllowed}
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

          {/* Filter Bar Redesigned */}


          {/* Popular Facilities Section */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-1 h-8 bg-[#FFC107]"></div>
              <h2 className="text-xl font-bold text-[#FFC107] uppercase tracking-wider">Popular Facilities</h2>
              <button
                onClick={() => setIsFacilitiesModalOpen(true)}
                className="ml-auto text-xs font-bold text-gray-500 hover:text-gray-900 border-b border-gray-400 pb-0.5"
              >
                + view more
              </button>
            </div>

            {displayAmenities.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-6">
                {displayAmenities.slice(0, 8).map((amenity: string, i: number) => (
                  <div key={i} className="flex items-center gap-4 group">
                    <div className="w-10 h-10 flex items-center justify-center bg-[#F3F4F6] rounded-md text-gray-700 shadow-sm transition-transform group-hover:scale-105">
                      {getAmenityIcon(amenity)}
                    </div>
                    <span className="text-gray-900 text-sm font-medium">{amenity}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-gray-500 italic">No facilities data available</div>
            )}
          </div>

          {/* Location Section Redesigned */}


          {/* Hotel Description Section */}
          <div className="bg-white rounded-xl p-0 mb-14">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-1 h-8 bg-[#FFC107]"></div>
              <h2 className="text-xl font-bold text-[#FFC107] uppercase tracking-wider">Description</h2>
            </div>
            <div className="text-gray-700 leading-relaxed text-sm bg-gray-50/50 rounded-2xl p-8 border border-gray-100 shadow-inner">
              <DescriptionRenderer description={hotelData.description} />
            </div>
          </div>
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Available Rooms</h2>
              </div>
              <div className="flex items-center gap-4 text-xs font-bold text-gray-400 uppercase tracking-widest hidden md:flex">
                <span>{[...new Set(roomProducts.map(r => r.roomTypeName || r.roomType).filter(Boolean))].length} Categories Found</span>
                <div className="w-px h-4 bg-gray-200"></div>
                <span>{roomProducts.length} Total Offers</span>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row items-center justify-between gap-6 bg-[#ebf4fa] p-4 rounded-xl border border-blue-50/50 shadow-sm">
              {/* Left Side: Scrollable Segments/Amenities (White Pills) */}
              <div className="flex-1 w-full flex overflow-x-auto gap-3 items-center no-scrollbar">
                {displayAmenities.slice(0, 15).map((amenity: string, idx: number) => (
                  <div
                    key={idx}
                    className="whitespace-nowrap px-5 py-2.5 bg-white rounded-xl text-[13px] font-semibold text-[#1e1e6e] shadow-[0_2px_8px_-4px_rgba(0,0,0,0.1)] border border-transparent hover:border-blue-100 flex-shrink-0 transition-all cursor-default"
                  >
                    {amenity}
                  </div>
                ))}
              </div>

              {/* Right Side: Dropdown Filter */}
              <div className="w-full lg:w-auto flex items-center bg-white px-5 py-3 rounded-xl shadow-[0_2px_8px_-4px_rgba(0,0,0,0.1)] border border-white flex-shrink-0 min-w-[280px]">
                <span className="text-[13px] text-gray-500 font-medium mr-3">Room Type :</span>
                <div className="relative flex-1" ref={dropdownRef}>
                  <div
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="w-full flex items-center justify-between text-[14px] font-bold text-[#1e1e6e] bg-transparent cursor-pointer select-none py-0.5"
                  >
                    <span className="truncate pr-4">{selectedRoomType === 'All' ? 'All Rooms' : selectedRoomType}</span>
                    <svg className={`fill-current h-4 w-4 text-gray-600 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                  </div>

                  {isDropdownOpen && (
                    <div className="absolute top-full right-[-20px] mt-4 w-[280px] bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 origin-top animate-in fade-in slide-in-from-top-2 duration-200">
                      <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                        <div
                          className={`px-5 py-3 cursor-pointer text-[13.5px] transition-colors flex items-center justify-between ${selectedRoomType === 'All' ? 'bg-[#1565D8] text-white font-bold' : 'text-[#1e1e6e] hover:bg-gray-50 font-medium'}`}
                          onClick={() => { setSelectedRoomType('All'); setIsDropdownOpen(false); }}
                        >
                          All Rooms
                          {selectedRoomType === 'All' && <FaCheckCircle size={14} className="text-white" />}
                        </div>
                        {[...new Set(roomProducts.map(r => r.roomTypeName || r.roomType).filter(Boolean))].map(type => (
                          <div
                            key={type as string}
                            className={`px-5 py-3 cursor-pointer text-[13.5px] border-t border-gray-50 flex items-center justify-between transition-colors ${selectedRoomType === type ? 'bg-[#1565D8] text-white font-bold' : 'text-[#1e1e6e] hover:bg-gray-50 font-medium'}`}
                            onClick={() => { setSelectedRoomType(type as string); setIsDropdownOpen(false); }}
                          >
                            <span className="truncate pr-2">{type as string}</span>
                            {selectedRoomType === type && <FaCheckCircle size={14} className="text-white shrink-0" />}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          {/* Important Instructions / Stay Information Section */}
          {(hotelData.rateComments || hotelData.checkInTime || hotelData.checkOutTime) && (
            <div className="bg-white rounded-xl p-0 mb-14">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-1 h-8 bg-[#FFC107]"></div>
                <h2 className="text-xl font-bold text-[#FFC107] uppercase tracking-wider">Tariff Notes</h2>
              </div>
              <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100/50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6 pb-6 border-b border-blue-100/50">
                  {hotelData.checkInTime && (
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-blue-600">
                        <FaCalendarAlt size={18} />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Check-in Time</p>
                        <p className="text-gray-900 font-bold">{hotelData.checkInTime}</p>
                      </div>
                    </div>
                  )}
                  {hotelData.checkOutTime && (
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-blue-600">
                        <FaCalendarAlt size={18} />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Check-out Time</p>
                        <p className="text-gray-900 font-bold">{hotelData.checkOutTime}</p>
                      </div>
                    </div>
                  )}
                </div>
                {hotelData.rateComments && (
                  <div className="space-y-3">
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Tariff Notes & Stay Instructions</p>
                    <div className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">
                      {hotelData.rateComments}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Available Rooms Section - Streamlined Header */}
          <div className="mb-20" id="rooms">
            {(() => {
              const markedUpRoomProducts = roomProducts.map((room: any) => {
                const nights = calculateNights(searchParams?.checkIn, searchParams?.checkOut) || 1;
                let apiTotal = room.price || room.totalPriceInclusive || 0;

                // For TripJack multi-room, we no longer divide the price by slots. 
                // The price represents the atomic package total cost.
                // We leave apiTotal as the root aggregate total.

                // Calculate per-night retail directly from API total
                const perNightRetail = apiTotal / nights;
                // Round per-night retail to ensure clean multiplication
                const roundedPerNightRetail = Math.round(perNightRetail);
                // Calculate total from rounded per-night to match UI expectation
                const retailTotal = roundedPerNightRetail * nights;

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
                      <p className="text-sm text-gray-600 mb-4">
                        We couldn't retrieve room products at this time.
                      </p>
                      <button
                        onClick={fetchRoomProducts}
                        className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-semibold shadow-md hover:shadow-lg transition-all"
                      >
                        Try Again
                      </button>
                    </div>
                  )}

                  {!roomsError && (
                    <HotelValidationPanel
                      products={roomProducts}
                      isMultiRoom={isMultiRoom}
                      isLoading={isLoadingRooms}
                    />
                  )}

                  {!isLoadingRooms && !roomsError && roomProducts.length > 0 && (
                    <>
                      {isMultiRoom && !isTJ ? (
                        /* RateGain Multi-room mode: group cards by slot */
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
                                {/* Slot header */}
                                <div className={`flex items-center justify-between mb-4 p-4 rounded-xl border-2 ${selected ? 'border-green-400 bg-green-50' : 'border-blue-200 bg-blue-50'}`}>
                                  <div>
                                    <h3 className="font-bold text-gray-900 text-base">
                                      Room {slotIdx + 1}
                                    </h3>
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
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                                          image={room.images?.[0] || room.image || ''}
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
                                        />
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}

                          {/* Sticky CTA when all slots selected */}
                          {allSlotsSelected && (() => {
                            // For TripJack: find matched combo and show its real price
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
                                          Total: ₹{comboPrice.toLocaleString('en-IN')}
                                        </p>
                                        {isTJ && isMultiRoom && (
                                          <p className="text-green-200 text-[10px]">Live price from TripJack API ✓</p>
                                        )}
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
                                      navigateToBooking();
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
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {(selectedRoomType === 'All' ? markedUpRoomProducts : markedUpRoomProducts.filter(r => (r.roomTypeName || r.roomType) === selectedRoomType)).map((room: any, index: number) => (
                            <RoomCard
                              onRequireLogin={() => setShowLoginModal(true)}
                              key={index}
                              title={room.roomTypeName || 'Room'}
                              price={room.totalPriceInclusive || room.price || 0}
                              netPrice={room.apiTotalPriceInclusive || room.apiPrice || 0}
                              image={formatHotelImageUrl(room.images?.[0] || room.image) || ''}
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
                              isSelected={false} // Always false in single-room grid to allow re-selection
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
                              roomInfo={room.roomInfo}
                              bookingNotes={room.bookingNotes}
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
                      <p className="text-sm text-gray-600">
                        No rooms are currently available for this property.
                      </p>
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          {/* Location Map Section */}
          <div className="mb-20" id="location">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Location & Map</h2>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-4">
              <div className="w-full h-[400px] rounded-xl overflow-hidden relative bg-gray-100">
                <iframe
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  src={`https://maps.google.com/maps?q=${hotelData.latitude && hotelData.longitude
                    ? `${hotelData.latitude},${hotelData.longitude}`
                    : encodeURIComponent(hotelData.name + ' ' + (hotelData.address || hotelData.city || ''))
                    }&hl=en&z=15&output=embed`}
                ></iframe>
              </div>
            </div>


          </div>

        </div>
      </main>

      {/* Modal for all images */}
      <GalleryModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        images={sortedImages}
        hotelName={hotelData.name}
      />

      {/* Modal for all amenities */}
      <FacilitiesModal
        isOpen={isFacilitiesModalOpen}
        onClose={() => setIsFacilitiesModalOpen(false)}
        amenities={hotelData.amenities || []}
        hotelName={hotelData.name}
      />

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />

      <Footer />
    </div>
  );
};

// ─── Login Modal Component ───────────────────────
const LoginModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col md:flex-row animate-in fade-in zoom-in duration-300">
        {/* Left Side: Image/Branding */}
        <div className="hidden md:block md:w-1/2 relative bg-blue-900 h-full min-h-[500px]">
          <img
            src="https://images.pexels.com/photos/1008155/pexels-photo-1008155.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
            alt="Travel"
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/50 to-transparent"></div>
          <div className="absolute bottom-0 left-0 p-10 text-white">
            <h2 className="text-3xl font-bold mb-3">Almost There!</h2>
            <p className="text-sm opacity-90 leading-relaxed">
              Log in to your partner account to secure this booking and manage your travel business.
            </p>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="w-full md:w-1/2 p-2 relative bg-white flex flex-col">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10 p-2 hover:bg-gray-100 rounded-full transition-all"
          >
            <X size={24} />
          </button>

          <div className="flex-1 scale-90 -mt-8">
            <LoginForm
              disableRedirect={true}
              onLoginResult={(result) => {
                if (result.type === 'DASHBOARD' || result.type === 'ACTIVE') {
                  onClose();
                  // Force a small reload or state update if needed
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
