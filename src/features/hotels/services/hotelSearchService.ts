import axios from 'axios';
import { SEARCH_API_BASE_URL, HOTEL_API_ENDPOINTS } from '@/config/api.config';
// import { tokenStore } from '@/utils/tokenStore';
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

// Singleton trackers for the "Senior Dev" optimization
let activeSearchPromise: Promise<HotelSearchResponse> | null = null;
let activeSearchParams: string | null = null;

// Auth removed for search as requested
/*
api.interceptors.request.use(
  (config) => {
    const token = tokenStore.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);
*/

console.log('🏨 Hotel Search API initialized with baseURL:', api.defaults.baseURL);

// Basic in-memory cache for destinations to prevent redundant API calls
let destinationsPromise: Promise<Destination[]> | null = null;

/**
 * Search for available destinations
 */
export const searchDestinations = async (): Promise<Destination[]> => {
  if (destinationsPromise) {
    return destinationsPromise;
  }

  destinationsPromise = (async () => {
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
      destinationsPromise = null; // Clear cache on error so next call retries
      throw error;
    }
  })();

  return destinationsPromise;
};/**
 * Search for hotels based on destination, dates, and room requirements
 */
export const searchHotels = async (params: HotelSearchParams): Promise<HotelSearchResponse> => {
  try {
    const searchPayload = {
      ...params,
      Currency: params.Currency || 'INR',
      Rooms: params.Rooms.map((room) => ({
        NumberOfRoom: room.numberOfRoom || 1,
        adults: room.Adults,
        children: room.Children,
        paxes: room.Children > 0 
          ? (room.childrenAges || []).map(age => ({ type: 'Child', age }))
          : []
      }))
    };

    // Check if we already have an active search for these normalized parameters
    const paramKey = JSON.stringify(searchPayload);
    if (activeSearchPromise && activeSearchParams === paramKey) {
      console.log('🏨 Returning active search promise (pre-fetched or concurrent)');
      return activeSearchPromise;
    }

    activeSearchParams = paramKey;
    activeSearchPromise = (async () => {
      try {
        console.log('🏨 Sending Hotel Search Request Body:', JSON.stringify(searchPayload, null, 2));
        const response = await api.post(HOTEL_API_ENDPOINTS.SEARCH, searchPayload);
        console.log('Raw API Response from Service:', JSON.stringify(response.data, null, 2));

      // API returns hotels array in response.data.body
      const hotelsData = response.data.body || [];

      // Map API fields to our Hotel interface
      const hotels = hotelsData.map((hotel: any) => ({
        id: hotel.propertyId || '',
        name: hotel.propertyName || 'Hotel Name',
        address:
          (hotel.address && typeof hotel.address === 'object')
            ? hotel.address.addressLine1 || ''
            : hotel.address || '',
        city:
          (hotel.city && typeof hotel.city === 'object')
            ? hotel.city.name || ''
            : hotel.city || '',
        country:
          (hotel.countryName && typeof hotel.countryName === 'object')
            ? hotel.countryName.name || ''
            : hotel.countryName || '',
        rating: hotel.rating || 0,
        starRating: parseStarRating(hotel.categoryName),
        images: hotel.images || [],
        amenities: (() => {
          const flattened = flattenFacilities(hotel.hotelFacility) || [];
          console.log(`🏨 Amenities for ${hotel.propertyName}:`, flattened);
          return flattened;
        })(),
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
        description: hotel.description || '',
        latitude: hotel.latitude || hotel.geolocation?.latitude || hotel.position?.latitude || hotel.position?.lat || hotel.address?.latitude || hotel.Address?.Latitude || hotel.address?.position?.latitude,
        longitude: hotel.longitude || hotel.geolocation?.longitude || hotel.position?.longitude || hotel.position?.lng || hotel.address?.longitude || hotel.Address?.Longitude || hotel.address?.position?.longitude,
        allotment: hotel.allotment,
        cancellationPolicy: getCancellationPolicyString(hotel),
        cancellationPolicies: hotel.cancellationPolicies || hotel.CancellationPolicies || [],
        rateComments: hotel.rateComments || hotel.RateComments || '',
        hotelSegments: hotel.hotelSegments || hotel.categoryName || hotel.segment || [],
        hotelBoards: hotel.hotelBoard || hotel.boardName || hotel.board || [],
        checkInTime: hotel.checkInTime || hotel.checkinTime || '',
        checkOutTime: hotel.checkOutTime || hotel.checkoutTime || '',
      }));

      // Helper inside the function to parse the array of objects into safe UI string arrays
      const parseNames = (data: any): string[] => {
        if (!data) return [];
        if (typeof data === 'string') return [data.trim()].filter(Boolean);
        if (Array.isArray(data)) {
          return data.map((d: any) => {
            if (!d) return '';
            if (typeof d === 'string') return d.trim();
            if (typeof d === 'object') return d.name || d.facilityName || d.description || d.code || '';
            return String(d);
          }).filter(Boolean);
        }
        return [];
      };

      // Post-process to add segment and board to amenities
      hotels.forEach((hotel: any) => {
        const newAmenities = [...hotel.amenities];
        const segments = parseNames(hotel.hotelSegments);
        const boards = parseNames(hotel.hotelBoards);

        segments.forEach((seg: string) => {
          if (!newAmenities.some((a: string) => a.toLowerCase() === seg.toLowerCase())) {
            newAmenities.push(seg);
          }
        });

        boards.forEach((brd: string) => {
          if (!newAmenities.some((a: string) => a.toLowerCase() === brd.toLowerCase())) {
            newAmenities.push(brd);
          }
        });

        hotel.amenities = newAmenities;

        // Store back parsed string representation if needed by UI
        hotel.hotelSegment = segments.length > 0 ? segments[0] : (hotel.categoryName || hotel.segment || '');
        hotel.hotelSegments = segments;
        
        hotel.hotelBoard = boards.length > 0 ? boards[0] : (hotel.boardName || hotel.board || '');
        hotel.hotelBoards = boards;
      });

      // Cache the result
      const result = {
        hotels,
        total: response.data.TotalRecord || response.data.totalRecord || response.data.TotalRecords || response.data.totalRecords || hotels.length,
      };

      return result;
    } catch (error) {
      activeSearchPromise = null;
      activeSearchParams = null;
      console.error('Error searching hotels:', error);
      throw error;
    }
  })();

    return activeSearchPromise;
  } catch (error) {
    console.error('Error initiating hotel search:', error);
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

// Helper function for short cancellation dates
export const formatCancellationDateShort = (dateString: string): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
};

/**
 * Helper function to get cancellation policy string
 */
export const getCancellationPolicyString = (hotel: any): string | null => {
  const policies = hotel.cancellationPolicies || hotel.CancellationPolicies || [];
  if (Array.isArray(policies) && policies.length > 0) {
    // Find the first policy where amount is 0 (free cancellation period)
    const freePolicy = policies.find((p: any) => parseFloat(p.amount) === 0);

    // Also check for the first policy with a non-zero amount to know when it becomes paid
    const firstPaidPolicy = policies.find((p: any) => parseFloat(p.amount) > 0);

    if (freePolicy && freePolicy.from) {
      if (firstPaidPolicy && firstPaidPolicy.from) {
        return `NOR - Free Cancellation till ${formatCancellationDateShort(firstPaidPolicy.from)}`;
      }
      // If no paid policy found, it might be free throughout or we just use the from date of the free policy
      return `NOR - Free Cancellation from ${formatCancellationDateShort(freePolicy.from)}`;
    } else if (firstPaidPolicy) {
      const penalty = firstPaidPolicy.amount + (firstPaidPolicy.amount.toString().includes('%') ? '' : ' ' + (firstPaidPolicy.currency || 'INR'));
      return `NOR - Cancellation charges of ${penalty} apply from ${formatCancellationDateShort(firstPaidPolicy.from)}`;
    } else {
      return 'NFR - Non-Refundable';
    }
  }

  if (hotel.cancellationPolicy === 'FREE' || hotel.cancellationPolicy?.toUpperCase() === 'FREE') {
    return 'NOR - Free cancellation';
  }

  const policy = hotel.cancellationPolicy;
  if (policy && policy.toUpperCase().includes('NON-REFUNDABLE')) {
    return `NFR - ${policy}`;
  }

  return policy ? `NOR - ${policy}` : null;
};

/**
 * Helper function to extract features from hotel data
 */
export const extractFeatures = (hotel: any): string[] => {
  const features: string[] = [];

  // Board Basis
  if (hotel.hotelBoard?.includes('BED AND BREAKFAST')) {
    features.push('Breakfast included');
  }

  // Detailed Cancellation Policy
  const cancelStr = getCancellationPolicyString(hotel);
  if (cancelStr) {
    features.push(cancelStr);
  }



  return features;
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
      childrenAges?: number[];
    }>;
    destinationCode?: string;
  },
): Promise<HotelProductResponse> => {
  const payload = {
    PropertyId: propertyId,
    destinationCode: params.destinationCode,
    ...params,
    Rooms: params.Rooms.map((room) => ({
      NumberOfRoom: room.numberOfRoom || 1,
      adults: room.adults,
      children: room.children,
      paxes: room.children > 0 
        ? (room.childrenAges || []).map(age => ({ type: 'Child', age }))
        : []
    })),
    Currency: 'INR',
  };
  console.log('Sending RateGain Products Payload:', JSON.stringify(payload, null, 2));

  const maxRetries = 2;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await api.post(HOTEL_API_ENDPOINTS.PRODUCTS(propertyId), payload);
      console.log('Raw API Response from Service:', JSON.stringify(response.data, null, 2));
      return response.data;
    } catch (error: any) {
      const status = error.response?.status;
      console.error(
        `[Attempt ${attempt}/${maxRetries}] Hotel products request failed (status ${status}). Payload:`,
        JSON.stringify(payload, null, 2),
      );
      // Retry only on 500/502/503/504 (transient upstream errors)
      if (attempt < maxRetries && status >= 500) {
        console.log(`Retrying in 1s...`);
        await new Promise((r) => setTimeout(r, 1000));
        continue;
      }
      throw error;
    }
  }
  // TypeScript requires a return, but this is unreachable
  throw new Error('Unexpected: exhausted retries without throwing');
};
