import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Star,
  Clock,
  Tag,
  ShieldCheck,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Sparkles,
  Camera,
  ThumbsUp,
  Coffee,
  Wifi,
  Car,
  Utensils,
} from 'lucide-react';
import { formatHotelImageUrl, calculateNights, encodeRoomsToUrl, NO_HOTEL_IMAGE } from '@/utils/hotelUtils';
interface HotelCardProps {
  id: string;
  name: string;
  location: string;
  distance: string;
  rating: number;
  reviews: number;
  reviewScore: string;
  reviewLabel: string;
  price: number; // Total stay price
  basePrice?: number; // Base net price excl. taxes — use for per-night display
  taxAmount?: number; // Taxes on top of base (0 if included)
  taxesIncluded?: boolean; // true = all taxes included in price
  apiPrice?: number;
  originalPrice?: number | null;
  discount?: string | null;
  image: string;
  images?: string[];
  propertyCode?: string | null;
  brandCode?: string | null;
  city?: string | null;
  address?: string | null;
  amenities?: string[] | null;
  allotment?: number | null;
  cancellationPolicy?: string | null;
  description?: string | null;
  source?: 'RG' | 'TJ' | undefined;
  isRefundable?: boolean;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  rateComments?: string | null;
  hotelBoards?: string[];
  hotelSegments?: string[];
  altDeal?: { source: string; price: number };
  correlationId?: string;
  rawPayload?: any;
  inclusions?: string[] | null;
}

const getReviewLabel = (score: string | number): string => {
  const s = typeof score === 'string' ? parseFloat(score) : score;
  if (isNaN(s) || s <= 0) return '';
  if (s >= 9) return 'Excellent';
  if (s >= 8) return 'Very Good';
  if (s >= 7) return 'Good';
  if (s >= 6) return 'Pleasant';
  return 'Fair';
};

