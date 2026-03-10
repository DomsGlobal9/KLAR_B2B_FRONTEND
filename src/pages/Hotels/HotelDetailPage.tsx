import React, { useState, useEffect, useRef } from 'react';
import {
  FaStar,
  FaMapMarkerAlt,
  FaCamera,
  FaCalendarAlt,
  FaChevronRight,
  FaUser,
  FaChild,
  FaCheckCircle,
  FaTag,
} from 'react-icons/fa';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import { getHotelProducts, flattenFacilities, extractFeatures } from '../../features/hotels/services/hotelSearchService';
import { useAuth } from '../../features/authentication/hooks/useAuth';

interface RoomCardProps {
  title: string;
  price: string | number;
  netPrice: number;
  image: string;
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
  // Multi-room selection support
  isSelected?: boolean;
  onSelect?: (roomData: any) => void;
  roomIndex?: number; // which search-room slot this card belongs to
  onRequireLogin?: (() => void) | undefined;
}

const RoomCard: React.FC<RoomCardProps> = ({
  title,
  price,
  netPrice,
  image,
  features,
  oldPrice,
  savePercent,
  rateKey,
  boardName,
  adults,
  children,
  roomTypeCode,
  numberOfRooms,
  allotment,
  hotelData,
  searchParams,
  rateComments,
  cancellationPolicies,
  offers,
  taxesInfo,
  isMandatory,
  isSelected = false,
  onSelect,
  roomIndex = 0,
  onRequireLogin,
}) => {
  const navigate = useNavigate();

  // Build the room data object for selection/navigation
  const buildRoomData = () => ({
    title,
    price,
    image,
    rateKey,
    boardName,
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
    discountAmountInINR: (() => {
      const hasNegativeOffer = offers?.find((o: any) => parseFloat(o.value) < 0);
      const discountValue = hasNegativeOffer ? Math.abs(parseFloat(hasNegativeOffer.value)) : 0;
      return convertToINR(discountValue, hotelData?.currency || 'INR');
    })(),
    taxesAmountInINR: (() => {
      let total = 0;
      taxesInfo?.taxes?.forEach((t: any) => {
        const amt = t.clientCurrency === 'INR' ? Number(t.clientAmount) : convertToINR(Number(t.amount), t.currency || hotelData?.currency || 'INR');
        total += amt;
      });
      return total;
    })(),
    roomIndex,
  });

  const handleSelect = () => {
    if (onRequireLogin) {
      onRequireLogin();
      return;
    }

    const roomData = buildRoomData();
    if (onSelect) {
      // Multi-room mode: notify parent to store selection
      onSelect(roomData);
    } else {
      // Single-room legacy: navigate immediately
      console.log('--- REDIRECTING TO BOOKING FLOW (single-room legacy) ---');
      navigate('/hotels/review-booking', {
        state: {
          hotelData,
          searchParams,
          selectedRoom: roomData,
          selectedRooms: [roomData],
        },
      });
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-all group ${isSelected ? 'border-2 border-green-500 ring-2 ring-green-200' : 'border border-gray-100'}`}>
      <div className="relative h-48">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.style.display = 'none';
          }}
        />
        {isSelected && (
          <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
            <div className="bg-green-500 text-white rounded-full p-2 shadow-lg">
              <FaCheckCircle size={28} />
            </div>
          </div>
        )}
        {numberOfRooms && !isSelected && (
          <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-md font-bold">
            {numberOfRooms} rooms available
          </div>
        )}
        <div className="absolute top-2 right-2 text-white bg-black/20 p-1.5 rounded-full backdrop-blur-sm">
          <FaCamera size={14} />
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-bold text-lg text-gray-800 flex-1">
            {title || 'data is not there'}
          </h3>
          {roomTypeCode && <span className="text-xs text-gray-400 ml-2">#{roomTypeCode}</span>}
        </div>

        {/* Board type badge */}
        <div className="mb-3">
          <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-semibold">
            <FaTag size={10} /> {boardName || 'data is not there'}
          </span>
        </div>

        {/* Occupancy info */}
        {(adults || children) && (
          <div className="flex gap-3 mb-3 text-sm text-gray-600">
            {adults && adults > 0 && (
              <div className="flex items-center gap-1">
                <FaUser size={12} className="text-blue-500" />
                <span className="font-medium">
                  {adults} Adult{adults > 1 ? 's' : ''}
                </span>
              </div>
            )}
            {children && children > 0 && (
              <div className="flex items-center gap-1">
                <FaChild size={12} className="text-pink-500" />
                <span className="font-medium">
                  {children} Child{children > 1 ? 'ren' : ''}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Features */}
        <div className="space-y-1.5 mb-2">
          {features.map((feature, i) => {
            const isCancellation = feature.includes('Cancellation');
            return (
              <div key={i} className="flex items-start text-xs text-gray-600">
                <FaCheckCircle className="text-green-500 mr-2 mt-0.5 flex-shrink-0" size={12} />
                <span>
                  {isCancellation && feature.includes(' from ') ? (
                    <>
                      {feature.split(' from ')[0]}
                      <span className="text-[10px] text-gray-400 ml-1">
                        from {feature.split(' from ')[1]}
                      </span>
                    </>
                  ) : isCancellation && feature.includes(' till ') ? (
                    <>
                      {feature.split(' till ')[0]}
                      <span className="text-[10px] text-gray-400 ml-1">
                        till {feature.split(' till ')[1]}
                      </span>
                    </>
                  ) : (
                    feature
                  )}
                </span>
              </div>
            );
          })}
        </div>

        {/* Allotment Info */}
        {(allotment !== undefined && allotment !== null) && allotment > 0 && allotment <= 5 && (
          <div className="mb-4 text-xs font-bold text-red-600 animate-pulse">
            Only {allotment} rooms left at this price
          </div>
        )}

        {/* Tariff Notes / Rate Comments */}
        {rateComments && (
          <div className="mb-4 p-2 bg-yellow-50 border border-yellow-100 rounded text-[10px] text-yellow-800 leading-tight">
            <strong>Tariff Note:</strong> {rateComments}
          </div>
        )}




        {/* Offers */}
        {offers && offers.length > 0 && (
          <div className="mb-4 space-y-1.5">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Special Offers</p>
            {offers.map((offer, idx) => (
              <div key={idx} className="flex items-center gap-2 bg-green-50 p-1.5 rounded border border-green-100">
                <FaTag size={10} className="text-green-600" />
                <span className="text-[10px] font-bold text-green-800">
                  {offer.name} {offer.value && `(${offer.value})`}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Taxes Detailed - Removed as it is redundant with Total Payable */}

        {/* Price section */}
        <div className="border-t border-gray-100 pt-4">
          {/* Discount/Payable logic */}
          {(() => {
            const hasNegativeOffer = offers?.find((o: any) => parseFloat(o.value) < 0);
            const discountValue = hasNegativeOffer ? Math.abs(parseFloat(hasNegativeOffer.value)) : 0;
            const discountInINR = convertToINR(discountValue, hotelData?.currency || 'INR');

            // Calculate tax components
            const includedTaxes = taxesInfo?.taxes?.filter((t: any) => t.included) || [];
            const excludedTaxes = taxesInfo?.taxes?.filter((t: any) => !t.included) || [];
            const excludedTaxAmountINR = excludedTaxes.reduce((sum: number, t: any) => {
              const amt = t.clientCurrency === 'INR' ? Number(t.clientAmount) : convertToINR(Number(t.amount), t.currency || hotelData?.currency || 'INR');
              return sum + amt;
            }, 0);

            const basePriceINR = convertToINR(Number(netPrice || 0), hotelData?.currency || 'INR');
            const totalPayableINR = (basePriceINR + excludedTaxAmountINR) - discountInINR;

            return (
              <div className="mb-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Base Price</span>
                      {savePercent && (
                        <span className="text-[9px] bg-red-100 text-red-700 px-1 rounded font-bold">{savePercent} OFF</span>
                      )}
                    </div>
                    {oldPrice && (
                      <span className="text-xs text-gray-400 line-through">
                        ₹{convertToINR(Number(oldPrice), hotelData?.currency || 'INR').toLocaleString()}
                      </span>
                    )}
                    <span className="text-lg font-bold text-gray-900">₹{basePriceINR.toLocaleString()}</span>
                    {excludedTaxAmountINR > 0 && (
                      <span className="text-[11px] text-[#E81919] font-medium">+ ₹{excludedTaxAmountINR.toLocaleString()} taxes</span>
                    )}
                    {includedTaxes.length > 0 && (
                      <span className="text-[10px] text-green-600 font-bold">Inc. Tax ({includedTaxes.length})</span>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Payable Now</span>
                    <div className="text-2xl font-black text-[#E81919]">₹{totalPayableINR.toLocaleString()}</div>
                    {discountInINR > 0 && (
                      <div className="text-[11px] font-bold text-green-600">You Save ₹{discountInINR.toLocaleString()}</div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
          <button
            onClick={handleSelect}
            className={`w-full font-bold py-2.5 rounded-md text-sm transition-all uppercase tracking-wide shadow-md hover:shadow-lg active:scale-[0.98] ${isSelected
              ? 'bg-green-600 hover:bg-green-700 text-white'
              : 'bg-[#E81919] hover:bg-red-700 text-white'
              }`}
          >
            {isSelected ? '✓ Selected — Change' : (onSelect ? 'Select Room' : 'Book Now')}
          </button>

          {/* Tax inclusion disclaimer */}
          <p className="text-[9px] text-gray-400 text-center mt-2">
            * Total price includes base rate and all mandatory taxes
          </p>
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
                src={img}
                alt={`${hotelName} - ${idx + 1}`}
                className="w-full h-auto object-cover group-hover:scale-110 transition-transform duration-700"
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
              src={images[selectedImageIndex]}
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

import {
  Wifi,
  Waves,
  Dumbbell,
  Utensils,
  Wine,
  Car,
  Sparkles,
  Briefcase,
  Snowflake,
  Tv,
  Shirt,
  Bell,
  Bus,
  Coffee,
  CheckCircle2,
  X,
  ChevronRight,
} from 'lucide-react';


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
        <div className="px-8 py-5 border-t border-gray-100 bg-gray-50/50 flex justify-end">
          <button
            onClick={onClose}
            className="bg-[#1e1e6e] text-white px-8 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-900 transition-all shadow-lg hover:shadow-xl active:scale-95"
          >
            Close Window
          </button>
        </div>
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



const HotelDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const [hotelData, setHotelData] = useState<any>(null);
  const [searchParams, setSearchParams] = useState<any>(null);
  const [roomProducts, setRoomProducts] = useState<any[]>([]);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const [roomsError, setRoomsError] = useState<string | null>(null);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isFacilitiesModalOpen, setIsFacilitiesModalOpen] = useState(false);
  // Multi-room selection: one selected room per search-room slot
  const [selectedRooms, setSelectedRooms] = useState<Record<number, any>>({});
  const hasFetchedRef = useRef(false);

  const { isAuthenticated } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const isMultiRoom = (searchParams?.rooms?.length || 1) > 1;
  const totalSlots = searchParams?.rooms?.length || 1;
  const allSlotsSelected = Object.keys(selectedRooms).length === totalSlots;

  const handleRoomSelect = (roomData: any, slotIndex: number) => {
    setSelectedRooms(prev => ({ ...prev, [slotIndex]: { ...roomData, roomIndex: slotIndex } }));
  };

  const navigateToBooking = (overrideFirstRoom?: any) => {
    const roomsArray = overrideFirstRoom
      ? [overrideFirstRoom]
      : Array.from({ length: totalSlots }, (_, i) => selectedRooms[i]).filter(Boolean);

    const totalBookingRate = roomsArray.reduce((sum, r) => sum + Number(r.price || 0), 0);

    navigate('/hotels/review-booking', {
      state: {
        hotelData,
        searchParams,
        selectedRoom: roomsArray[0],   // backward-compat for single-room
        selectedRooms: roomsArray,
        totalBookingRate: Number(totalBookingRate.toFixed(2)),
      },
    });
  };

  useEffect(() => {
    // Reset fetch guard on every location change so different hotels always re-fetch
    hasFetchedRef.current = false;
    setSelectedRooms({});
    setRoomProducts([]);
    if (location.state?.hotel) {
      setHotelData(location.state.hotel);
    }
    if (location.state?.searchParams) {
      setSearchParams(location.state.searchParams);
    } else {
      // Default search params fallback: Check-in tomorrow, 1 night, 2 adults
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date(tomorrow);
      dayAfter.setDate(dayAfter.getDate() + 1);

      setSearchParams({
        checkIn: tomorrow.toISOString().split('T')[0],
        checkOut: dayAfter.toISOString().split('T')[0],
        rooms: [{ Adults: 1, Children: 0, childrenAges: [] }],
      });
    }
  }, [location]);

  useEffect(() => {
    if (hotelData?.propertyCode && hotelData?.brandCode && searchParams && !hasFetchedRef.current) {
      hasFetchedRef.current = true;
      fetchRoomProducts();
    }
  }, [hotelData?.propertyCode, hotelData?.brandCode, searchParams]);

  const fetchRoomProducts = async () => {
    if (!hotelData?.propertyCode || !hotelData?.brandCode || !searchParams) {
      console.log('Missing required data for fetching rooms');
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

      const response = await getHotelProducts(id!, {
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
      });

      console.log('Room products response:', response);

      // RESTORE DESCRIPTION AND IMAGES FROM DETAILED RESPONSE
      if (response.body) {
        const detailedInfo = response.body;

        // Extract amenities strictly from hotelFacility
        const baseAmenities: string[] = detailedInfo.hotelFacility
          ? flattenFacilities(detailedInfo.hotelFacility) || []
          : [];


        const parseNames = (data: any): string[] => {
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

          return {
            ...prev,
            description: detailedInfo.description || '',
            latitude: detailedInfo.latitude || prev.latitude,
            longitude: detailedInfo.longitude || prev.longitude,
            images:
              detailedInfo.images && detailedInfo.images.length > 0
                ? detailedInfo.images
                : [],
            address: detailedInfo.address || '',
            city: detailedInfo.city || prev.city,
            phoneNumber: detailedInfo.phone || prev.phoneNumber,
            amenities: finalAmenities,
            // Restore review info if available
            reviewScore: detailedInfo.reviewScore || prev.reviewScore || 0,
          };
        });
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
              price: Number(rate.net || rate.rate || rate.totalPrice || 0),
              taxes: Number(rate.taxes || (rate.totalPrice && rate.net ? (rate.totalPrice - rate.net) : 0) || 0),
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
                  taxTotalInINR = convertToINR(Number(rate.taxes || 0), currency);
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
              rateComments: rate.rateComments || room.rateComments || '',
              cancellationPolicies: rate.cancellationPolicies || room.cancellationPolicies || [],
              offers: rate.offers || room.offers || [],
              taxesInfo: rate.taxesInfo || rate.taxes || room.taxes || null,
              isMandatory: rate.isMandatory || room.isMandatory || false,
              // Attach amenities strictly from roomFacility
              amenities: roomAmenities,
              // Extraction of features for display
              features: extractFeatures({
                hotelBoard: rate.boardName || room.boardName,
                cancellationPolicies: rate.cancellationPolicies || room.cancellationPolicies,
                allotment: rate.allotment,
                ...rate
              })
            });
          });
        } else {
          // Fallback for rooms without explicit rates array
          flattenedRooms.push({
            ...room,
            rateKey: room.rateKey || '',
            price: room.price || room.rate || 0,
            roomTypeName: room.name || room.roomTypeName || '',
            allotment: room.allotment,
            // Attach amenities strictly from roomFacility
            amenities: roomAmenities,
          });
        }
      });

      // Deduplicate by rateKey to prevent duplicate cards from a double-fetch
      const seen = new Set<string>();
      const uniqueRooms = flattenedRooms.filter((r: any) => {
        const key = r.rateKey || r.RoomSelectionKey;
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      console.log('Final flattened room products (deduped):', uniqueRooms);
      setRoomProducts(uniqueRooms);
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

  const calculateNights = () => {
    if (!searchParams?.checkIn || !searchParams?.checkOut) return 0;
    const checkIn = new Date(searchParams.checkIn);
    const checkOut = new Date(searchParams.checkOut);
    const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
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

  const displayImages = hotelData.images && hotelData.images.length > 0 ? hotelData.images : [];

  const nights = calculateNights();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Search Sub-Header */}
      <div className="bg-[#1e1e6e] text-white p-3 py-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-6 items-end">
          <div className="flex-grow grid grid-cols-1 md:grid-cols-4 gap-6 w-full">
            <div className="relative group">
              <label className="text-[10px] text-gray-400 block mb-1 font-medium transition-colors group-hover:text-white">
                City, Property Name Or Location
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
                    {hotelData.name || 'data is not there'}
                  </h1>
                  <div className="flex text-[#FFC107] text-sm">
                    {[...Array(Math.min(hotelData.rating || 5, 5))].map((_, i) => (
                      <FaStar key={i} />
                    ))}
                  </div>
                </div>

                {/* Badges */}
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
                        'Location not available'}
                    </span>
                  </div>
                  {hotelData.distance && (
                    <span className="text-blue-600">• {hotelData.distance}</span>
                  )}
                </div>
              </div>

              {/* Review Score */}
              {(hotelData.reviewScore || hotelData.reviews) && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 min-w-[180px]">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-600 text-white text-2xl font-bold px-4 py-3 rounded-lg">
                      {hotelData.reviewScore || '4.5'}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 text-sm">
                        {hotelData.reviewLabel || 'Excellent'}
                      </div>
                      <div className="text-xs text-gray-500">{hotelData.reviews || 0} reviews</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Main Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
            {/* Gallery Section */}
            <div className="lg:col-span-8">
              <div
                className="grid grid-cols-1 md:grid-cols-[500.56px_276.62px] gap-[8.79px] h-auto md:h-[384.94px] max-w-[785.97px]"
                style={{ opacity: 1 }}
              >
                {/* Main Image */}
                <div
                  className="h-[300px] md:h-full overflow-hidden shadow-md"
                  style={{ borderRadius: '8.78px' }}
                >
                  {displayImages[0] ? (
                    <img
                      src={displayImages[0]}
                      alt="Main"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.onerror = null;
                        target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 font-medium">data is not there</div>
                  )}
                </div>

                {/* Right Column - Only show if there are more images */}
                <div className="grid grid-rows-2 gap-[10.26px] h-full">
                  <div
                    className="overflow-hidden shadow-md h-[187.34px] md:h-full"
                    style={{ borderRadius: '8.78px' }}
                  >
                    {(displayImages[1] || displayImages[0]) ? (
                      <img
                        src={displayImages[1] || displayImages[0]}
                        alt="Secondary"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.onerror = null;
                          target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 font-medium text-sm">data is not there</div>
                    )}
                  </div>
                  <div
                    className="relative overflow-hidden shadow-md h-[187.34px] md:h-full"
                    style={{ borderRadius: '8.78px' }}
                  >
                    {(displayImages[2] || displayImages[0]) ? (
                      <img
                        src={displayImages[2] || displayImages[0]}
                        alt="Tertiary"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.onerror = null;
                          target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 font-medium text-sm">data is not there</div>
                    )}
                    {displayImages.length > 3 && (
                      <button
                        onClick={() => setIsGalleryOpen(true)}
                        className="absolute inset-0 bg-black/40 hover:bg-black/50 transition-colors flex flex-col items-center justify-center text-white font-bold group"
                      >
                        <FaCamera
                          size={24}
                          className="mb-2 group-hover:scale-110 transition-transform"
                        />
                        <span className="text-sm">View All {displayImages.length} Photos</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Price Summary Sidebar */}
            <div className="lg:col-span-4 h-full">
              <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 sticky top-4">
                <div className="mb-4">
                  <h3 className="font-bold text-gray-900 text-xl mb-1">Price Summary</h3>
                  <p className="text-sm text-gray-500">
                    {getRoomsGuestsSummary()} • {nights} Night{nights !== 1 ? 's' : ''}
                  </p>
                </div>

                <div className="space-y-3 mb-6 pb-6 border-b border-gray-100">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Base Price</span>
                    <span className="font-semibold text-gray-900">
                      INR {hotelData.price?.toLocaleString() || '0'}
                    </span>
                  </div>
                  {hotelData.originalPrice && (
                    <>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Original Price</span>
                        <span className="line-through text-gray-400">
                          INR {hotelData.originalPrice.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-green-600 font-semibold">Savings</span>
                        <span className="font-semibold text-green-600">
                          INR {(hotelData.originalPrice - hotelData.price).toLocaleString()}
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {/* Features in sidebar */}
                {hotelData.features && hotelData.features.length > 0 && (
                  <div className="space-y-2 mb-6">
                    {hotelData.features.slice(0, 3).map((feature: string, i: number) => (
                      <div key={i} className="flex items-center text-xs text-gray-700 gap-2">
                        <FaCheckCircle className="text-green-500 flex-shrink-0" size={14} />
                        <span className="font-medium">{feature}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-3">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">
                      Starting From
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-gray-900">
                        INR {hotelData.price?.toLocaleString() || '0'}
                      </span>
                      <span className="text-sm text-gray-500">/ night</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">+ taxes & fees</div>
                  </div>

                  <button
                    disabled={isLoadingRooms || (!isLoadingRooms && roomProducts.length === 0)}
                    onClick={() => {
                      if (!isAuthenticated) {
                        setShowLoginModal(true);
                        return;
                      }

                      if (!roomProducts || roomProducts.length === 0) {
                        alert('No rooms available for the selected dates. Please try different dates.');
                        return;
                      }
                      // If multi-room and not all slots filled, scroll down to room section
                      if (isMultiRoom && !allSlotsSelected) {
                        document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' });
                        return;
                      }
                      // If multi-room and all slots filled, navigate
                      if (isMultiRoom && allSlotsSelected) {
                        navigateToBooking();
                        return;
                      }
                      // Single-room: pick cheapest room
                      const firstRoom = roomProducts[0];
                      const rateKey = firstRoom.rateKey || firstRoom.RoomSelectionKey || '';
                      if (!rateKey) {
                        alert('This room has no valid rate key. Please select a specific room from the list below.');
                        return;
                      }
                      navigateToBooking({
                        title: firstRoom.roomTypeName || firstRoom.name || hotelData.name,
                        price: firstRoom.price || 0,
                        image: firstRoom.images?.[0] || hotelData.image,
                        rateKey,
                        boardName: firstRoom.boardName || 'ROOM ONLY',
                        adults: firstRoom.adults || searchParams?.rooms?.[0]?.Adults || 2,
                        children: firstRoom.children || searchParams?.rooms?.[0]?.Children || 0,
                        roomTypeCode: firstRoom.roomTypeCode || firstRoom.roomCode || '',
                        rateComments: firstRoom.rateComments || '',
                        cancellationPolicies: firstRoom.cancellationPolicies || [],
                        amenities: firstRoom.amenities || [],
                        offers: firstRoom.offers || [],
                        taxesInfo: firstRoom.taxesInfo || null,
                        isMandatory: firstRoom.isMandatory || false,
                        netPriceInINR: convertToINR(Number(firstRoom.price || 0), hotelData?.currency || 'INR'),
                        discountAmountInINR: 0,
                        taxesAmountInINR: 0,
                      });
                    }}
                    className={`w-full font-bold py-3.5 rounded-lg text-sm transition-all shadow-lg hover:shadow-xl active:scale-[0.98] uppercase tracking-wide ${isLoadingRooms || roomProducts.length === 0
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-[#1e1e6e] text-white hover:bg-blue-900'
                      }`}
                  >
                    {isLoadingRooms
                      ? 'Loading Rooms...'
                      : isMultiRoom && !allSlotsSelected
                        ? `Select All Rooms (${Object.keys(selectedRooms).length}/${totalSlots})`
                        : 'Book Your Stay'
                    }
                  </button>
                </div>
              </div>
            </div>
          </div>



          {/* Amenities Grid */}
          <div className="bg-white  shadow-sm border border-gray-100 p-8 mb-10 overflow-hidden relative">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-2 h-10 bg-[#FFC107] rounded-full"></div>
                <h2 className="text-2xl font-bold text-gray-900">Hotel Facilities</h2>
              </div>
              <button
                onClick={() => setIsFacilitiesModalOpen(true)}
                className="hidden md:flex items-center gap-2 text-blue-600 font-bold text-sm hover:underline group"
              >
                View All Facilities
                <ChevronRight
                  size={16}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </button>
            </div>

            {hotelData.amenities && hotelData.amenities.length > 0 ? (
              <div className="space-y-12">
                {Object.entries(categorizeAmenities(hotelData.amenities))
                  .slice(0, 2)
                  .map(([category, list]) => (
                    <div
                      key={category}
                      className="animate-in fade-in slide-in-from-bottom-4 duration-700"
                    >
                      <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                        {category}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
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
            ) : (
              <div className="text-gray-500 font-medium italic">data is not there</div>
            )}
          </div>

          {/* Interactive Login Modal */}
          {showLoginModal && (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-md animate-in fade-in duration-300 p-4">
              <div className="bg-white rounded-[24px] shadow-2xl p-8 max-w-md w-full mx-auto flex flex-col relative animate-in zoom-in-95 duration-300">
                <button
                  onClick={() => setShowLoginModal(false)}
                  className="absolute top-5 right-5 text-gray-400 hover:text-gray-800 p-2 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors font-bold"
                >
                  <X size={20} />
                </button>

                <div className="flex justify-center mb-6">
                  <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                    <FaUser className="text-[#1e1e6e] text-3xl" />
                  </div>
                </div>

                <h2 className="text-2xl font-black text-gray-900 text-center mb-3 tracking-tight">Login Required</h2>
                <p className="text-gray-600 text-center mb-8 font-medium px-2 leading-relaxed text-sm">
                  Please log in to your account to securely book your stay and access exclusive member deals and fast checkout.
                </p>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={() => navigate('/login', { state: { returnUrl: window.location.pathname + window.location.search } })}
                    className="w-full bg-[#1e1e6e] text-white font-bold py-4 rounded-xl hover:bg-blue-900 transition-all shadow-[0_8px_16px_-4px_rgba(30,30,110,0.4)] hover:shadow-[0_12px_20px_-4px_rgba(30,30,110,0.5)] hover:-translate-y-0.5 active:scale-[0.98] text-[15px] tracking-wide"
                  >
                    Login to Continue
                  </button>
                  <button
                    onClick={() => setShowLoginModal(false)}
                    className="w-full bg-transparent text-gray-500 font-bold py-3.5 rounded-xl hover:bg-gray-50 transition-all text-sm hover:text-gray-800"
                  >
                    Cancel and continue browsing
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Hotel Description Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-1.5 h-10 bg-[#FFC107] rounded-full"></div>
              <h2 className="text-2xl font-bold text-gray-900">Hotel Description</h2>
            </div>
            <div className="text-gray-700 leading-relaxed text-sm">
              {hotelData.description || 'data is not there'}
            </div>
          </div>

          {/* Available Rooms Section - Restored and Positioned after Description */}
          <div className="mb-20" id="rooms">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-1">Select Your Room</h2>
                <p className="text-gray-600">Select your preferred room to continue</p>
              </div>
              {roomProducts.length > 0 && (
                <div className="text-sm text-gray-500">
                  <span className="font-semibold text-gray-900">{roomProducts.length}</span> room
                  type{roomProducts.length !== 1 ? 's' : ''} available
                </div>
              )}
            </div>

            {isLoadingRooms && (
              <div className="flex items-center justify-center py-20 bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600 font-medium">Loading available rooms...</p>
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
            {!isLoadingRooms && !roomsError && roomProducts.length > 0 && (
              <>
                {isMultiRoom ? (
                  /* Multi-room mode: group cards by slot */
                  <div className="space-y-10">
                    {Array.from({ length: totalSlots }, (_, slotIdx) => {
                      const slotConfig = searchParams.rooms[slotIdx];
                      const slotAdults = slotConfig?.Adults || 1;
                      const slotChildren = slotConfig?.Children || 0;
                      const selected = selectedRooms[slotIdx];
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
                            {!selected && (
                              <span className="text-blue-600 text-sm font-semibold">← Choose a room</span>
                            )}
                          </div>
                          {/* Cards for this slot */}
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {roomProducts.map((room: any, index: number) => (
                              <RoomCard
                                key={index}
                                title={room.roomTypeName || 'Room'}
                                price={room.totalPriceInclusive || room.price || 0}
                                netPrice={room.price || 0}
                                image={room.images?.[0] || room.image || displayImages[0]}
                                features={extractFeatures({
                                  hotelBoard: room.boardName,
                                  cancellationPolicies: room.cancellationPolicies,
                                  allotment: room.allotment,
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
                                taxesInfo={room.taxesInfo || null}
                                isMandatory={room.isMandatory || false}
                                isSelected={selected?.rateKey === room.rateKey && selected?.roomIndex === slotIdx}
                                onSelect={(roomData) => handleRoomSelect(roomData, slotIdx)}
                                roomIndex={slotIdx}
                                onRequireLogin={!isAuthenticated ? () => setShowLoginModal(true) : undefined}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}

                    {/* Sticky CTA when all slots selected */}
                    {allSlotsSelected && (
                      <div className="sticky bottom-4 z-20 animate-in slide-in-from-bottom-4 duration-300">
                        <div className="bg-green-600 text-white rounded-2xl shadow-2xl p-4 flex items-center justify-between">
                          <div>
                            <p className="font-bold text-base">All {totalSlots} rooms selected!</p>
                            <p className="text-green-100 text-sm">
                              Total: ₹{Object.values(selectedRooms).reduce((s: number, r: any) => s + Number(r.netPriceInINR || r.price || 0), 0).toLocaleString()}
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              if (!isAuthenticated) {
                                setShowLoginModal(true);
                                return;
                              }
                              navigateToBooking();
                            }}
                            className="bg-white text-green-700 font-bold px-6 py-2.5 rounded-xl hover:bg-green-50 transition-all active:scale-95 shadow-md text-sm uppercase tracking-wide"
                          >
                            Book Selected Rooms →
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Single-room mode: flat grid (original behaviour) */
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {roomProducts.map((room: any, index: number) => (
                      <RoomCard
                        key={index}
                        title={room.roomTypeName || 'data is not there'}
                        price={room.totalPriceInclusive || room.price || 0}
                        netPrice={room.price || 0}
                        image={room.images?.[0] || room.image || displayImages[0]}
                        features={extractFeatures({
                          hotelBoard: room.boardName,
                          cancellationPolicies: room.cancellationPolicies,
                          allotment: room.allotment,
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
                        taxesInfo={room.taxesInfo || null}
                        isMandatory={room.isMandatory || false}
                        onRequireLogin={!isAuthenticated ? () => setShowLoginModal(true) : undefined}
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
          </div>

          {/* Location Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-1.5 h-10 bg-[#FFC107] rounded-full"></div>
              <h2 className="text-2xl font-bold text-gray-900">Location</h2>
            </div>
            <div
              className="relative w-full h-[400px] rounded-lg overflow-hidden border border-gray-100 shadow-inner group cursor-pointer"
              onClick={() => {
                const query =
                  hotelData.latitude && hotelData.longitude
                    ? `${hotelData.latitude},${hotelData.longitude}`
                    : encodeURIComponent(
                      `${hotelData.name} ${hotelData.address || hotelData.city || ''}`,
                    );
                window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
              }}
            >
              <iframe
                width="100%"
                height="100%"
                frameBorder="0"
                style={{ border: 0, pointerEvents: 'none' }}
                src={`https://www.google.com/maps/embed/v1/place?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''}&q=${hotelData.latitude && hotelData.longitude ? `${hotelData.latitude},${hotelData.longitude}` : encodeURIComponent(hotelData.name + ' ' + (hotelData.address || hotelData.city || ''))}`}
                allowFullScreen
              ></iframe>

              {/* Enlarge Overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 flex items-center justify-center transition-all duration-300">
                <div className="bg-white/90 backdrop-blur-sm text-blue-600 px-4 py-3 rounded-full font-bold shadow-lg transform translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center gap-2">
                  <FaMapMarkerAlt size={16} />
                  <span>Open in Google Maps</span>
                </div>
              </div>
            </div>
            {/* <div className="mt-4 flex items-center text-sm text-gray-600 font-medium">
                            <FaMapMarkerAlt className="text-[#E81919] mr-2" />
                            <span>{hotelData.address || hotelData.location || hotelData.city}</span>
                        </div> */}
          </div>
        </div>
      </main>

      {/* Modal for all images */}
      <GalleryModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        images={hotelData.images || []}
        hotelName={hotelData.name}
      />

      {/* Modal for all amenities */}
      <FacilitiesModal
        isOpen={isFacilitiesModalOpen}
        onClose={() => setIsFacilitiesModalOpen(false)}
        amenities={hotelData.amenities || []}
        hotelName={hotelData.name}
      />
    </div>
  );
};

export default HotelDetailPage;
