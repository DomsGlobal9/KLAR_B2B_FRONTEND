import React from 'react';
import { FaHeart, FaCheck } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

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
  id,
  name,
  location,
  distance,
  rating,
  reviews,
  reviewScore,
  reviewLabel,
  price,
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
}) => {
  const navigate = useNavigate();
  const [imgSrc, setImgSrc] = React.useState<string | null>(image);

  // Reset image state when id changes
  React.useEffect(() => {
    setImgSrc(image);
  }, [id, image]);

  const handleImageError = () => {
    // If the image URL is broken, clear it to show our "API DATA IS NOT COMING" fallback UI
    setImgSrc(null);
  };

  const handleClick = () => {
    const searchParams = sessionStorage.getItem('hotelSearchParams');
    navigate(`/hotels/${id}`, {
      state: {
        hotel: {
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
        },
        searchParams: searchParams ? JSON.parse(searchParams) : null,
      },
    });
  };

  return (
    <div
      className="bg-white rounded-[14px] shadow-sm border border-gray-200 mb-6 flex flex-col md:flex-row overflow-hidden hover:shadow-md transition-shadow cursor-pointer group md:w-[891px] md:h-[203px]"
      onClick={handleClick}
    >
      {/* Left: Image Container (288x201) */}
      <div className="relative w-full md:w-[288px] h-full m-[1px] rounded-l-[13px] flex-shrink-0 bg-gray-100 overflow-hidden">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={name}
            className="w-full h-full object-cover"
            onError={handleImageError}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 text-gray-300 text-[10px] text-center p-4">
            <span className="mb-2 uppercase tracking-wider">Property Photo</span>
            <span className="text-[10px] font-bold">API DATA IS NOT COMING</span>
          </div>
        )}

        {/* Wishlist Heart */}
        <div className="absolute top-3 right-3 text-white drop-shadow-lg hover:text-red-500 transition-colors">
          <FaHeart size={20} className="stroke-black stroke-1" />
        </div>
      </div>

      {/* Right: Main Content Area */}
      <div className="flex-grow flex flex-col md:flex-row p-4 md:p-5 pr-6">

        {/* Middle: Info Column */}
        <div className="flex-grow flex flex-col justify-start">
          <h3
            className="text-[20px] font-[800] text-[#1a1a1a] leading-[25px] tracking-[0px] mb-0.5 relative top-[-2px] md:w-[219px]"
            style={{ fontFamily: "'M PLUS 1p', sans-serif" }}
          >
            {name}
          </h3>

          <div className="text-[#5e6d77] text-[15px] font-medium leading-tight mb-0.5">
            {address?.split(',')[0] || city || 'API DATA IS NOT COMING'}{city ? `, ${city}` : ''}
          </div>

          {distance && (
            <div className="text-[#5e6d77] text-[14px] font-medium mb-2.5">
              {distance}
            </div>
          )}

          {/* Amenities Dot Separated */}
          {amenities && amenities.length > 0 ? (
            <div className="text-[#5e6d77] text-[14px] font-medium mb-4 flex items-center gap-1.5 flex-wrap">
              {amenities.slice(0, 3).map((amt, i) => (
                <React.Fragment key={i}>
                  <span className="capitalize">{amt.toLowerCase()}</span>
                  {i < Math.min(amenities.length, 3) - 1 && <span className="text-gray-300 font-bold px-0.5">·</span>}
                </React.Fragment>
              ))}
            </div>
          ) : (
            <div className="mb-4 h-5"></div>
          )}

          {/* Value Props & Status - ALL API DRIVEN */}
          <div className="mt-auto space-y-1.5">
            {cancellationPolicy && (
              <div className="flex items-center text-[#008009] text-[14px] font-bold">
                <FaCheck className="mr-2 text-[12px]" />
                <span>{cancellationPolicy}</span>
              </div>
            )}
            <div className="flex items-center text-[#008009] text-[14px] font-bold">
              <FaCheck className="mr-2 text-[12px]" />
              <span>Reserve now, pay later</span>
            </div>
            {allotment && allotment > 0 && (
              <div className="text-[#d93025] text-[13px] font-bold mt-1.5">
                We have {allotment} left at this price
              </div>
            )}

            {/* Check-in/out & Instructions Preview */}
            <div className="flex flex-col gap-1 mt-2">
              {(checkInTime || checkOutTime) && (
                <div className="text-[#5e6d77] text-[12px] font-medium flex gap-3">
                  {checkInTime && <span>Check-in: <span className="text-[#1a1a1a] font-bold">{checkInTime}</span></span>}
                  {checkOutTime && <span>Check-out: <span className="text-[#1a1a1a] font-bold">{checkOutTime}</span></span>}
                </div>
              )}
              {rateComments && (
                <div className="text-[#5e6d77] text-[11px] font-medium italic line-clamp-1 border-l-2 border-gray-200 pl-2 mt-1">
                  {rateComments}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Review & Price Column */}
        <div className="w-full md:w-[220px] flex flex-col items-end justify-between mt-4 md:mt-0">
          {/* Review Block - Only show if reviewScore exists */}
          {reviewScore && Number(reviewScore) > 0 ? (
            <div className="flex items-center gap-2.5">
              <div className="text-right">
                {reviewLabel && <div className="text-[#1a1a1a] font-black text-[15px] leading-none">{reviewLabel}</div>}
                <div className="text-[#5e6d77] text-[13px] font-medium mt-1">{reviews.toLocaleString()} reviews</div>
              </div>
              <div className="bg-[#1e3d7d] text-white font-black text-[16px] w-[38px] h-[38px] flex items-center justify-center rounded-[8px]">
                {reviewScore}
              </div>
            </div>
          ) : (
            <div className="h-10"></div>
          )}

          {/* Price Block */}
          <div className="text-right mt-auto">
            <div className="flex flex-col items-end">
              {discount && (
                <div className="bg-[#008a1c] text-white text-[12px] font-black px-2 py-0.5 rounded-[4px] mb-1.5 uppercase">
                  {discount.includes('%') ? discount : `${discount}% off`}
                </div>
              )}
              {originalPrice && originalPrice > price && (
                <span className="text-[#5e6d77] text-[15px] line-through font-medium leading-none mb-1">
                  ₹ {originalPrice.toLocaleString()}
                </span>
              )}
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-[#1a1a1a] tracking-tight">
                  ₹ {price.toLocaleString()}
                </span>
              </div>
              <span className="text-[13px] text-[#5e6d77] font-medium mt-1">
                includes taxes & fees
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default HotelCard;