const HotelCard: React.FC<HotelCardProps> = ({
  id,
  name,
  location,
  distance,
  rating,
  reviews,
  reviewScore,
  reviewLabel,
  price,
  basePrice,
  taxAmount = 0,
  taxesIncluded,
  apiPrice,
  originalPrice,
  discount,
  image,
  images = [],
  propertyCode,
  brandCode,
  city,
  address,
  amenities,
  allotment,
  cancellationPolicy,
  description,
  checkInTime,
  checkOutTime,
  rateComments,
  hotelBoards = [],
  hotelSegments = [],
  source,
  isRefundable,
  altDeal,
  correlationId,
  rawPayload,
  inclusions = [],
}) => {
  const navigate = useNavigate();
  const hasReviews = reviews > 0 || (reviewScore && reviewScore !== '0.0' && reviewScore !== '0');

  // MMT-style review-score box colour, keyed to the same 0–10 bands as getReviewLabel.
  const reviewScoreNum = parseFloat(reviewScore) || 0;
  const reviewBoxColor =
    reviewScoreNum >= 8
      ? '#16a34a'
      : reviewScoreNum >= 7
        ? '#1e40af'
        : reviewScoreNum >= 5
          ? '#0891b2'
          : '#d97706';

  // Calculate nights from session storage search params
  const searchParams = React.useMemo(() => {
    try {
      const stored = sessionStorage.getItem('hotelSearchParams');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  }, []);

  const nights = React.useMemo(() => {
    return calculateNights(searchParams?.checkIn, searchParams?.checkOut);
  }, [searchParams]);

  // ── Per-night pricing (MMT-style) ─────────────────────────────────────
  // Use basePrice (net room cost without taxes) as the prominent per-night number,
  // exactly like MMT which shows base rate and adds taxes separately.
  const effectiveBasePrice = basePrice ?? price; // fall back to total if no breakdown
  // `taxAmount` is unreliable at search level: TripJack's listing returns
  // pricing.taxes = 0 while its totalPrice still carries taxes + management fees
  // (mf/mft) on top of basePrice. Trusting taxAmount alone therefore hid the
  // difference entirely and advertised a per-night price below what's charged.
  // The gap between the payable total and the base is the truthful add-on.
  const priceGap = Math.max(0, Math.round((price ?? 0) - effectiveBasePrice));
  const effectiveTaxAmount = Math.max(taxAmount ?? 0, priceGap);
  const effectiveTaxesIncluded = taxesIncluded ?? effectiveTaxAmount === 0;

  const perNightBasePrice = React.useMemo(() => {
    if (!nights) return null; // Bug 1.4 fix: no nights = no per-night price
    return Math.round(effectiveBasePrice / nights);
  }, [effectiveBasePrice, nights]);

  // total per night (base + tax) for showing "total incl. taxes" line
  const perNightTotal = React.useMemo(() => {
    if (!nights) return null;
    return Math.round(price / nights);
  }, [price, nights]);

  const perNightTaxAmount = React.useMemo(() => {
    if (!nights) return null;
    return Math.round(effectiveTaxAmount / nights);
  }, [effectiveTaxAmount, nights]);

  // Legacy — kept for backward compat with altDeal calculation
  const perNightPrice = perNightBasePrice;
  // ───────────────────────────────────────────────────────────────────

  const perNightOriginalPrice = React.useMemo(() => {
    return originalPrice ? Math.round(originalPrice / (nights || 1)) : null;
  }, [originalPrice, nights]);

  // True only when the API actually provided image data — used to gate the
  // "No Photo" fallback so it is reachable (Crash-Bug fix: always-truthy check).
  const hasRealImages = (images && images.length > 0) || !!image;

  const allImages = React.useMemo(() => {
    if (images && images.length > 0) return images;
    if (image) return [image];
    // No real images — return empty array so the fallback UI renders
    return [];
  }, [image, images]);

  const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
  const [isHovered, setIsHovered] = React.useState(false);
  const [showDetailsModal, setShowDetailsModal] = React.useState(false);

  const maxImages = Math.min(allImages.length, 5);

  React.useEffect(() => {
    if (!isHovered || maxImages <= 1) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % maxImages);
    }, 2000);
    return () => clearInterval(interval);
  }, [isHovered, maxImages]);

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (maxImages > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % maxImages);
    }
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (maxImages > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + maxImages) % maxImages);
    }
  };

  // ... (keeping other handlers like saveToRecent)
  const saveToRecent = (hotelData: any, searchParams: any) => {
    let recentHotels: any[] = [];
    try {
      recentHotels = JSON.parse(localStorage.getItem('recentHotels') || '[]');
    } catch (e) {

      localStorage.removeItem('recentHotels');
    }

    try {
      const newEntry = {
        id: hotelData.id,
        name: hotelData.name,
        location: hotelData.city || hotelData.address || hotelData.location || 'Unknown',
        rating: hotelData.rating || hotelData.starRating || 0,
        reviews: hotelData.reviewCount || hotelData.reviews || 0,
        price: hotelData.minPrice || hotelData.price || 0,
        image:
          (hotelData.images && hotelData.images[0]) ||
          hotelData.image ||
          NO_HOTEL_IMAGE,
        searchParams: searchParams,
        hotel: hotelData,
      };
      const filtered = recentHotels.filter((h: any) => h.id !== hotelData.id);
      const updated = [newEntry, ...filtered].slice(0, 10);
      localStorage.setItem('recentHotels', JSON.stringify(updated));
    } catch (e) {

    }
  };

  const handleClick = () => {
    const searchParamsStr = sessionStorage.getItem('hotelSearchParams');
    const params = searchParamsStr ? JSON.parse(searchParamsStr) : null;
    const hotel = {
      id,
      name,
      location,
      city,
      address,
      rating,
      images,
      amenities,
      propertyCode,
      brandCode,
      price,
      reviewScore,
      reviewLabel,
      reviews,
      allotment,
      cancellationPolicy,
      description,
      checkInTime,
      checkOutTime,
      rateComments,
      hotelBoards,
      hotelSegments,
      source,
      isRefundable,
      altDeal,
      // TripJack session fields required for the Detail/Pricing request
      correlationId: correlationId || '',
      rawPayload: rawPayload || null,
    };
    saveToRecent(hotel, params);
    let queryStr = '';
    if (params) {
      const roomsStr = encodeRoomsToUrl(params.rooms || []);
      queryStr = `?city=${encodeURIComponent(params.location || '')}&destCode=${encodeURIComponent(params.destinationCode || '')}&checkin=${params.checkIn || ''}&checkout=${params.checkOut || ''}&rooms=${roomsStr}`;
    }
    navigate(`/hotels/${id}${queryStr}`, {
      state: {
        hotel,
        searchParams: params,
      },
    });
  };

  // Determine if cancellation is free or non-refundable.
  // Neither supplier reliably returns a cancellation policy at SEARCH time, so the
  // backend sends isRefundable/cancellationPolicy as undefined when it has no signal
  // (rather than defaulting to false). Both branches then stay false and no badge
  // renders — the real policy surfaces on the detail page, which has rate-level data.
  const isNonRefundablePolicy =
    isRefundable === false ||
    cancellationPolicy?.toUpperCase().includes('NFR') ||
    cancellationPolicy?.toUpperCase().includes('NON-REFUNDABLE');
    
  const isRefundablePolicy = 
    isRefundable === true || 
    (cancellationPolicy?.toUpperCase().includes('REFUNDABLE') && !cancellationPolicy?.toUpperCase().includes('NON') && !isNonRefundablePolicy) ||
    (cancellationPolicy?.toUpperCase().includes('FREE CANCELLATION') && !isNonRefundablePolicy);

  // Combine RateGain Meal Plans & Segments into dynamic UI Tags
  const offerTags: string[] = [...hotelBoards].filter((b) => typeof b === 'string');
  hotelSegments.forEach((seg) => {
    if (typeof seg === 'string' && seg.toLowerCase() !== 'hotel' && !offerTags.includes(seg)) {
      offerTags.push(seg);
    }
  });

  // Display BOTH meal plans/offer tags AND amenities so we always show rich dynamic content
  const tagsToDisplay = Array.from(new Set([...offerTags, ...(amenities || [])]));

  // MMT-style attribute pills ("Couple Friendly" etc.) — hotel segments only,
  // excluding the generic "hotel" segment which isn't a distinguishing trait.
  const segmentPills = Array.from(
    new Set(
      hotelSegments.filter(
        (seg) => typeof seg === 'string' && seg.trim() && seg.toLowerCase() !== 'hotel',
      ),
    ),
  );

  const discountAmount =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : null;

  const displayDiscount = discount || (discountAmount ? `${discountAmount}%` : null);

  return (
    <div
      onClick={handleClick}
      className="group bg-white rounded-[16px] border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer flex flex-col md:flex-row w-full max-w-full mb-4 overflow-hidden"
    >
      {/* ── Image container ── */}
      <div
        className="relative w-full md:w-[268px] md:min-w-[268px] h-[180px] sm:h-[220px] md:h-auto md:aspect-auto overflow-hidden rounded-t-[16px] md:rounded-none md:rounded-l-[16px] bg-gray-50 flex-shrink-0 group/carousel"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {hasRealImages && allImages.length > 0 ? (
          <>
            {allImages.slice(0, 5).map((imgUrl, idx) => (
              <img
                key={idx}
                src={formatHotelImageUrl(imgUrl)}
                alt={`${name} - view ${idx + 1}`}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                onError={(e) => {
                  const t = e.currentTarget;
                  if (!t.src.startsWith('data:')) {
                    t.src = NO_HOTEL_IMAGE;
                  }
                }}
                className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-500 ease-in-out z-10 group-hover:scale-105 ${idx === currentImageIndex ? 'opacity-100' : 'opacity-0'}`}
              />
            ))}
            {allImages.length > 1 && (
              <>
                <button
                  onClick={handlePrevImage}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-1 opacity-100 md:opacity-0 md:group-hover/carousel:opacity-100 transition-opacity z-20"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={handleNextImage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-1 opacity-100 md:opacity-0 md:group-hover/carousel:opacity-100 transition-opacity z-20"
                >
                  <ChevronRight size={18} />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex space-x-1.5 opacity-100 md:opacity-0 md:group-hover/carousel:opacity-100 transition-opacity z-20">
                  {allImages.slice(0, 5).map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-1.5 rounded-full transition-all shadow-sm z-30 ${idx === currentImageIndex ? 'w-3 bg-white' : 'w-1.5 bg-white/60'}`}
                    />
                  ))}
                  {allImages.length > 5 && (
                    <div className="w-1.5 h-1.5 rounded-full bg-white/60 shadow-sm z-30" />
                  )}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="w-full h-full min-h-[200px] bg-gradient-to-br from-gray-50 to-gray-200 flex items-center justify-center relative z-0">
            <div className="flex flex-col items-center opacity-30">
              <svg
                className="w-12 h-12 mb-2 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
          </div>
        )}

        {/* Discount Badge */}
        {displayDiscount && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-[13px] font-black px-2.5 py-1 rounded-lg shadow-md z-20">
            {displayDiscount.includes('%') ? displayDiscount : `${displayDiscount}% OFF`}
          </div>
        )}

        {/* Allotment Warning */}
        {allotment && allotment > 0 && allotment <= 3 && (
          <div className="absolute bottom-3 left-3 bg-amber-500 text-white text-[11px] font-bold px-2 py-1 rounded-md flex items-center gap-1 z-20">
            <AlertTriangle size={11} />
            Only {allotment} left!
          </div>
        )}

        {/* Photo count badge — MMT style */}
        {allImages.length > 0 && (
          <div className="absolute bottom-3 right-3 bg-black/55 text-white text-[10.5px] font-semibold px-2 py-1 rounded-md flex items-center gap-1 z-20 backdrop-blur-[1px]">
            <Camera size={11} />
            {allImages.length} Photos
          </div>
        )}
      </div>

      {/* ── Main content column ── */}
      <div className="flex-1 min-w-0 flex flex-col p-3 md:p-4 pb-1 md:pb-4">
        {/* Hotel Name + Source Badge + Mobile Price */}
        <div className="flex justify-between items-start gap-2">
          <h3 className="text-[17px] md:text-[19.5px] font-bold font-sans text-gray-900 leading-snug group-hover:text-blue-700 transition-colors flex items-center gap-2 truncate min-w-0">
            <span className="truncate">{name}</span>
            {window.location.hostname === 'localhost' && source && (
              <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${source === 'TJ' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                {source}
              </span>
            )}
          </h3>
          {/* Mobile Only: Price next to label */}
          <div className="md:hidden flex flex-col items-end flex-shrink-0 pt-0.5">
            <span className="text-[17px] font-black text-gray-900 leading-none">
              ₹
              {perNightBasePrice != null
                ? perNightBasePrice.toLocaleString('en-IN')
                : price.toLocaleString('en-IN')}
            </span>
            {perNightBasePrice != null ? (
              perNightTaxAmount != null && perNightTaxAmount > 0 ? (
                <span className="text-[9px] text-gray-500 font-medium whitespace-nowrap">
                  +₹{perNightTaxAmount.toLocaleString('en-IN')} tax/night
                </span>
              ) : (
                <span className="text-[8px] text-green-600 font-bold uppercase whitespace-nowrap">
                  Incl. taxes
                </span>
              )
            ) : (
              <span className="text-[8px] text-gray-400 whitespace-nowrap">Total price</span>
            )}
          </div>
        </div>

        {/* Star Rating */}
        {rating > 0 && (
          <div className="flex items-center gap-0.5 mt-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <svg
                key={i}
                className={`w-3.5 h-3.5 ${i < Math.round(rating) ? 'text-amber-400 fill-current' : 'text-gray-200 fill-current'}`}
                viewBox="0 0 24 24"
              >
                <path d="M12 .587l3.668 7.431 8.2 1.191-5.934 5.787 1.4 8.168L12 18.896l-7.334 3.857 1.4-8.168L.132 9.209l8.2-1.191L12 .587z" />
              </svg>
            ))}
          </div>
        )}

        {/* Location — MMT blue "City | distance to landmark" */}
        <div className="flex items-center gap-1.5 text-[12px] md:text-[13px] mt-1 leading-tight min-w-0">
          <MapPin size={12} className="text-[#1e1e6e] flex-shrink-0" />
          <span className="truncate min-w-0">
            <span className="text-[#1e1e6e] font-semibold">
              {address?.split(',')[0] || city || 'Location'}
            </span>
            {city && (address?.split(',')[0] || '') !== city && (
              <span className="text-[#1e1e6e] font-semibold">, {city}</span>
            )}
            {distance && (
              <span className="text-slate-500 font-normal"> | {distance}</span>
            )}
          </span>
        </div>

        {/* Attribute pills — MMT "Couple Friendly" style (from hotel segments) */}
        {segmentPills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {segmentPills.slice(0, 3).map((seg, i) => (
              <span
                key={i}
                className="border border-gray-300 text-gray-700 text-[10.5px] font-semibold px-2 py-[3px] rounded-[4px] leading-none bg-white"
              >
                {seg}
              </span>
            ))}
          </div>
        )}

        {/* Benefit bullets — MMT green-check / dot / sparkle style */}
        <div className="flex flex-col gap-1 mt-2.5">
          {isRefundablePolicy && (
            <span className="text-[12px] text-emerald-600 font-medium flex items-center gap-1.5 leading-tight">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
              {cancellationPolicy || 'Free Cancellation'}
            </span>
          )}
          {isNonRefundablePolicy && (
            <span className="text-[12px] text-red-600 font-medium flex items-center gap-1.5 leading-tight">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
              {cancellationPolicy || 'Non-Refundable'}
            </span>
          )}
          {inclusions && inclusions.slice(0, 2).map((inc, i) => {
            const text = inc.toLowerCase();
            const getIcon = () => {
              if (text.includes('breakfast')) return <Coffee size={12} className="text-amber-600 shrink-0" />;
              if (text.includes('wifi') || text.includes('internet') || text.includes('wi-fi')) return <Wifi size={12} className="text-blue-500 shrink-0" />;
              if (text.includes('parking')) return <Car size={12} className="text-slate-500 shrink-0" />;
              if (text.includes('dinner') || text.includes('lunch') || text.includes('meal')) return <Utensils size={12} className="text-emerald-600 shrink-0" />;
              return <ThumbsUp size={12} className="text-[#1e1e6e] shrink-0" />;
            };
            return (
              <span key={i} className="text-[12px] text-gray-700 font-medium flex items-center gap-1.5 leading-tight">
                {getIcon()}
                {inc}
              </span>
            );
          })}
          {description && (
            <span className="text-[12px] text-slate-600 font-normal flex items-start gap-1.5 mt-0.5 leading-snug">
              <Sparkles size={12} className="text-amber-500 shrink-0 mt-0.5" />
              <span className="line-clamp-2">{description}</span>
            </span>
          )}
        </div>

        {/* Popular facilities — compact link into the details modal */}
        {tagsToDisplay.length > 0 && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowDetailsModal(true);
            }}
            className="mt-2 self-start text-[11.5px] font-bold text-blue-600 hover:text-blue-700 hover:underline transition-colors"
          >
            {tagsToDisplay.length} Facilities & Amenities
          </button>
        )}

        {/* Spacer */}
        <div className="flex-1" />
      </div>

      {/* ── Right pricing column ── */}
      <div className="flex-shrink-0 flex flex-col items-end px-3 pb-3 pt-1 md:p-4 md:pt-4 md:border-l border-[#1A1F4D33] md:w-[190px] md:min-w-[190px]">
        {/* Review score box — MMT style. Gated on a real rating COUNT, not just a
            score: supplier data ships a constant placeholder score with zero
            ratings for most hotels, and showing it on every card reads as broken.
            Only surface it when genuine ratings back it. */}
        {reviews > 0 && (
          <div className="hidden md:flex flex-col items-end w-full">
            <div className="flex items-center gap-1.5">
              <span className="text-[12.5px] font-bold text-[#1e1e6e]">
                {reviewLabel || getReviewLabel(reviewScore)}
              </span>
              <span
                className="text-white text-[13px] font-bold px-1.5 py-0.5 rounded-[5px] leading-none"
                style={{ backgroundColor: reviewBoxColor }}
              >
                {reviewScore}
              </span>
            </div>
            <span className="text-[11px] text-gray-500 font-medium mt-0.5">
              ({reviews.toLocaleString('en-IN')} Ratings)
            </span>
          </div>
        )}

        {/* Spacer */}
        <div className="hidden md:block flex-1" />

        {/* Pricing Block */}
        <div className="hidden md:flex flex-col items-end text-right w-full">
          {/* Deal pill */}
          {displayDiscount && (
            <span className="mb-1 border border-emerald-400 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full leading-none uppercase tracking-wide">
              {displayDiscount.includes('%') ? `${displayDiscount} Off` : `${displayDiscount} Deal`}
            </span>
          )}
          {/* Strikethrough original */}
          {perNightOriginalPrice &&
            perNightBasePrice &&
            perNightOriginalPrice > perNightBasePrice && (
              <span className="text-gray-400 text-[13px] line-through font-medium">
                ₹{perNightOriginalPrice.toLocaleString('en-IN')}
              </span>
            )}
          {/* Big per-night price */}
          <span className="text-[26px] font-black text-gray-900 leading-none">
            ₹
            {perNightBasePrice != null
              ? perNightBasePrice.toLocaleString('en-IN')
              : price.toLocaleString('en-IN')}
          </span>
          {/* Taxes line */}
          {perNightTaxAmount != null && perNightTaxAmount > 0 ? (
            <span className="text-[11px] text-gray-500 font-medium mt-1">
              + ₹{perNightTaxAmount.toLocaleString('en-IN')} taxes &amp; fees
            </span>
          ) : (
            <span className="text-[10px] text-green-600 font-bold uppercase mt-1">
              Incl. taxes &amp; fees
            </span>
          )}
          {/* Per Night label */}
          <span className="text-[11px] text-gray-500 font-semibold mt-0.5">
            {nights && nights > 0 ? 'Per Night' : 'Total stay'}
          </span>
        </div>

        {/* Compare Deals */}
        {altDeal && (
          <div className="mt-2 w-full bg-indigo-50/80 border border-indigo-200 rounded-xl p-2 flex items-center justify-between shadow-sm">
            <span className="text-[10px] text-indigo-700 font-bold">
              {altDeal.source === 'RG' ? 'RG' : 'TJ'} Alt Deal
            </span>
            <span className="text-[12px] font-black text-indigo-700">
              ₹{Math.round(altDeal.price / (nights || 1)).toLocaleString('en-IN')}/n
            </span>
          </div>
        )}

        {/* Select Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleClick();
          }}
          className="mt-2 md:mt-3 w-full h-[40px] md:h-[45px] bg-[#F22329E5] hover:bg-[#F22329] active:scale-[0.98] text-white rounded-[6px] transition-all duration-150 shadow-sm flex items-center justify-center"
        >
          <span className="font-sans font-semibold text-[17px] md:text-[20px] leading-[20px] md:leading-[24px] text-white">
            Select
          </span>
        </button>
      </div>

      {/* MakeMyTrip-style Hotel Info Modal Popup */}
      {showDetailsModal && (
        <div
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setShowDetailsModal(false);
          }}
          className="fixed inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center p-4 z-[9999] animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-150 overflow-hidden"
          >
            {/* Header */}
            <div className="flex justify-between items-start p-5 border-b border-gray-100 bg-[#FAFAFA]">
              <div>
                <h2 className="text-xl font-bold text-gray-900 leading-snug">{name}</h2>
                <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500">
                  <span className="flex items-center text-yellow-500 font-semibold">
                    <Star size={13} className="fill-current mr-0.5" />
                    <span>{rating || 5} Star</span>
                  </span>
                  <span>·</span>
                  <span className="truncate">{address || location}</span>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowDetailsModal(false);
                }}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* About description */}
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">About The Property</h3>
                <p className="text-xs text-slate-600 leading-relaxed font-normal whitespace-pre-line">
                  {description || "No property description available for this hotel."}
                </p>
              </div>

              {/* Popular Facilities categorised list */}
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">Popular Facilities</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {tagsToDisplay.map((tag, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-slate-600 font-normal">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                      <span>{tag}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Inclusions */}
              {inclusions && inclusions.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Special Inclusions</h3>
                  <div className="flex flex-col gap-1.5">
                    {inclusions.map((inc, i) => (
                      <span key={i} className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        {inc}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Check-in / Out policies */}
              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">Property Policies</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block mb-1">Check-in / Check-out</span>
                    <p className="text-slate-600">Check-in: {checkInTime || "After 2:00 PM"}</p>
                    <p className="text-slate-600">Check-out: {checkOutTime || "Before 11:00 AM"}</p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 block mb-1">Cancellation Policy</span>
                    <p className="text-slate-600">{cancellationPolicy || "Free cancellation rules depend on selected rate options."}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowDetailsModal(false);
                }}
                className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 bg-white border border-gray-200 rounded-lg shadow-sm"
              >
                Close
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowDetailsModal(false);
                  handleClick();
                }}
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
              >
                View Rooms &amp; Rates
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HotelCard;
