import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Star, Clock, Tag, ShieldCheck, AlertTriangle } from 'lucide-react';
import { formatHotelImageUrl } from '@/utils/hotelUtils';
interface HotelCardProps {
  id: string;
  name: string;
  location: string;
  distance: string;
  rating: number;
  reviews: number;
  reviewScore: string;
  reviewLabel: string;
  price: number;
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
  checkInTime?: string | null;
  checkOutTime?: string | null;
  rateComments?: string | null;
}

const HotelCard: React.FC<HotelCardProps> = ({
  id, name, location, distance, rating, reviews, reviewScore, reviewLabel,
  price, originalPrice, discount, image, images = [], propertyCode, brandCode,
  city, address, amenities, allotment, cancellationPolicy, description,
  checkInTime, checkOutTime, rateComments,
}) => {
  const navigate = useNavigate();
  const [imgSrc, setImgSrc] = React.useState<string | null>(formatHotelImageUrl(image));

  React.useEffect(() => { setImgSrc(formatHotelImageUrl(image)); }, [id, image]);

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
    };
    saveToRecent(hotel, params);
    navigate(`/hotels/${id}`, {
      state: {
        hotel,
        searchParams: params,
      },
    });
  };

  // Determine if cancellation is free or non-refundable
  const isNonRefundable = cancellationPolicy?.toUpperCase().includes('NFR') ||
    cancellationPolicy?.toUpperCase().includes('NON-REFUNDABLE');
  const isFreeCancel = !isNonRefundable && !!cancellationPolicy;

  // Parse offers from rateComments / amenities
  const offerTags: string[] = [];
  if (rateComments) {
    if (rateComments.toLowerCase().includes('long stay')) offerTags.push('Long Stay Discount');
    if (rateComments.toLowerCase().includes('special')) offerTags.push('Special Offer');
    if (rateComments.toLowerCase().includes('early')) offerTags.push('Early Bird Deal');
  }
  if (amenities?.some(a => a.toLowerCase().includes('breakfast'))) offerTags.push('Breakfast Included');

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
      <div className="relative md:w-[280px] w-full md:min-h-full min-h-[200px] flex-shrink-0">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={name}
            onError={() => setImgSrc(null)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full min-h-[200px] bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
            <span className="text-gray-400 text-sm font-medium">No Image Available</span>
          </div>
        )}

        {/* Discount Badge */}
        {displayDiscount && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-[13px] font-black px-2.5 py-1 rounded-lg shadow-md">
            {displayDiscount.includes('%') ? displayDiscount : `${displayDiscount}% OFF`}
          </div>
        )}

        {/* Allotment Warning */}
        {allotment && allotment <= 3 && (
          <div className="absolute bottom-3 left-3 bg-amber-500 text-white text-[11px] font-bold px-2 py-1 rounded-md flex items-center gap-1">
            <AlertTriangle size={11} />
            Only {allotment} left!
          </div>
        )}
      </div>

      {/* ── Main Content ── */}
      <div className="flex-1 flex flex-col md:flex-row p-4 md:p-5 gap-4">

        {/* ── Left: Info ── */}
        <div className="flex-1 flex flex-col gap-2">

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
              <span className="text-gray-400 text-[12px] ml-1">{rating}-star hotel</span>
            </div>
          )}

          {/* Hotel Name */}
          <h3 className="text-[18px] font-extrabold text-gray-900 leading-snug group-hover:text-blue-700 transition-colors">
            {name}
          </h3>

          {/* Location */}
          <div className="flex items-start gap-1.5 text-gray-500 text-[13px]">
            <MapPin size={13} className="flex-shrink-0 mt-0.5" />
            <span className="line-clamp-1">
              {address?.split(',')[0] || city || location}
              {city ? `, ${city}` : ''}
              {distance ? ` · ${distance}` : ''}
            </span>
          </div>

          {/* Check-in / out times */}
          {(checkInTime || checkOutTime) && (
            <div className="flex items-center gap-3 text-[12px] text-gray-500">
              <Clock size={12} />
              {checkInTime && <span>Check-in: <strong className="text-gray-700">{checkInTime}</strong></span>}
              {checkOutTime && <span>Check-out: <strong className="text-gray-700">{checkOutTime}</strong></span>}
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

          {/* Cancellation Policy */}
          <div className="mt-auto flex items-start gap-1.5">
            {cancellationPolicy ? (
              <div className={`flex items-center gap-1.5 text-[12px] font-semibold ${isNonRefundable ? 'text-red-600' : 'text-emerald-600'}`}>
                <ShieldCheck size={13} className="flex-shrink-0" />
                <span>{cancellationPolicy}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-emerald-600">
                <ShieldCheck size={13} />
                <span>Free Cancellation Available</span>
              </div>
            )}
          </div>
        </div>

        {/* ── Right: Price & Review ── */}
        <div className="flex flex-col items-end justify-between md:w-[200px] md:border-l md:border-gray-100 md:pl-4 gap-3">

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
            {originalPrice && originalPrice > price && (
              <span className="text-gray-400 text-[14px] line-through font-medium">
                ₹{originalPrice.toLocaleString()}
              </span>
            )}

            {/* Main price */}
            <div className="flex items-baseline gap-1">
              <span className="text-[28px] font-black text-gray-900 leading-none">
                ₹{price.toLocaleString()}
              </span>
            </div>

            <span className="text-gray-400 text-[11px] font-medium leading-tight text-right">
              per night · taxes & fees may apply
              <br />
              <span className="text-[9px] italic">*collected on website if not included</span>
            </span>

            {/* Book CTA */}
            <button
              onClick={(e) => { e.stopPropagation(); handleClick(); }}
              className="mt-2 w-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-[13px] font-bold px-4 py-2.5 rounded-xl transition-all duration-150 shadow-sm"
            >
              View Deal
            </button>

            {isFreeCancel && (
              <span className="text-emerald-600 text-[11px] font-semibold text-center w-full">
                ✓ Free cancellation
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelCard;
