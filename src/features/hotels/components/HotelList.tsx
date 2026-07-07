import { useRef, useCallback, useEffect, useState } from 'react';
import HotelCard from './HotelCard';
import type { Hotel } from '../types/hotelTypes';

interface HotelListProps {
  hotels?: Hotel[];
  isLoading?: boolean;
  isFetchingMore?: boolean;
  currentPage?: number;
  totalRecords?: number;
  unfilteredCount?: number; // Added to correctly handle infinite scroll comparison
  onPageChange?: (page: number) => void;
}

const mapHotelToCardProps = (hotel: Hotel, index: number) => {
  return {
    id: hotel.id || `hotel-${index}`,
    name: hotel.name || 'Unnamed Property',
    location:
      hotel.city && hotel.address
        ? `${hotel.address}, ${hotel.city}`
        : hotel.address || hotel.city || 'Location details unavailable',
    distance: hotel.distance || '',
    rating: hotel.starRating || hotel.rating || 0,
    reviews: hotel.reviews || 0,
    reviewScore: hotel.reviewScore?.toString() || '0.0',
    reviewLabel: hotel.reviewLabel || '',
    price: hotel.price || 0,
    apiPrice: (hotel as any).apiPrice || hotel.price || 0,
    // ── New pricing fields for MMT-style display ────────────────────────
    basePrice: hotel.basePrice ?? hotel.price ?? 0,
    taxAmount: hotel.taxAmount ?? 0,
    taxesIncluded: hotel.taxesIncluded ?? (hotel.taxAmount === 0 || hotel.taxAmount == null),
    // ─────────────────────────────────────────────────────────────────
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
    source: hotel.source,
    altDeal: hotel.altDeal,
    isRefundable: hotel.isRefundable,
    inclusions: hotel.inclusions || [],
    correlationId: (hotel as any).correlationId || '',
    rawPayload: (hotel as any).rawPayload || null,
  };
};

const SkeletonHotelCard = () => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 animate-pulse flex flex-col md:flex-row w-full mb-6 min-h-[220px]">
    {/* Image Skeleton */}
    <div className="md:w-[280px] w-full h-[200px] md:h-auto bg-gray-200 rounded-xl flex-shrink-0" />

    {/* Content Skeleton */}
    <div className="md:pl-6 py-4 md:py-1 flex-1 flex flex-col justify-between">
      <div className="space-y-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="h-6 bg-gray-200 rounded-md w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded-md w-1/2"></div>
          </div>
          <div className="h-8 bg-gray-200 rounded-lg w-12 ml-4"></div>
        </div>

        {/* Star Rating Skeleton */}
        <div className="flex gap-1">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-4 w-4 bg-gray-200 rounded-full" />
          ))}
        </div>

        {/* Feature Tags Skeleton */}
        <div className="flex flex-wrap gap-2 mt-4">
          <div className="h-6 bg-gray-100 rounded-full w-24"></div>
          <div className="h-6 bg-gray-100 rounded-full w-32"></div>
          <div className="h-6 bg-gray-100 rounded-full w-20"></div>
        </div>
      </div>

      {/* Bottom Row Skeleton */}
      <div className="flex justify-between items-end mt-6 pt-4 border-t border-gray-50">
        <div className="space-y-2">
          <div className="h-3 bg-gray-100 rounded w-32"></div>
          <div className="h-3 bg-gray-100 rounded w-28"></div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="h-4 bg-gray-200 rounded w-20"></div>
          <div className="h-10 bg-blue-100/50 rounded-xl w-32"></div>
        </div>
      </div>
    </div>
  </div>
);

const HotelList = ({
  hotels,
  isLoading = false,
  isFetchingMore = false,
  currentPage = 1,
  totalRecords = 0,
  unfilteredCount,
  onPageChange,
}: HotelListProps) => {
  const observer = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    return () => {
      if (observer.current) observer.current.disconnect();
    };
  }, []);
  const lastFetchTimeRef = useRef<number>(0);
  const isFetchingMoreRef = useRef(isFetchingMore);

  const [renderedCount, setRenderedCount] = useState(15);
  const renderedCountRef = useRef(15);

  useEffect(() => {
    isFetchingMoreRef.current = isFetchingMore;
  }, [isFetchingMore]);

  // Reset rendered count when hotels array completely changes (new search)
  useEffect(() => {
    setRenderedCount(15);
    renderedCountRef.current = 15;
  }, [hotels?.[0]?.id]);

  // Guard: don't trigger pagination on initial mount — only after user starts scrolling
  const hasScrolledRef = useRef<boolean>(false);

  const lastHotelElementRef = useCallback(
    (node: HTMLDivElement) => {
      if (isLoading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver(
        (entries) => {
          const currentLoadedCount = unfilteredCount || hotels?.length || 0;

          // Only paginate if user has scrolled at least once (prevents mount-time auto-fetch)
          if (!hasScrolledRef.current) {
            hasScrolledRef.current = true;
            return; // Skip the first intersection (mount)
          }

          // Throttling: only allow one trigger every 400ms
          const now = Date.now();
          if (
            entries[0]!.isIntersecting &&
            !isFetchingMoreRef.current &&
            hotels &&
            now - lastFetchTimeRef.current > 400
          ) {
            lastFetchTimeRef.current = now;

            // 1. If we have more hotels in memory that aren't rendered yet, render them
            if (renderedCountRef.current < hotels.length) {
              const nextCount = renderedCountRef.current + 15;
              setRenderedCount(nextCount);
              renderedCountRef.current = nextCount;
            } 
            // 2. Otherwise, if we haven't hit the API total, fetch the next page from API
            else if (currentLoadedCount < totalRecords) {
              onPageChange?.(currentPage + 1);
            }
          }
        },
        {
          rootMargin: '600px', // Load next chunk when within 600px of the bottom for seamless scrolling
        },
      );

      if (node) observer.current.observe(node);
    },
    [isLoading, hotels, totalRecords, currentPage, onPageChange, unfilteredCount],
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

  const renderedHotels = hotels.slice(0, renderedCount);
  const hasMoreToRender = renderedCount < hotels.length;
  const hasMoreToFetch = (unfilteredCount ?? hotels.length) < totalRecords;

  return (
    <div className="w-full min-w-0">
      {renderedHotels.map((hotel, index) => (
        <HotelCard key={`${hotel.id}-${index}`} {...mapHotelToCardProps(hotel, index)} />
      ))}

      {/* Intersection Observer Target */}
      {(hasMoreToRender || hasMoreToFetch) && (
        <div ref={lastHotelElementRef} className="flex justify-center mt-8 mb-4 min-h-[50px]">
          {(isFetchingMore || hasMoreToRender) && (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          )}
        </div>
      )}
    </div>
  );
};

export default HotelList;
