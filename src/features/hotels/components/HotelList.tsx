import { useRef, useCallback } from 'react';
import HotelCard from './HotelCard';
import type { Hotel } from '../types/hotelTypes';

interface HotelListProps {
  hotels?: Hotel[];
  isLoading?: boolean;
  currentPage?: number;
  totalRecords?: number;
  onPageChange?: (page: number) => void;
}

// Map API Hotel data to HotelCard props
const mapHotelToCardProps = (hotel: Hotel, index: number) => {
  return {
    id: hotel.id || `hotel-${index}`,
    name: hotel.name || 'API DATA IS NOT COMING',
    location: hotel.city && hotel.address ? `${hotel.address}, ${hotel.city}` : hotel.address || hotel.city || 'API DATA IS NOT COMING',
    distance: hotel.distance || '',
    rating: hotel.starRating || hotel.rating || 0,
    reviews: hotel.reviews || 0,
    reviewScore: hotel.reviewScore?.toString() || '0.0',
    reviewLabel: hotel.reviewLabel || '',
    price: hotel.price || 0,
    originalPrice: hotel.originalPrice ?? null,
    discount: hotel.discount ?? null,
    image: hotel.images?.[0] ?? '',
    images: hotel.images || [],
    allotment: hotel.allotment ?? null,
    propertyCode: hotel.propertyCode ?? null,
    brandCode: hotel.brandCode ?? null,
    city: hotel.city ?? null,
    address: hotel.address ?? null,
    amenities: hotel.amenities ?? null,
    cancellationPolicy: hotel.cancellationPolicy ?? null,
    description: hotel.description ?? null,
    checkInTime: hotel.checkInTime ?? null,
    checkOutTime: hotel.checkOutTime ?? null,
    rateComments: hotel.rateComments ?? null,
    hotelBoards: hotel.hotelBoards || [],
    hotelSegments: hotel.hotelSegments || [],
  };
};

const SkeletonHotelCard = () => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 animate-pulse flex flex-col md:flex-row w-full mb-4 md:h-[220px]">
    {/* Image Skeleton */}
    <div className="md:w-[280px] w-full h-[200px] md:h-[188px] bg-gray-200 rounded-lg flex-shrink-0" />
    
    {/* Content Skeleton */}
    <div className="md:pl-5 py-4 md:py-0 flex-1 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-2">
          <div className="h-5 bg-gray-200 rounded w-2/3"></div>
          <div className="h-8 bg-gray-200 rounded w-10"></div>
        </div>
        <div className="h-3 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="flex space-x-1 mb-6 mt-1">
          <div className="h-3 bg-gray-200 rounded w-4"></div>
          <div className="h-3 bg-gray-200 rounded w-4"></div>
          <div className="h-3 bg-gray-200 rounded w-4"></div>
        </div>
        <div className="space-y-2">
          <div className="h-2 bg-gray-200 rounded w-4/5"></div>
          <div className="h-2 bg-gray-200 rounded w-3/4"></div>
        </div>
      </div>
      
      {/* Bottom Row Skeleton */}
      <div className="flex justify-between items-end mt-4">
        <div className="h-3 bg-gray-200 rounded w-24"></div>
        <div className="flex flex-col items-end gap-2">
          <div className="h-4 bg-gray-200 rounded w-16"></div>
          <div className="h-9 bg-gray-200 rounded w-24"></div>
        </div>
      </div>
    </div>
  </div>
);

const HotelList = ({
  hotels,
  isLoading = false,
  currentPage = 1,
  totalRecords = 0,
  onPageChange,
}: HotelListProps) => {
  const observer = useRef<IntersectionObserver | null>(null);

  const lastHotelElementRef = useCallback(
    (node: HTMLDivElement) => {
      if (isLoading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0]!.isIntersecting && hotels && hotels.length < totalRecords) {
          onPageChange?.(currentPage + 1);
        }
      });

      if (node) observer.current.observe(node);
    },
    [isLoading, hotels, totalRecords, currentPage, onPageChange]
  );

  if (isLoading && currentPage === 1) {
    return (
      <div className="w-full">
        <div className="mb-4">
          <div className="h-4 bg-gray-200 rounded w-48 animate-pulse mb-6 hidden md:block" />
        </div>
        {[...Array(5)].map((_, i) => (
          <SkeletonHotelCard key={i} />
        ))}
      </div>
    );
  }

  if (!hotels || hotels.length === 0) {
    return (
      <div className="w-full bg-white p-8 rounded-lg shadow-sm text-center">
        <p className="text-gray-600 text-lg">No hotels found matching your criteria.</p>
        <p className="text-gray-500 text-sm mt-2">Try adjusting your search parameters.</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {hotels.map((hotel, index) => (
        <HotelCard key={`${hotel.id}-${index}`} {...mapHotelToCardProps(hotel, index)} />
      ))}

      {/* Intersection Observer Target */}
      {hotels.length < totalRecords && (
        <div ref={lastHotelElementRef} className="flex justify-center mt-8 mb-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      )}
    </div>
  );
};

export default HotelList;
