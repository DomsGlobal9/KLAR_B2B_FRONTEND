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
  if (imagePath.startsWith('http') || imagePath.startsWith('data:')) {
    return imagePath;
  }
  // Remove leading slash if present to avoid double slashes
  const cleanPath = imagePath.replace(/^\/+/, '');
  return `https://photos.hotelbeds.com/giata/${cleanPath}`;
};
