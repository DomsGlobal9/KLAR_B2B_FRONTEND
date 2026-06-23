// components/FareCard.tsx
import React from 'react';

export type FareType = 'VALUE' | 'FLEXI' | 'PREMIUM';

interface FareCardProps {
  type: FareType;
  title: string;
  subtitle?: string;
  price: string;
  features: string[];
  isPopular?: boolean;
  badge?: string;
  isSelected?: boolean;
  onSelect?: () => void;
}

const FareCard: React.FC<FareCardProps> = ({
  type,
  title,
  subtitle,
  price,
  features,
  isPopular = false,
  badge,
  isSelected = false,
  onSelect
}) => {
  const getCardStyles = () => {
    switch (type) {
      case 'VALUE':
        return {
          border: 'border-[#C5C5D7]',
          bg: 'bg-blue-50',
          badgeBg: 'bg-blue-600',
          buttonBg: 'bg-blue-600 hover:bg-blue-700',
          selectedBorder: 'border-blue-500',
          dotColor: 'bg-blue-500',
          selectedBg: 'bg-blue-50'
        };
      case 'FLEXI':
        return {
          border: 'border-[#C5C5D7]',
          bg: 'bg-purple-50',
          badgeBg: 'bg-purple-600',
          buttonBg: 'bg-purple-600 hover:bg-purple-700',
          selectedBorder: 'border-purple-500',
          dotColor: 'bg-purple-500',
          selectedBg: 'bg-purple-50'
        };
      case 'PREMIUM':
        return {
          border: 'border-[#C5C5D7]',
          bg: 'bg-amber-50',
          badgeBg: 'bg-amber-600',
          buttonBg: 'bg-amber-600 hover:bg-amber-700',
          selectedBorder: 'border-amber-500',
          dotColor: 'bg-amber-500',
          selectedBg: 'bg-amber-50'
        };
      default:
        return {
          border: 'border-[#C5C5D7]',
          bg: 'bg-gray-50',
          badgeBg: 'bg-gray-600',
          buttonBg: 'bg-gray-600 hover:bg-gray-700',
          selectedBorder: 'border-gray-500',
          dotColor: 'bg-gray-500',
          selectedBg: 'bg-gray-50'
        };
    }
  };

  const styles = getCardStyles();

  return (
    <div 
      className={`block md:hidden lg:hidden rounded-xl border-2 p-4 sm:p-5 relative transition-all duration-200 cursor-pointer ${
        isSelected 
          ? `${styles.selectedBorder} ${styles.selectedBg}` 
          : `${styles.border} bg-white`
      }`}
      style={{
        borderColor: isSelected ? undefined : '#C5C5D7'
      }}
      onMouseEnter={(e) => {
        if (!isSelected) {
          e.currentTarget.style.borderColor = '#001B85';
        }
      }}
      onMouseLeave={(e) => {
        if (!isSelected) {
          e.currentTarget.style.borderColor = '#C5C5D7';
        }
      }}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.();
        }
      }}
    >
      {/* SELECTED Badge - Top Left */}
      {isSelected && (
        <div className="absolute top-2 sm:top-3 left-2 sm:left-3">
          <span className="text-[10px] sm:text-xs font-bold text-blue-600 bg-blue-100 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full">
            SELECTED
          </span>
        </div>
      )}

      {/* Select Button - Top Right Corner with Blue Dot */}
      <button
        className={`absolute top-2 sm:top-3 right-2 sm:right-3 w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 transition-all duration-200 flex items-center justify-center ${
          isSelected 
            ? 'border-blue-500 bg-white' 
            : 'border-[#C5C5D7] bg-white hover:border-[#001B85]'
        }`}
        onClick={(e) => {
          e.stopPropagation();
          onSelect?.();
        }}
        aria-label="Select fare"
      >
        {isSelected ? (
          <div className="w-4 h-4 sm:w-5 sm:h-5 bg-blue-500 rounded-full animate-scale-in"></div>
        ) : (
          <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-[#C5C5D7] rounded-full hover:border-[#001B85]"></div>
        )}
      </button>

      {(isPopular || badge) && !isSelected && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <span className={`${isPopular ? 'bg-gradient-to-r from-orange-400 to-orange-500' : styles.badgeBg} text-white text-[10px] sm:text-xs font-bold px-3 sm:px-4 py-0.5 sm:py-1 rounded-full`}>
            {isPopular ? 'MOST POPULAR' : badge}
          </span>
        </div>
      )}

      <div className="mb-2 sm:mb-3 pr-8 sm:pr-10">
        <h4 className="text-lg sm:text-xl font-bold text-gray-800">{title}</h4>
        {subtitle && <p className="text-[10px] sm:text-xs text-gray-500">{subtitle}</p>}
      </div>

      <ul className="space-y-1.5 sm:space-y-2 mb-3 sm:mb-4">
        {features.map((feature, index) => {
          const isHighlighted = feature.includes('Free') || feature.includes('Complimentary');
          return (
            <li key={index} className="flex items-start text-xs sm:text-sm">
              <svg 
                className={`w-3 h-3 sm:w-4 sm:h-4 mt-0.5 mr-1.5 sm:mr-2 flex-shrink-0 ${isHighlighted ? 'text-green-500' : 'text-gray-400'}`}
                fill="currentColor" 
                viewBox="0 0 20 20"
              >
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span className={isHighlighted ? 'text-gray-800 font-medium' : 'text-gray-600'}>
                {feature}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center justify-between mt-3 sm:mt-4 pt-2 sm:pt-3 border-t border-gray-100">
        <div>
          <div className="text-[10px] sm:text-xs text-gray-400">Starting from</div>
          <div className="text-xl sm:text-2xl font-bold text-[#EF4444]">{price}</div>
        </div>
      </div>
    </div>
  );
};

export default FareCard;