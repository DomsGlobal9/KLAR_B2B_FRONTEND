import axios from 'axios';
import { SEARCH_API_BASE_URL, HOTEL_API_ENDPOINTS } from '@/config/api.config';
import type {
  HotelSearchParams,
  HotelSearchResponse,
  Destination,
  HotelProductResponse,
} from '../types/hotelTypes';

const api = axios.create({
  baseURL: SEARCH_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

console.log('🏨 Hotel Search API initialized with baseURL:', api.defaults.baseURL);

/**
 * Search for available destinations
 */
export const searchDestinations = async (): Promise<Destination[]> => {
  try {
    const response = await api.get(HOTEL_API_ENDPOINTS.DESTINATIONS);

    // API returns data in response.data.body array
    const destinations = response.data.body || [];

    // Map API fields to our Destination interface
    return destinations.map((dest: any) => ({
      code: dest.destCode || '',
      name: dest.destName || '',
      city: dest.destName?.split(' ')[0] || '', // Extract first word as city
      country: dest.countryName || '',
    }));
  } catch (error) {
    console.error('Error fetching destinations:', error);
    throw error;
  }
};

/**
 * Search for hotels based on destination, dates, and room requirements
 */
export const searchHotels = async (params: HotelSearchParams): Promise<HotelSearchResponse> => {
  try {
    const response = await api.post(HOTEL_API_ENDPOINTS.SEARCH, params);
    console.log('Raw API Response from Service:', response.data);

    // API returns hotels array in response.data.body
    const hotelsData = response.data.body || [];

    // Map API fields to our Hotel interface
    const hotels = hotelsData.map((hotel: any) => ({
      id: hotel.propertyId || '',
      name: hotel.propertyName || '',
      address:
        typeof hotel.address === 'object'
          ? hotel.address.addressLine1 || hotel.address.name || JSON.stringify(hotel.address)
          : hotel.address || '',
      city:
        typeof hotel.city === 'object'
          ? hotel.city.name || hotel.city.code || ''
          : hotel.city || '',
      country:
        typeof hotel.countryName === 'object'
          ? hotel.countryName.name || ''
          : hotel.countryName || '',
      rating: hotel.rating || 0,
      starRating: parseStarRating(hotel.categoryName),
      images: hotel.images || [],
      amenities: flattenFacilities(hotel.hotelFacility) || (Array.isArray(hotel.hotelBoard)
        ? hotel.hotelBoard.map((item: any) =>
          typeof item === 'object' ? item.name || item.description || item.code || '' : item,
        )
        : typeof hotel.hotelBoard === 'string'
          ? [hotel.hotelBoard]
          : []),
      minPrice: hotel.price || 0,
      currency: hotel.currency || 'USD',
      propertyCode: hotel.propertyCode || '',
      brandCode: hotel.brandCode || '',
      // Display properties
      distance: hotel.distance || '',
      reviews: hotel.totalReviews || 0,
      reviewScore: hotel.reviewScore || 0,
      reviewLabel: hotel.reviewLabel || '',
      price: hotel.price || 0,
      originalPrice: hotel.originalPrice,
      discount: hotel.discount,
      features: extractFeatures(hotel),
      badges: hotel.badges || [],
      description: hotel.description || hotel.propertyName || '',
      latitude: hotel.latitude,
      longitude: hotel.longitude,
    }));

    return {
      hotels,
      total: response.data.totalRecord || hotels.length,
    };
  } catch (error) {
    console.error('Error searching hotels:', error);
    throw error;
  }
};

// Helper function to flatten RateGain hotelFacility structure
export const flattenFacilities = (hotelFacility?: any[]): string[] | null => {
  if (!hotelFacility || !Array.isArray(hotelFacility)) return null;

  const amenities: string[] = [];
  hotelFacility.forEach((group: any) => {
    if (group.facilityInfo && Array.isArray(group.facilityInfo)) {
      group.facilityInfo.forEach((info: any) => {
        const name = info.facilityName || info.name || info.description;
        if (name) amenities.push(name);
      });
    } else if (group.facilityName) {
      amenities.push(group.facilityName);
    }
  });

  return amenities.length > 0 ? amenities : null;
};

// Helper function to parse star rating from category name
const parseStarRating = (categoryName?: string): number => {
  if (!categoryName) return 0;
  const match = categoryName.match(/(\d+)/);
  return match ? parseInt(match[1] ?? '0') : 0;
};

// Helper function to extract features from hotel data
const extractFeatures = (hotel: any): string[] => {
  const features: string[] = [];
  if (hotel.hotelBoard?.includes('BED AND BREAKFAST')) {
    features.push('Breakfast included');
  }
  if (hotel.cancellationPolicy === 'FREE') {
    features.push('Free cancellation');
  }
  return features; // No mock fallback
};

/**
 * Get room products for a specific hotel
 */
export const getHotelProducts = async (
  propertyId: string,
  params: {
    PropertyCode: string;
    BrandCode: string;
    checkin: string;
    checkout: string;
    Rooms: Array<{
      numberOfRoom: number;
      adults: number;
      children: number;
    }>;
  },
): Promise<HotelProductResponse> => {
  try {
    const payload = {
      propertyID: propertyId,
      ...params,
    };
    console.log('Sending RateGain Products Payload:', JSON.stringify(payload, null, 2));

    const response = await api.post(HOTEL_API_ENDPOINTS.PRODUCTS(propertyId), payload);

    console.log('Raw API Response from Service:', response.data);
    return response.data;
  } catch (error) {
    console.error(
      'No API data for hotel products. payload was:',
      JSON.stringify({ propertyID: propertyId, ...params }, null, 2),
    );
    throw error;
  }
};
