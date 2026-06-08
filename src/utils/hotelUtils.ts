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

  // --- TripJack object format: { links: { sizeName: { href: "url" } } } or sizeName: "url" ---
  if (typeof imagePath === 'object' && imagePath !== null) {
    if (imagePath.links && typeof imagePath.links === 'object') {
      const links = imagePath.links;
      // Prefer higher-resolution sizes first
      const preferred = ['original', '1000px', 'XXL', 'XL', 'Large', 'large', 'default', 'Standard', 'standard', 'Medium', 'medium'];
      for (const size of preferred) {
        if (links[size]) {
          if (typeof links[size] === 'string') return links[size];
          if (links[size].href) return links[size].href;
          if (links[size].url) return links[size].url;
        }
      }
      // Fallback: take any href, url, or string from any size
      for (const sizeKey of Object.keys(links)) {
        if (links[sizeKey]) {
          if (typeof links[sizeKey] === 'string') return links[sizeKey];
          if (links[sizeKey].href) return links[sizeKey].href;
          if (links[sizeKey].url) return links[sizeKey].url;
        }
      }
    }

    // Try common flat keys
    const flatUrl = imagePath.url || imagePath.href || imagePath.link || imagePath.path || imagePath.image || imagePath.src || '';
    if (flatUrl && typeof flatUrl === 'string') return flatUrl;

    // Check direct keys if size keys are at root level of the object
    const directKeys = ['original', 'XXL', 'Standard', 'standard', 'Large', 'large', 'Medium', 'medium'];
    for (const key of directKeys) {
      if (imagePath[key]) {
        if (typeof imagePath[key] === 'string') return imagePath[key];
        if (imagePath[key].href) return imagePath[key].href;
        if (imagePath[key].url) return imagePath[key].url;
      }
    }

    // Last resort: find any string value that looks like a URL
    const foundUrl = (Object.values(imagePath) as any[]).find(
      (v: any) => typeof v === 'string' && (v.startsWith('http') || v.startsWith('//'))
    );
    if (foundUrl) return foundUrl;
  }

  let url = '';
  if (typeof imagePath === 'string') {
    url = imagePath;
  }

  if (!url || typeof url !== 'string') return '';

  // Already a full URL — return as-is
  if (url.startsWith('http') || url.startsWith('//')) return url;

  // TripJack property ID (not an image)
  if (url.startsWith('TJ:') || /^\d+$/.test(url)) return '';

  // RateGain/Hotelbeds partial identifier → add Giata CDN prefix
  if (url.includes('_hb_')) {
    return `https://photos.hotelbeds.com/giata/${url}`;
  }

  return url;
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
