/**
 * Gets the natural dimensions of an image from its URL.
 */
export const getImageDimensions = (url: string): Promise<{ width: number; height: number; ratio: number }> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth;
      const height = img.naturalHeight;
      resolve({
        width,
        height,
        ratio: height / width,
      });
    };
    img.onerror = () => {
      // Return neutral values on error to avoid breaking the sort
      resolve({ width: 0, height: 0, ratio: 1 });
    };
    img.src = url;
  });
};

/**
 * Sorts an array of image URLs based on their dimensions.
 * Now considers both resolution (area) and specific aspect ratio fit (targetRatio).
 * Default targetRatio is ~1.3 (e.g. 500/385) for the main gallery hero slot.
 */
export const sortHotelImagesByDimensions = async (urls: string[], targetRatio: number = 1.298): Promise<string[]> => {
  if (!urls || urls.length <= 1) return urls;

  // Probe enough images to find good matches for the first 3-5 slots
  const imagesToProbe = urls.slice(0, 15);
  const remainingImages = urls.slice(15);

  try {
    const dimensions = await Promise.all(
      imagesToProbe.map(async (url) => {
        const dims = await getImageDimensions(url);
        return { url, ...dims };
      })
    );

    // Calculate fit score:
    // 1. Prioritize resolution (area) to get high quality images
    // 2. Prioritize aspect ratio closeness to minimize cropping
    const sortedProbed = dimensions
      .sort((a, b) => {
        // First compare by how well they fit the target aspect ratio
        const fitA = Math.abs(a.ratio - (1 / targetRatio)); // ratio is h/w, targetRatio is w/h
        const fitB = Math.abs(b.ratio - (1 / targetRatio));
        
        if (Math.abs(fitA - fitB) > 0.15) {
          return fitA - fitB;
        }
        
        // If fit is similar (within 15%), use area (resolution) as tie-breaker
        const areaA = a.width * a.height;
        const areaB = b.width * b.height;
        return areaB - areaA;
      })
      .map((d) => d.url);

    return [...sortedProbed, ...remainingImages];
  } catch (error) {
    console.error('Error sorting images by dimensions:', error);
    return urls;
  }
};
