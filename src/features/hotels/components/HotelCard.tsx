import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Star, Clock, Tag, ShieldCheck, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatHotelImageUrl, calculateNights, encodeRoomsToUrl } from '@/utils/hotelUtils';
interface HotelCardProps {
  id: string;
  name: string;
  location: string;
  distance: string;
  rating: number;
  reviews: number;
  reviewScore: string;
  reviewLabel: string;
  price: number;              // Total stay price
  basePrice?: number;         // Base net price excl. taxes — use for per-night display
  taxAmount?: number;         // Taxes on top of base (0 if included)
  taxesIncluded?: boolean;    // true = all taxes included in price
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
  source?: "RG" | "TJ" | undefined;
  isRefundable?: boolean;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  rateComments?: string | null;
  hotelBoards?: string[];
  hotelSegments?: string[];
  altDeal?: { source: string; price: number };
  correlationId?: string;
  rawPayload?: any;
  showSourceBadge?: boolean;  // B2B = true (default), B2C = false
}

const HotelCard: React.FC<HotelCardProps> = ({
  id, name, location, distance, rating, reviews, reviewScore, reviewLabel,
  price, basePrice, taxAmount = 0, taxesIncluded,
  apiPrice, originalPrice, discount, image, images = [], propertyCode, brandCode,
  city, address, amenities, allotment, cancellationPolicy, description,
  checkInTime, checkOutTime, rateComments, hotelBoards = [], hotelSegments = [],
  source, isRefundable, altDeal, correlationId, rawPayload,
  showSourceBadge = true, // default true for B2B
}) => {
  const navigate = useNavigate();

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
  const effectiveTaxAmount = taxAmount ?? 0;
  const effectiveTaxesIncluded = taxesIncluded ?? (effectiveTaxAmount === 0);

  const perNightBasePrice = React.useMemo(() => {
    const n = nights || 1;
    return Math.round(effectiveBasePrice / n);
  }, [effectiveBasePrice, nights]);

  // total per night (base + tax) for showing "total incl. taxes" line
  const perNightTotal = React.useMemo(() => {
    const n = nights || 1;
    return Math.round(price / n);
  }, [price, nights]);

  const perNightTaxAmount = React.useMemo(() => {
    const n = nights || 1;
    return Math.round(effectiveTaxAmount / n);
  }, [effectiveTaxAmount, nights]);

  // Legacy — kept for backward compat with altDeal calculation
  const perNightPrice = perNightBasePrice;
  // ───────────────────────────────────────────────────────────────────

  const perNightOriginalPrice = React.useMemo(() => {
    return originalPrice ? Math.round(originalPrice / (nights || 1)) : null;
  }, [originalPrice, nights]);

  const allImages = React.useMemo(() => {
    const fallbackList = ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80'];
    if (images && images.length > 0) return images;
    if (image) return [image];
    return fallbackList;
  }, [image, images]);

  const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
  const [isHovered, setIsHovered] = React.useState(false);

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
    try {
      const recentHotels = JSON.parse(localStorage.getItem('recentHotels') || '[]');
      const newEntry = {
        id: hotelData.id,
        name: hotelData.name,
        location: hotelData.city || hotelData.address || hotelData.location || 'Unknown',
        rating: hotelData.rating || hotelData.starRating || 0,
        reviews: hotelData.reviewCount || hotelData.reviews || 0,
        price: hotelData.minPrice || hotelData.price || 0,
        image: (hotelData.images && hotelData.images[0]) || hotelData.image || 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg',
        searchParams: searchParams,
        hotel: hotelData
      };
      const filtered = recentHotels.filter((h: any) => h.id !== hotelData.id);
      const updated = [newEntry, ...filtered].slice(0, 10);
      localStorage.setItem('recentHotels', JSON.stringify(updated));
    } catch (e) {
      console.error('Error in saveToRecent:', e);
    }
  };

  const handleClick = () => {
    const searchParamsStr = sessionStorage.getItem('hotelSearchParams');
    const params = searchParamsStr ? JSON.parse(searchParamsStr) : null;
    const hotel = {
      id, name, location, city, address, rating, images, amenities,
      propertyCode, brandCode, price, reviewScore, reviewLabel, reviews,
      allotment, cancellationPolicy, description, checkInTime, checkOutTime, rateComments,
      hotelBoards, hotelSegments, source, isRefundable, altDeal,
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

  // Determine if cancellation is free or non-refundable
  const isNonRefundable = cancellationPolicy?.toUpperCase().includes('NFR') ||
    cancellationPolicy?.toUpperCase().includes('NON-REFUNDABLE');

  // Combine RateGain Meal Plans & Segments into dynamic UI Tags
  const offerTags: string[] = [...hotelBoards].filter(b => typeof b === 'string');
  hotelSegments.forEach(seg => {
    if (typeof seg === 'string' && seg.toLowerCase() !== 'hotel' && !offerTags.includes(seg)) {
      offerTags.push(seg);
    }
  });

  const discountAmount = originalPrice && originalPrice > price
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : null;

  const displayDiscount = discount || (discountAmount ? `${discountAmount}%` : null);

  return (
    <div
      onClick={handleClick}
      className="group bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col md:flex-row w-full mb-4"
      style={{ minHeight: '220px' }}
    >
      {/* ── Image ── */}
      <div
        className="relative md:w-[280px] w-full aspect-[4/3] md:aspect-auto md:min-h-full flex-shrink-0 group/carousel bg-gray-50 overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {allImages.length > 0 ? (
          <>
            {allImages.slice(0, 5).map((imgUrl, idx) => (
              <img
                key={idx}
                src={formatHotelImageUrl(imgUrl)}
                alt={`${name} - view ${idx + 1}`}
                loading={idx === 0 ? "lazy" : "eager"}
                className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-500 ease-in-out z-10 group-hover:scale-105 ${idx === currentImageIndex ? 'opacity-100' : 'opacity-0'
                  }`}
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
                {/* Dots */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex space-x-1.5 opacity-100 md:opacity-0 md:group-hover/carousel:opacity-100 transition-opacity z-20">
                  {allImages.slice(0, 5).map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-1.5 rounded-full transition-all shadow-sm z-30 ${idx === currentImageIndex ? 'w-3 bg-white' : 'w-1.5 bg-white/60'
                        }`}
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
              <svg className="w-12 h-12 mb-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <span className="text-gray-500 text-[10px] font-bold uppercase tracking-widest"></span>
            </div>
          </div>
        )}

        {/* Discount Badge */}
        {displayDiscount && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-[13px] font-black px-2.5 py-1 rounded-lg shadow-md">
            {displayDiscount.includes('%') ? displayDiscount : `${displayDiscount}% OFF`}
          </div>
        )}

        {/* Source Badge on image removed as it's now next to the name */}

        {/* Allotment Warning */}
        {allotment && allotment > 0 && allotment <= 3 && (
          <div className="absolute bottom-3 left-3 bg-amber-500 text-white text-[11px] font-bold px-2 py-1 rounded-md flex items-center gap-1">
            <AlertTriangle size={11} />
            Only {allotment} left!
          </div>
        )}
      </div>

      {/* ── Main Content ── */}
      <div className="flex-1 flex flex-row p-3 md:p-5 gap-3 md:gap-4">

        {/* ── Left: Info ── */}
        <div className="flex-1 flex flex-col gap-1.5 md:gap-2 min-w-0">

          {/* Star Rating */}
          {rating > 0 && (
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={13}
                  className={i < Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'}
                />
              ))}
              <span className="text-gray-400 text-[12px] ml-1"></span>
            </div>
          )}

          <h3 className="text-[15px] md:text-[18px] font-extrabold text-gray-900 leading-snug group-hover:text-blue-700 transition-colors flex items-center gap-2 flex-wrap">
            {name}
            {/* Source badge: only shown in B2B (showSourceBadge=true). Hidden in B2C. */}
            {showSourceBadge && source && (
              <span className={`text-[9px] px-1.5 py-0.5 rounded-full uppercase font-black tracking-wider border shadow-sm ${
                source === 'RG' 
                  ? 'bg-orange-50 text-orange-600 border-orange-100' 
                  : 'bg-indigo-50 text-indigo-600 border-indigo-100'
              }`}>
                {source === 'RG' ? 'RateGain' : 'TripJack'}
              </span>
            )}
          </h3>

          {/* Location */}
          <div className="flex items-start gap-1.5 text-gray-500 text-[11px] md:text-[13px] leading-snug">
            <MapPin size={11} className="flex-shrink-0 md:w-[13px] md:h-[13px]" />
            <span className="line-clamp-1">
              {address?.split(',')[0] || city || ''}
              {city ? `, ${city}` : ''}
              {distance ? ` · ${distance}` : ''}
            </span>
          </div>

          {/* Check-in / out times */}
          {(checkInTime || checkOutTime) && (
            <div className="flex flex-col lg:flex-row lg:items-center gap-1 md:gap-3 text-[10px] md:text-[12px] text-gray-500">
              {checkInTime && <span className="flex items-center gap-1"><Clock size={10} /> In: <strong className="text-gray-700">{checkInTime}</strong></span>}
              {checkOutTime && <span className="flex items-center gap-1"><Clock size={10} /> Out: <strong className="text-gray-700">{checkOutTime}</strong></span>}
            </div>
          )}

          {/* Offer Tags */}
          {offerTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-1">
              {offerTags.map((tag, i) => (
                <span key={i} className="flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-100 text-[11px] font-semibold px-2 py-0.5 rounded-full">
                  <Tag size={9} />
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Cancellation Policy / Availability */}
          <div className="mt-auto flex flex-wrap items-center gap-2">
            {cancellationPolicy ? (
              <div className={`flex items-center gap-1.5 text-[10px] md:text-[12px] font-semibold ${isNonRefundable ? 'text-red-600' : 'text-emerald-600'}`}>
                <ShieldCheck size={11} className="flex-shrink-0 md:w-[13px] md:h-[13px]" />
                <span>{cancellationPolicy}</span>
              </div>
            ) : isRefundable !== undefined ? (
              <div className={`flex items-center gap-1.5 text-[10px] md:text-[12px] font-semibold px-2 py-0.5 rounded-full ${isRefundable ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                <ShieldCheck size={11} className="flex-shrink-0" />
                <span>{isRefundable ? 'Free Cancellation' : 'Non-Refundable'}</span>
              </div>
            ) : null}
          </div>

        </div>

        {/* ── Right: Price & Review ── */}
        <div className="flex flex-col items-end justify-between w-[125px] md:w-[200px] flex-shrink-0 md:border-l md:border-gray-100 md:pl-4 gap-2 md:gap-3">

          {/* Review Score */}
          {reviewScore && Number(reviewScore) > 0 ? (
            <div className="flex items-center gap-2 w-full justify-end">
              <div className="text-right">
                {reviewLabel && <div className="text-gray-800 font-bold text-[14px] leading-none">{reviewLabel}</div>}
                <div className="text-gray-400 text-[12px] mt-0.5">{reviews.toLocaleString()} reviews</div>
              </div>
              <div
                className="text-white font-black text-[15px] w-[38px] h-[38px] flex items-center justify-center rounded-lg flex-shrink-0"
                style={{ background: Number(reviewScore) >= 8 ? '#1b5e20' : Number(reviewScore) >= 6 ? '#e65100' : '#c62828' }}
              >
                {reviewScore}
              </div>
            </div>
          ) : (
            <div />
          )}

          {/* Price Block */}
          <div className="flex flex-col items-end gap-1 mt-auto">

            {/* Savings callout */}
            {originalPrice && originalPrice > price && (
              <div className="text-emerald-600 text-[12px] font-bold bg-emerald-50 rounded-md px-2 py-0.5">
                Save ₹{(originalPrice - price).toLocaleString()}
              </div>
            )}

            {/* Striking original price */}
            {perNightOriginalPrice && perNightOriginalPrice > perNightBasePrice && (
              <span className="text-gray-400 text-[14px] line-through font-medium">
                ₹{perNightOriginalPrice.toLocaleString()}
              </span>
            )}

            {/* ── Main Price (MMT-style) ───────────────────────────── */}
            {perNightBasePrice > 0 ? (
              <>
                {/* Base price per night — prominent */}
                <div className="flex items-baseline gap-0.5 md:gap-1">
                  <span className="text-[18px] md:text-[28px] font-black text-gray-900 leading-none">
                    ₹{perNightBasePrice.toLocaleString()}
                  </span>
                  <span className="text-gray-500 text-[9px] md:text-[12px] font-bold">/ night</span>
                </div>

                {/* Tax line — like MMT: either "Incl. taxes" or "+ ₹X taxes" */}
                {effectiveTaxesIncluded ? (
                  <span className="text-[10px] md:text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    Incl. all taxes
                  </span>
                ) : perNightTaxAmount > 0 ? (
                  <span className="text-[10px] md:text-[11px] font-bold text-blue-600">
                    + ₹{perNightTaxAmount.toLocaleString()} taxes &amp; fees
                  </span>
                ) : (
                  <span className="text-[10px] text-gray-400 font-medium">taxes may apply</span>
                )}

                {/* Total stay summary */}
                <div className="flex flex-col items-end">
                  {nights > 1 && (
                    <span className="text-blue-600 text-[11px] font-bold">
                      Total ₹{price.toLocaleString()} · {nights} night{nights > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-end justify-end h-full">
                <span className="text-[16px] font-bold text-gray-400">Price Unavailable</span>
              </div>
            )}

            {/* Compare Deals Section */}
            {altDeal && (
              <div className="mt-2 w-full bg-indigo-50/80 border border-indigo-200 rounded-xl p-2.5 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
                <div className="flex flex-col">
                  <div className="flex items-center gap-1 mb-0.5">
                    <ShieldCheck size={10} className="text-indigo-600" />
                    <span className="text-[10px] text-indigo-600 font-black uppercase tracking-wider">Alt Deal Found</span>
                  </div>
                  <span className="text-[11px] text-gray-700 font-bold">{altDeal.source === 'RG' ? 'RateGain' : 'TripJack'}</span>
                </div>
                <div className="text-right">
                  <span className="text-[14px] font-black text-indigo-700">₹{Math.round(altDeal.price / nights).toLocaleString()}</span>
                  <span className="text-[9px] text-indigo-400 font-bold ml-1">/ night</span>
                </div>
              </div>
            )}

            <button
              onClick={(e) => { e.stopPropagation(); handleClick(); }}
              className="mt-1 md:mt-2 w-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-[11px] md:text-[13px] font-bold px-3 py-2 md:py-2.5 rounded-lg md:rounded-xl transition-all duration-150 shadow-sm whitespace-nowrap"
            >
              View Deal
            </button>

          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelCard;
