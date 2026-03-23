import React, { useState } from 'react';
import TabNavigation from './TabNavigation';
import FlightSearchForm from './FlightSearch/FlightSearchForm';
import HotelSearchForm from './HotelSearch/HotelSearchForm';
import TourSearchForm from './TourSearch/TourSearchForm';
import VisaSearchForm from './VisaSearch/VisaSearchForm';
import InsurancePlaceholder from './Insurance/InsurancePlaceholder';
import { useFlightSearch } from './useFlightSearch';
import { useHotelSearch } from './useHotelSearch';
import type { DashboardSearchCardProps } from '@/types/dashboard/dashboard.searchCard';

export default function DashboardSearchCard({
  activeTab,
  onTabChange,
  onFlightSearch,
}: DashboardSearchCardProps) {
  const [bookForGroup, setBookForGroup] = useState(false);
  const flightSearch = useFlightSearch(onFlightSearch);
  const hotelSearch = useHotelSearch();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-8 mb-12">
        <TabNavigation activeTab={activeTab} onTabChange={onTabChange} />

        <div className="space-y-6">
          {activeTab === 'flights' && (
            <FlightSearchForm {...flightSearch} />
          )}

          {activeTab === 'hotels' && (
            <HotelSearchForm
              {...hotelSearch}
              bookForGroup={bookForGroup}
              onBookForGroupChange={setBookForGroup}
            />
          )}

          {activeTab === 'tours' && <TourSearchForm />}
          {activeTab === 'visa' && <VisaSearchForm />}
          {activeTab === 'insurance' && <InsurancePlaceholder />}
        </div>
      </div>
    </div>
  );
}