import { Plane, Building2, Palmtree, FileText, Shield, Car, Ship, PlaneLanding, BookUser } from 'lucide-react';
import FlightSearchSection from './FlightSearchSection';
import HotelSearchSection from './HotelSearchSection';
import VisaSearchSection from './VisaSearchSection';
import InsuranceSearchSection from './InsuranceSearchSection';
import CabSearchSection from './CabSearchSection';
import ToursAndPackagesSearchSection from './ToursAndPackagesSearchSection';
import CruiseSearchSection from './CruiseSearchSection';
import ChartersSearchSection from './ChartersSearchSection';
import PassportServiceSearchSection from './PassportServiceSearchSection';


interface DashboardSearchCardProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onFlightSearch: ((params: any) => void) | undefined;
}

const TABS = [
  { key: 'flights', label: 'Flights', icon: Plane },
  { key: 'hotels', label: 'Hotels', icon: Building2 },
  { key: 'tours', label: 'Tours & packages', icon: Palmtree },
  { key: 'cabs', label: 'Cabs', icon: Car },
  { key: 'visa', label: 'Visa', icon: FileText },
  { key: 'insurance', label: 'Insurance', icon: Shield },
  {key: 'cruise', label: "Cruise", icon: Ship},
  {key: "charters", label: "Charters", icon: PlaneLanding},
  {key: 'passport', label: "Passport",icon: BookUser}
];

export default function DashboardSearchCard({
  activeTab,
  onTabChange,
  onFlightSearch,
}: DashboardSearchCardProps) {
  return (
    <div
      className="relative z-20 mx-auto w-full max-w-[1100px] flex flex-col backdrop-blur-md p-4 md:p-[18px] gap-4 md:gap-[24px]"
      style={{
        minHeight: '150px',
        borderRadius: '19.18px',
        borderWidth: '0.8px',
        background: '#FFFFFF',
        borderTop: '0.8px solid #FFFFFF4D',
        borderColor: 'rgba(255,255,255,0.2)',
        boxShadow: '0px 15.99px 47.96px 0px #0000004D',
        transform: 'translateY(-20px)',
        transition: 'transform 0.3s ease-in-out',
      }}
    >
      {/* Tab bar - Centered with items-center and reduced padding */}
      <div
        className="flex items-center overflow-x-auto no-scrollbar thin-scrollbar bg-[#FAF5F5] border border-[#D4AF37] rounded-xl py-2 px-2 gap-2 md:gap-3"
        style={{
          boxShadow: '0 4px 12px rgba(9, 7, 0, 0.2)',
          minHeight: '60px',
          justifyContent: 'flex-start',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => onTabChange(tab.key)}
              className={`flex items-center gap-2 px-3 md:px-4 py-2 rounded-full text-xs md:text-sm font-semibold transition-all duration-300 whitespace-nowrap ${isActive
                ? 'bg-[#7F0909] text-white border-2 border-[#7F0909] shadow-md transform scale-105'
                : 'bg-transparent text-black border border-gray-300 hover:bg-gray-100'
                }`}
            >
              <Icon
                className={`w-3.5 h-3.5 md:w-4 md:h-4 ${isActive ? 'text-[#FFFFFF]' : 'text-black'
                  }`}
              />
              <span className={isActive ? 'text-[#FFFFFF]' : 'text-black'}>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 flex flex-col">
        {activeTab === 'flights' && <FlightSearchSection onFlightSearch={onFlightSearch} />}
        {activeTab === 'hotels' && <HotelSearchSection />}
        {activeTab === 'cabs' && <CabSearchSection />}
        {activeTab === 'tours' && <ToursAndPackagesSearchSection onToursSearch={undefined} />}
        {activeTab === 'visa' && <VisaSearchSection />}
        {activeTab === 'insurance' && <InsuranceSearchSection />}
        {activeTab === 'cruise' && <CruiseSearchSection />}
        {activeTab === 'charters' && <ChartersSearchSection />}
        {activeTab === 'passport' && <PassportServiceSearchSection />}
      </div>
    </div>
  );
}
