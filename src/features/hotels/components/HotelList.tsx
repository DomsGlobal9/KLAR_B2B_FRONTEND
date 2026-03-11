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
  };
};

const HotelList = ({
  hotels,
  isLoading = false,
  currentPage = 1,
  totalRecords = 0,
  onPageChange,
}: HotelListProps) => {
  const ITEMS_PER_PAGE = 10;
  const totalPages = Math.ceil(totalRecords / ITEMS_PER_PAGE);

  if (isLoading) {
    return (
      <div className="w-full flex items-center justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading hotels...</p>
        </div>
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
        <HotelCard key={hotel.id || index} {...mapHotelToCardProps(hotel, index)} />
      ))}

      {/* Pagination Controls */}
      {totalRecords > 0 && (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex flex-wrap justify-between items-center gap-4 text-sm text-gray-500 mt-4">
          <button
            onClick={() => onPageChange?.(1)}
            disabled={currentPage === 1}
            className={`flex items-center gap-2 font-medium ${currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:text-blue-600'}`}
          >
            &lt;&lt; Page 1
          </button>

          <button
            onClick={() => onPageChange?.(currentPage - 1)}
            disabled={currentPage === 1}
            className={`flex items-center gap-2 px-4 py-2 border rounded-md font-medium transition-colors ${currentPage === 1 ? 'border-gray-200 text-gray-300 cursor-not-allowed' : 'border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-blue-600 hover:border-blue-200'}`}
          >
            &lt; Previous
          </button>

          <span className="font-medium text-gray-600">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => onPageChange?.(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className={`flex items-center gap-2 px-4 py-2 border rounded-md font-medium transition-colors ${currentPage >= totalPages ? 'border-gray-200 text-gray-300 cursor-not-allowed' : 'border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-blue-600 hover:border-blue-200'}`}
          >
            Next &gt;
          </button>
        </div>
      )}
    </div>
  );
};

export default HotelList;
