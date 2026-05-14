export interface Pax {
  type: 'Child' | 'Adult';
  age: number;
}

export interface RoomOccupancy {
  numberOfRoom?: number;
  Adults: number;
  Children: number;
  childrenAges?: number[];
  paxes?: Pax[];
}

export interface CancellationPolicy {
  amount: number | string;
  from: string;
  to: string;
  currency?: string;
  description?: string;
}

// Hotel search request parameters
export interface HotelSearchParams {
  destination: string;
  checkin: string; // Format: YYYY-MM-DD
  checkout: string; // Format: YYYY-MM-DD
  rooms: RoomOccupancy[];
  countryCode?: string;
  currency?: string;
  pageNo?: number;
}

// Destination from API
export interface Destination {
  code: string;
  name: string;
  city?: string;
  country?: string;
}

export interface HotelSuggestion {
  id: string;
  name: string;
  type: 'city' | 'hotel' | 'recent' | 'popular';
  city?: string;
  country?: string;
  hotelId?: string;
  destCode?: string;
  // For recent searches
  checkIn?: string;
  checkOut?: string;
  rooms?: RoomOccupancy[];
}

// Hotel from search results
export interface Hotel {
  id: string;
  name: string;
  address?: string;
  city?: string;
  country?: string;
  rating?: number;
  starRating?: number;
  images?: string[];
  amenities?: string[];
  minPrice?: number;
  currency?: string;
  propertyCode?: string;
  brandCode?: string;
  // Display properties
  distance?: string;
  reviews?: number;
  reviewScore?: number;
  reviewLabel?: string;
  price?: number;
  originalPrice?: number;
  discount?: string;
  features?: string[];
  badges?: string[];
  description?: string;
  latitude?: string | number;
  longitude?: string | number;
  allotment?: number;
  source?: "RG" | "TJ";
  isRefundable?: boolean;
  mealBasis?: string;
  hotelSegment?: string;
  hotelSegments?: string[];
  hotelBoards?: string[];
  accTypeDesc?: string;
  accMultiDesc?: string;
  accomodationType?: string;
  cancellationPolicy?: string | null;
  cancellationPolicies?: CancellationPolicy[];
  rateComments?: string;
  checkInTime?: string;
  checkOutTime?: string;
  altDeal?: { source: string; price: number };
}

// Hotel search response
export interface HotelSearchResponse {
  hotels: Hotel[];
  meta?: { rgCount: number; tjCount: number; errors: string[] };
  total?: number;
}

// Room product details
export interface RoomProduct {
  roomTypeCode: string;
  roomTypeName: string;
  boardName: string;
  rate: number;
  rateKey: string;
  numberOfRooms: number;
  adults: number;
  children: number;
  rateComments?: string;
  cancellationPolicies?: CancellationPolicy[];
  taxes?: number;
  totalPrice?: number;
}

// Hotel product response
export interface HotelProductResponse {
  propertyId: string;
  propertyCode: string;
  brandCode: string;
  rooms?: RoomProduct[];
  // RateGain raw structures
  body?: any;
  products?: any[];
}
