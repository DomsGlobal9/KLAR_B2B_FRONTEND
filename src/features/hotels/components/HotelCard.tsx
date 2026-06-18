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
  id, name, location, distance, rating, reviews, reviewScore, reviewLabel,
  price, basePrice, taxAmount = 0, taxesIncluded,
  apiPrice, originalPrice, discount, image, images = [], propertyCode, brandCode,
  city, address, amenities, allotment, cancellationPolicy, description,
  checkInTime, checkOutTime, rateComments, hotelBoards = [], hotelSegments = [],
  source, isRefundable, altDeal, correlationId, rawPayload,
  showSourceBadge = true, // default true for B2B
}) => {
  const navigate = useNavigate();
  const hasReviews = reviews > 0 || (reviewScore && reviewScore !== '0.0' && reviewScore !== '0');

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

  const tagsToDisplay = offerTags.length > 0 ? offerTags : (amenities || []);

  const discountAmount = originalPrice && originalPrice > price
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : null;

  const displayDiscount = discount || (discountAmount ? `${discountAmount}%` : null);

  return (
    <div
      onClick={handleClick}
      className="group bg-white rounded-[16px] border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer flex flex-col md:block w-full max-w-[926px] mb-4 relative md:h-[250px] mx-auto overflow-hidden"
    >
      {/* ── Image container (absolute on desktop) ── */}
      <div
        className="relative w-full aspect-[4/3] md:aspect-auto md:absolute md:top-[15px] md:left-[12.66px] md:w-[268.94px] md:h-[225px] overflow-hidden rounded-t-[16px] md:rounded-[8px] bg-gray-50 flex-shrink-0 group/carousel"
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
      </div>

      {/* ── Content container (mobile normal flow, desktop contents placeholder) ── */}
      <div className="flex-1 flex flex-col p-4 md:p-0 md:contents">
        
        {/* Hotel Name (Inter 700, 19.5px) */}
        <h3 className="text-[17px] md:absolute md:top-[15px] md:left-[297.42px] md:w-[350px] md:h-[29px] font-bold font-sans text-gray-900 leading-snug group-hover:text-blue-700 transition-colors flex items-center gap-2 md:text-[19.5px] truncate">
          {name}
          {showSourceBadge && source && (
            <span className={`text-[9px] px-1.5 py-0.5 rounded-full uppercase font-black tracking-wider border shadow-sm flex-shrink-0 ${
              source === 'RG' 
                ? 'bg-orange-50 text-orange-600 border-orange-100' 
                : 'bg-indigo-50 text-indigo-600 border-indigo-100'
            }`}>
              {source === 'RG' ? 'RG' : 'TJ'}
            </span>
          )}
        </h3>

        {/* Star Rating (Red stars) */}
        {rating > 0 && (
          <div className="flex items-center gap-0.5 mt-1 md:mt-0 md:absolute md:top-[50px] md:left-[297.42px] md:w-[62px] md:h-[14px]">
            {Array.from({ length: 5 }).map((_, i) => (
              <svg
                key={i}
                className={`w-3.5 h-3.5 ${i < Math.round(rating) ? 'text-red-500 fill-current' : 'text-gray-200 fill-current'}`}
                viewBox="0 0 24 24"
              >
                <path d="M12 .587l3.668 7.431 8.2 1.191-5.934 5.787 1.4 8.168L12 18.896l-7.334 3.857 1.4-8.168L.132 9.209l8.2-1.191L12 .587z" />
              </svg>
            ))}
          </div>
        )}

        {/* Address (Font 12.4px regular) */}
        <div className="flex items-center gap-1.5 text-gray-500 text-[11px] md:text-[12.4px] mt-1 md:mt-0 md:absolute md:top-[74px] md:left-[297.42px] md:w-[350px] md:h-[19px] leading-tight">
          <MapPin size={11} className="text-[#1e1e6e] flex-shrink-0" />
          <span className="truncate text-slate-600 font-normal">
            {address?.split(',')[0] || city || ''}
            {city ? `, ${city}` : ''}
            {distance ? ` · ${distance}` : ''}
          </span>
        </div>

        {/* Amenities / Meal Plans badges (Font 10.3px bold) */}
        {tagsToDisplay.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2 md:mt-0 md:absolute md:top-[104px] md:left-[298.06px] md:w-[350px] md:h-[25px]">
            {tagsToDisplay.slice(0, 3).map((tag, i) => (
              <span key={i} className="bg-white border border-gray-200 text-gray-700 text-[10.3px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center leading-none">
                {tag}
              </span>
            ))}
            {tagsToDisplay.length > 3 && (
              <span className="bg-white border border-gray-200 text-gray-500 text-[10.3px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center leading-none">
                +{tagsToDisplay.length - 3}
              </span>
            )}
          </div>
        )}



        {/* Facilities Bottom Bar */}
        <div className="mt-3 md:mt-0 md:absolute md:top-[176px] md:left-[298.06px] md:w-[365.7px] md:h-[33.39px] flex items-center justify-between border-[0.61px] border-slate-300 rounded-[9.71px] py-[9.11px] px-[8px] bg-slate-50 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] overflow-hidden">
          <div className="flex-1 flex items-center justify-center gap-1 text-[10px] font-bold text-slate-600 border-r-[0.61px] border-[#E5E7EB] pr-[19.42px] px-1 h-[11px] leading-none">
            <span>📋</span>
            <span className="truncate">Flexible Booking</span>
          </div>
          <div className="flex-1 flex items-center justify-center gap-1 text-[10px] font-bold text-slate-600 border-r-[0.61px] border-[#E5E7EB] pr-[19.42px] px-1 h-[11px] leading-none">
            <span>📶</span>
            <span className="truncate">Free Wi-Fi</span>
          </div>
          <div className="flex-1 flex items-center justify-center gap-1 text-[10px] font-bold text-slate-600 px-1 h-[11px] leading-none">
            <span>💳</span>
            <span className="truncate">Secure Payments</span>
          </div>
        </div>

      </div>

      {/* Right Column Container */}
      <div className="hidden md:block absolute top-0 bottom-0 right-0 w-[168px] h-[250px] border-l border-[#1A1F4D66]" />

      {/* Right Column Content */}
      <div className="p-4 md:p-0 md:contents">
        
        {/* Review rating box */}
        {hasReviews && (
          <div className="flex items-center gap-2 justify-end mt-3 md:mt-0 md:absolute md:top-[15px] md:right-[24.4px] text-right">
            <div>
              <div className="text-gray-900 font-extrabold text-[14px] leading-tight">{reviewLabel || getReviewLabel(reviewScore)}</div>
              {reviews > 0 && <div className="text-gray-400 text-[11px] mt-0.5">{reviews.toLocaleString()} reviews</div>}
            </div>
            <div className="border border-[#1e1e6e] text-[#1e1e6e] font-bold text-[15px] w-[38px] h-[38px] flex items-center justify-center rounded-lg bg-blue-50/20 flex-shrink-0">
              {reviewScore}
            </div>
          </div>
        )}

        {/* Pricing Block */}
        <div className="flex flex-col items-end mt-4 md:mt-0 md:absolute md:top-[86px] md:right-[24.4px] md:w-[124.7px] text-right">
          <span className="text-gray-500 font-bold text-[12.7px] tracking-tight mb-0.5">Avg price per night</span>
          
          <div className="flex items-baseline gap-1 justify-end flex-wrap">
            {perNightOriginalPrice && perNightOriginalPrice > perNightBasePrice && (
              <span className="text-gray-400 text-[12px] line-through font-medium mr-1">
                ₹{perNightOriginalPrice.toLocaleString()}
              </span>
            )}
            <span className="text-[23.8px] font-black text-gray-900 leading-none">
              ₹ {perNightBasePrice.toLocaleString()}
            </span>
          </div>

          <div className="mt-1.5 flex items-center justify-end gap-1 text-emerald-600 font-bold text-xs uppercase tracking-wider">
            <span className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center text-[8px] text-emerald-700 font-extrabold">✓</span>
            <span>Best Price</span>
          </div>

          {/* Nights summary under best price */}
          {nights > 1 && (
            <span className="text-blue-600 text-[11px] font-bold mt-1 block">
              Total ₹{price.toLocaleString()} for {nights} nights
            </span>
          )}
        </div>

        {/* Compare Deals (RateGain vs TripJack altDeal) */}
        {altDeal && (
          <div className="hidden md:flex absolute bottom-[80px] right-[20px] w-[200px] bg-indigo-50/80 border border-indigo-200 rounded-xl p-2 flex items-center justify-between shadow-sm">
            <span className="text-[10px] text-indigo-700 font-bold">{altDeal.source === 'RG' ? 'RG' : 'TJ'} Alt Deal</span>
            <span className="text-[12px] font-black text-indigo-700">₹{Math.round(altDeal.price / (nights || 1)).toLocaleString()}/n</span>
          </div>
        )}

        {/* Select Button */}
        <button
          onClick={(e) => { e.stopPropagation(); handleClick(); }}
          className="mt-4 md:mt-0 w-full md:absolute md:top-[183px] md:left-[776.86px] md:w-[124.72px] md:h-[45px] bg-[#F22329E5] hover:bg-[#F22329] active:scale-98 text-white rounded-[5px] p-[8.06px] gap-[8.06px] transition-all duration-150 shadow-sm flex items-center justify-center leading-none text-center"
        >
          <span className="inline-block w-[62px] h-[24px] text-center font-sans font-semibold text-[20px] leading-[24px] text-white">Select</span>
        </button>

      </div>
    </div>
  );
};

export default HotelCard;
