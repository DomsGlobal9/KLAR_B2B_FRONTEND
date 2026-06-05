import React from 'react';
import { RoomCard } from './RoomCard';

interface RoomCardsProps {
  products: any[];
}

export const RoomCards: React.FC<RoomCardsProps> = ({ products }) => {
  // Helper to format date like "5 Jun"
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    } catch (e) {
      return dateString;
    }
  };

  // Helper to extract bed type
  const getBedType = (product: any, rate: any) => {
    // If the rate name contains bed info like "(2 Queen Beds)"
    const bedMatch = rate.name.match(/\(([^)]+)\)/);
    if (bedMatch && bedMatch[1].toLowerCase().includes('bed')) {
      return bedMatch[1];
    }
    // Simple fallback logic since we don't have exact bed type in JSON snippet
    if (rate.name.toLowerCase().includes('twin')) return 'Double or Twin';
    return 'Double'; // Default based on screenshot
  };

  // Helper to extract cancellation text
  const getCancellationText = (rate: any) => {
    if (rate.cancellationPolicies && rate.cancellationPolicies.length > 0) {
      const policy = rate.cancellationPolicies[0];
      const amount = Math.round(policy.amount);
      const date = formatDate(policy.from);
      return `Cancellation charges of ${amount} ${rate.currency || 'INR'} apply from ${date}`;
    }
    return '';
  };

  // Helper to select the best room image (avoiding bathrooms if possible)
  const getBestRoomImage = (images: any[]) => {
    if (!images || images.length === 0) return null;
    
    // 1. Try to find an image explicitly labeled as "Room" or something other than "Bathroom"
    let bestImage = images.find(img => 
      img.caption && img.caption.toLowerCase().includes('room') && !img.caption.toLowerCase().includes('bathroom')
    );
    
    // 2. If no explicit 'room' image, find the first image that isn't a bathroom
    if (!bestImage) {
      bestImage = images.find(img => !img.caption || !img.caption.toLowerCase().includes('bathroom'));
    }
    
    // 3. Fallback to the first image
    if (!bestImage) bestImage = images[0];

    return bestImage;
  };

  return (
    <div className="container mx-auto p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products?.map((product, pIndex) => {
          // Typically we would display all rates, or just the best rate per product
          // Let's assume we map over all rates for each product to show all options
          return product.rates?.map((rate: any, rIndex: number) => {
            const bestImage = getBestRoomImage(product.images || rate.images);
            const imageUrl = bestImage?.links?.XXL?.href || bestImage?.links?.original?.href || '';
            const imageCaption = bestImage?.caption || '';

            return (
              <RoomCard
                key={`${product.roomCode || pIndex}-${rate.id || rIndex}`}
                name={rate.name || product.name}
                image={imageUrl}
                imageCaption={imageCaption}
                bedType={getBedType(product, rate)}
                inclusions={rate.inclusions || []}
                cancellationText={getCancellationText(rate)}
                price={rate.pricing?.totalPrice || 0}
                taxesAndFees={rate.pricing?.taxes || 0}
                currency={rate.pricing?.currency || rate.currency || 'INR'}
                onSelect={() => console.log('Selected room:', rate)}
              />
            );
          });
        })}
      </div>
    </div>
  );
};
