/**
 * Formats a string of rate comments into an array of strings.
 * Splits by semicolons, newlines, and other common delimiters.
 */
export const formatRateComments = (comments: string | null | undefined): string[] => {
  if (!comments) return [];
  
  // 1. Decode standard HTML entities
  let clean = comments
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  // 2. Replace structural tags with appropriate line breaks and bullets
  clean = clean
    .replace(/<\/?(ul|ol)[^>]*>/gi, '\n')
    .replace(/<li>/gi, '\n• ')
    .replace(/<\/li>/gi, '')
    .replace(/<\/?p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n');

  // 3. Strip any remaining HTML tags
  clean = clean.replace(/<[^>]+>/g, '');

  // 4. Split cleanly by newlines or multiple spaces
  const splitPattern = /[\n]|\s{4,}/;
  
  return clean
    .split(splitPattern)
    .map(comment => {
      // Clean up leading/trailing semicolons or hyphens if any
      return comment.trim().replace(/^;+|;+$/g, '').trim();
    })
    .filter(comment => comment.length > 1 && comment !== '-' && comment !== '•');
};

/**
 * Extracts a usable image URL from any image format returned by TripJack or RateGain.
 * - TripJack static-detail: { links: { original: { href: "..." }, "1000px": { href: "..." } } }
 * - TripJack pricing/rooms: { links: { XXL: { href: "..." } } }
 * - RateGain: plain strings or partial filenames like "014216a_hb_f_003.jpg"
 */
export const formatHotelImageUrl = (imagePath: any): string => {
  if (!imagePath) return '';

  let pathStr = '';

  if (typeof imagePath === 'string') {
    pathStr = imagePath;
  } else if (typeof imagePath === 'object') {
    if (imagePath instanceof String) {
      pathStr = imagePath.toString();
    } else {
      // Try to extract URL from common object structures
      pathStr = imagePath.href || imagePath.url || imagePath.src || imagePath.link || imagePath['1000px']?.href || imagePath.default?.href || '';
    }
  } else {
    // Number, boolean, etc.
    pathStr = String(imagePath);
  }

  // Trim whitespace
  const trimmed = pathStr.trim();
  if (!trimmed) return '';

  // If it's already a full URL, return as is
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;

  // If it's a TripJack property ID (e.g., "TJ:" or just numeric), it's not an image URL
  if (trimmed.startsWith('TJ:') || trimmed.startsWith('RG:') || /^\d+$/.test(trimmed)) return '';

  // RateGain/Hotelbeds partial identifier (e.g., "014216a_hb_f_003.jpg")
  if (trimmed.includes('_hb_')) {
    return `https://photos.hotelbeds.com/giata/${trimmed}`;
  }

  // If it looks like an image filename/path (has an image extension),
  // assume it's a Hotelbeds/Giata partial path
  if (/\.(jpg|jpeg|png|webp|gif|bmp)$/i.test(trimmed)) {
    return `https://photos.hotelbeds.com/giata/${trimmed}`;
  }

  return trimmed;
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
