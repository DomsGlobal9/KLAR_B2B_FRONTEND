import React from 'react';
import { BedDouble, CheckCircle2, Utensils, Camera } from 'lucide-react';

export interface RoomCardProps {
  name: string;
  image: string;
  imageCaption?: string;
  bedType: string;
  inclusions: string[];
  cancellationText: string;
  price: number;
  taxesAndFees: number;
  currency: string;
  onSelect: () => void;
}

export const RoomCard: React.FC<RoomCardProps> = ({
  name,
  image,
  imageCaption,
  bedType,
  inclusions,
  cancellationText,
  price,
  taxesAndFees,
  currency,
  onSelect,
}) => {
  return (
    <div className="flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Image Container */}
      <div className="relative h-48 w-full bg-gray-100">
        {image ? (
          <img src={image} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div className="flex items-center justify-center w-full h-full text-gray-400">
            No Image Available
          </div>
        )}
        
        {/* Caption Tag */}
        {imageCaption && (
          <div className="absolute bottom-3 left-3 bg-black/60 text-white text-[11px] font-semibold px-2 py-1 rounded backdrop-blur-sm">
            {imageCaption}
          </div>
        )}

        <button className="absolute top-3 right-3 text-white transition-opacity hover:opacity-80">
          <Camera className="w-6 h-6 drop-shadow-md" />
        </button>
      </div>

      {/* Content Container */}
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-[17px] font-bold text-[#003580] mb-4 line-clamp-2 leading-tight">{name}</h3>

        {/* Bed Type Badge */}
        {bedType && (
          <div className="inline-flex items-center space-x-1.5 bg-[#fdf8ff] border border-[#f0e6fa] text-[#8625d2] px-2 py-1 rounded text-[11px] font-semibold mb-4 w-fit">
            <BedDouble className="w-3.5 h-3.5" />
            <span>{bedType}</span>
          </div>
        )}

        {/* Inclusions */}
        {inclusions && inclusions.length > 0 && (
          <div className="flex items-center text-[#008234] text-[13px] font-semibold mb-2">
            <Utensils className="w-4 h-4 mr-1.5" />
            <span>{inclusions.join(', ')}</span>
          </div>
        )}

        {/* Cancellation */}
        {cancellationText && (
          <div className="flex items-start text-[#003580] text-[13px] font-semibold mb-6">
            <CheckCircle2 className="w-4 h-4 mr-1.5 mt-[2px] flex-shrink-0 fill-[#003580] text-white" />
            <span className="leading-snug">{cancellationText}</span>
          </div>
        )}

        <div className="mt-auto">
          {/* Price Section */}
          <div className="flex flex-col mb-4">
            <div className="flex items-baseline space-x-1 mb-1">
              <span className="text-xl font-extrabold text-gray-900">{currency} {price.toFixed(2)}</span>
              <span className="text-[11px] text-gray-500 font-semibold">/ night</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[11px] text-[#0052cc] font-semibold">
                Total {currency} {price.toFixed(2)} (1 night)
              </span>
              <span className="text-[11px] text-[#0052cc] font-bold border-b border-dotted border-[#0052cc] cursor-help">
                + {currency} {taxesAndFees.toFixed(0)} TAXES & FEES
              </span>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={onSelect}
            className="w-full bg-[#2a5298] hover:bg-[#1a3d73] text-white font-bold py-2.5 px-4 rounded transition-colors text-[13px] tracking-wide"
          >
            SELECT THIS ROOM
          </button>
        </div>
      </div>
    </div>
  );
};
