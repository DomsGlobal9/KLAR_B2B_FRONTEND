import React from 'react';
import HotelCard from './HotelCard';
import type { Hotel } from '../types/hotelTypes';

const MOCK_HOTELS = [
    {
        id: '1',
        name: 'Sheraton Oman Hotel',
        location: 'Ruwi, Muscat',
        distance: '4.2 km from city center',
        rating: 5,
        reviews: 1028,
        reviewScore: '8.8',
        reviewLabel: 'Excellent',
        price: 6850,
        originalPrice: 8550,
        discount: '20% off',
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop',
        tags: ['Pool', 'Spa', 'Gym'],
        features: ['Fully refundable', 'Reserve now, pay later', 'No credit card fees'],
        badges: ['VIP Access']
    },
    {
        id: '2',
        name: 'W Muscat',
        location: 'Shatti Al Qurum, Muscat',
        distance: '8.5 km from city center',
        rating: 5,
        reviews: 856,
        reviewScore: '9.2',
        reviewLabel: 'Wonderful',
        price: 18200,
        originalPrice: 20000,
        discount: '15% off',
        image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&h=600&fit=crop',
        tags: ['Beachfront', 'Pool', 'Spa'],
        features: ['Breakfast included', 'Free cancellation'],
        badges: []
    },
    {
        id: '3',
        name: 'Kempinski Hotel Muscat',
        location: 'Al Mouj, Muscat',
        distance: '12.0 km from city center',
        rating: 5,
        reviews: 1540,
        reviewScore: '9.6',
        reviewLabel: 'Exceptional',
        price: 24500,
        originalPrice: 28000,
        discount: '15% off',
        image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&h=600&fit=crop',
        tags: ['Luxury', 'Beach', 'Golf'],
        features: ['Reserve now, pay later', 'Free cancellation'],
        badges: []
    },
    {
        id: '4',
        name: 'Grand Millennium Muscat',
        location: 'Al Khuwair, Muscat',
        distance: '2.5 km from city center',
        rating: 5,
        reviews: 2100,
        reviewScore: '9.0',
        reviewLabel: 'Wonderful',
        price: 11500,
        originalPrice: 13000,
        discount: '10% off',
        image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&h=600&fit=crop',
        tags: ['Mall access', 'Pool', 'Spa'],
        features: ['Member discount available', 'Free cancellation'],
        badges: []
    },
    {
        id: '5',
        name: 'Centara Muscat Hotel Oman',
        location: 'Shatti Al Qurum, Muscat',
        distance: '8.5 km from city center',
        rating: 5,
        reviews: 850,
        reviewScore: '9.2',
        reviewLabel: 'Wonderful',
        price: 18200,
        originalPrice: 22000,
        discount: '15% off',
        image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop',
        tags: ['Beachfront', 'Pool', 'Spa'],
        features: ['Breakfast included', 'Free cancellation'],
        badges: []
    },
    {
        id: '6',
        name: 'Royal Tulip Muscat',
        location: 'Shatti Al Qurum, Muscat',
        distance: '8.5 km from city center',
        rating: 5,
        reviews: 850,
        reviewScore: '9.2',
        reviewLabel: 'Wonderful',
        price: 18200,
        originalPrice: 22000,
        discount: '10% off',
        image: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800&h=600&fit=crop',
        tags: ['Beachfront', 'Pool', 'Spa'],
        features: ['Breakfast included', 'Free cancellation'],
        badges: []
    }
];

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
        name: hotel.name || 'Unnamed Hotel',
        location: hotel.city || hotel.address || '',
        distance: hotel.distance || '',
        rating: hotel.starRating || hotel.rating || 5,
        reviews: hotel.reviews || 0,
        reviewScore: hotel.reviewScore?.toString() || '0.0',
        reviewLabel: hotel.reviewLabel || 'No reviews',
        price: hotel.price || 0,
        originalPrice: hotel.originalPrice,
        discount: hotel.discount,
        image: hotel.images && hotel.images.length > 0
            ? hotel.images[0]
            : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop',
        images: hotel.images || [],
        tags: hotel.amenities?.slice(0, 3) || [],
        features: hotel.features || ['Breakfast included', 'Free cancellation'],
        badges: hotel.badges || [],
        propertyCode: hotel.propertyCode,
        brandCode: hotel.brandCode,
        city: hotel.city,
        address: hotel.address,
        amenities: hotel.amenities
    };
};

const HotelList = ({ hotels, isLoading = false, currentPage = 1, totalRecords = 0, onPageChange }: HotelListProps) => {
    // Use API hotels if available, otherwise fall back to mock data
    // Use API hotels if available. Only fallback to mocks if explicitly desired, otherwise show empty state.
    // For now, let's DISABLE automatic mock fallback so we can see real API results (even if empty).
    const displayHotels = hotels; // && hotels.length > 0 ? hotels : MOCK_HOTELS;

    const ITEMS_PER_PAGE = 10;
    const totalPages = Math.ceil(totalRecords / ITEMS_PER_PAGE);
    const startRecord = (currentPage - 1) * ITEMS_PER_PAGE + 1;
    const endRecord = Math.min(currentPage * ITEMS_PER_PAGE, totalRecords);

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

    if (!displayHotels || displayHotels.length === 0) {
        return (
            <div className="w-full bg-white p-8 rounded-lg shadow-sm text-center">
                <p className="text-gray-600 text-lg">No hotels found matching your criteria.</p>
                <p className="text-gray-500 text-sm mt-2">Try adjusting your search parameters.</p>
            </div>
        );
    }

    return (
        <div className="w-full">
            {hotels && hotels.length > 0 ? (
                // Map API hotels using mapper function
                hotels.map((hotel, index) => (
                    <HotelCard key={hotel.id || index} {...mapHotelToCardProps(hotel, index)} />
                ))
            ) : (
                // Display mock hotels as-is
                MOCK_HOTELS.map((hotel) => (
                    <HotelCard key={hotel.id} {...hotel} />
                ))
            )}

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

                    <span className="font-medium text-gray-600">Page {currentPage} of {totalPages}</span>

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
