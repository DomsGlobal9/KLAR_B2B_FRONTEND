import React from 'react';

interface HotelSearchBarProps {
  defaultValues?: any;
  onSearch?: (params: any) => void;
  variant?: 'compact' | 'full';
}

export const HotelSearchBar: React.FC<HotelSearchBarProps> = ({
  defaultValues,
  onSearch,
  variant = 'full',
}) => {
  return (
    <div className={`hotel-search-bar ${variant}`}>
      {/* 
        TODO: Implement full search form (destination, check-in, check-out, rooms/guests)
        Uses DestinationAutocomplete, RoomGuestSelector, date pickers 
      */}
      <div>Hotel Search Bar Placeholder</div>
    </div>
  );
};
