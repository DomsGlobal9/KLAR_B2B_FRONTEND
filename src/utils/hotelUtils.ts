/**
 * Formats a string of rate comments into an array of strings.
 * Splits by semicolons, newlines, and other common delimiters.
 */
export const formatRateComments = (comments: string | null | undefined): string[] => {
  if (!comments) return [];
  
  // Split by common delimiters: semicolon, newline, or double spaces
  const splitPattern = /[;;\n]|\s{2,}/;
  
  return comments
    .split(splitPattern)
    .map(comment => comment.trim())
    .filter(comment => comment.length > 0 && comment !== '-');
};

/**
 * Formats a given Hotel image filename or partial path into a fully qualified image URL.
 * RateGain/Hotelbeds returns partial identifiers like "014216a_hb_f_003.jpg".
 */
export const formatHotelImageUrl = (imagePath: string | null | undefined): string => {
  if (!imagePath) return '';
  
  // Intercept legacy broken img-proxy URLs from the database
  if (imagePath.includes('img-proxy-') && imagePath.includes('url=')) {
    try {
      const urlParam = new URL(imagePath).searchParams.get('url');
      if (urlParam) {
        const cleanPath = urlParam.replace(/^\/+/, '');
        return `https://photos.hotelbeds.com/giata/${cleanPath}`;
      }
    } catch (e) {
      // Fallback if URL parsing fails
    }
  }

  // If it already has an http/https prefix or data URI, return as-is
  // BUT: Intercept broken Expedia/TravelAPI URLs returned by TripJack Pricing API
  if (imagePath.startsWith('http') || imagePath.startsWith('data:')) {
    if (imagePath.includes('travelapi.com') && /_[zbs]\.jpg/i.test(imagePath)) {
      const filename = imagePath.split('/').pop() || '';
      const redirectedUrl = `https://pms.tripjack.com/pms/Images/${filename}`;
      console.log(`[FORENSIC] formatHotelImageUrl: Redirecting TravelAPI to TJ: "${imagePath}" -> "${redirectedUrl}"`);
      return redirectedUrl;
    }
    return imagePath;
  }
  // Remove leading slash if present to avoid double slashes
  const cleanPath = imagePath.replace(/^\/+/, '');
  
  // TripJack (TJ) v3 static images often have suffixes or look like GUIDs
  // Pattern 1: Suffixes like _z.jpg, _b.jpg, _s.jpg
  // Pattern 2: Complex filenames like w2871h1921x9y0-a1f20c78_z.jpg
  // Pattern 3: Short hex-like filenames without _hb_ (Hotelbeds)
  const isTJ = /_[zbs]\.jpg$/i.test(cleanPath) || 
               (cleanPath.includes('w') && cleanPath.includes('h') && cleanPath.includes('x')) ||
               (!cleanPath.includes('_hb_') && cleanPath.length < 50);
  
  if (isTJ) {
    const tjUrl = `https://pms.tripjack.com/pms/Images/${cleanPath}`;
    // Add forensic logging to see where this is being called from
    console.log(`[DEBUG] formatHotelImageUrl: Detected TJ, Path: "${cleanPath}", Result: ${tjUrl}`);
    return tjUrl;
  }
  
  const hbUrl = `https://photos.hotelbeds.com/giata/${cleanPath}`;
  console.log(`[DEBUG] formatHotelImageUrl: Final Result: ${hbUrl}`);
  return hbUrl;
};
/**
 * Calculates the number of nights between two dates.
 * Returns 1 if dates are missing, same, or invalid.
 */
export const calculateNights = (checkIn: string | null | undefined, checkOut: string | null | undefined): number => {
  if (!checkIn || !checkOut) return 1;
  
  try {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    
    // Reset time to midnight for accurate day comparison
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 0 ? diffDays : 1;
  } catch (error) {
    return 1;
  }
};

/**
 * Serializes rooms array to a URL string format.
 */
export const encodeRoomsToUrl = (rooms: any[]): string => {
  try {
    return encodeURIComponent(JSON.stringify(rooms));
  } catch(e) {
    return encodeURIComponent(JSON.stringify([{ numberOfRoom: 1, Adults: 2, Children: 0, childrenAges: [], paxes: [] }]));
  }
};

/**
 * Deserializes rooms from URL string format back to array.
 */
export const decodeRoomsFromUrl = (roomsStr: string | null): any[] => {
  if (!roomsStr) return [{ numberOfRoom: 1, Adults: 2, Children: 0, childrenAges: [], paxes: [] }];
  try {
    return JSON.parse(decodeURIComponent(roomsStr));
  } catch(e) {
    return [{ numberOfRoom: 1, Adults: 2, Children: 0, childrenAges: [], paxes: [] }];
  }
};

const RECENT_SEARCHES_KEY = 'klar_hotel_recent_searches';

export const saveRecentSearch = (search: {
  name: string;
  type: 'city' | 'hotel';
  checkIn: string;
  checkOut: string;
  rooms: any[];
  destCode?: string;
  hotelId?: string | undefined;
}) => {
  try {
    const existing = getRecentSearches();
    // Remove duplicates (same name and type)
    const filtered = existing.filter(s => !(s.name === search.name && s.type === search.type));
    // Add new search to the beginning
    const updated = [search, ...filtered].slice(0, 5);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save recent search:', e);
  }
};

export const getRecentSearches = (): any[] => {
  try {
    const data = localStorage.getItem(RECENT_SEARCHES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};
