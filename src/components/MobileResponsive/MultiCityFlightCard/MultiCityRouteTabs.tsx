// MultiCityRouteTabs.tsx
import React from 'react';

interface MultiCityRouteTabsProps {
  cities: Array<{ from: string; to: string; date: string }>;
  activeTab: number;
  flightCounts: number[];
  onTabChange: (index: number) => void;
}

const MultiCityRouteTabs: React.FC<MultiCityRouteTabsProps> = ({
  cities,
  activeTab,
  flightCounts,
  onTabChange,
}) => {
  return (
    <div className="flex flex-nowrap gap-1 sm:gap-2 mb-4 overflow-x-auto pb-1">
      {cities.map((city, index) => {
        const flightCount = flightCounts[index] || 0;

        return (
          <button
            key={index}
            onClick={() => onTabChange(index)}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap flex-shrink-0 ${
              activeTab === index
                ? 'bg-[#060E49] text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-100 shadow-sm'
            }`}
          >
            <span className="font-semibold">{city.from}</span>
            <span className="mx-1">→</span>
            <span className="font-semibold">{city.to}</span>
            <span className="ml-1 text-[10px] opacity-75">
              ({flightCount})
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default MultiCityRouteTabs;