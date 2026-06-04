import { Plane, Building2, Palmtree, FileText, Shield, Car } from 'lucide-react';
import FlightSearchSection from './FlightSearchSection';
import HotelSearchSection from './HotelSearchSection';
import VisaSearchSection from './VisaSearchSection';
import InsuranceSearchSection from './InsuranceSearchSection';
import CabSearchSection from './CabSearchSection';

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
];

export default function DashboardSearchCard({
  activeTab,
  onTabChange,
  onFlightSearch,
}: DashboardSearchCardProps) {
  return (
    <div
      className="relative z-20 mx-auto w-full flex flex-col backdrop-blur-md md:max-w-5xl"
      style={{
        minHeight: '150px',
        maxWidth: '1100px',
        borderRadius: '19.18px',
        borderWidth: '0.8px',
        padding: '18px',
        gap: '24px',
        background: '#FFFFFF',
        borderTop: '0.8px solid #FFFFFF4D',
        borderColor: 'rgba(255,255,255,0.2)',
        boxShadow: '0px 15.99px 47.96px 0px #0000004D',
        transform: 'translateY(-20px)',
        transition: 'transform 0.3s ease-in-out',
        transform: 'translateY(-20px)',
        transition: 'transform 0.3s ease-in-out',
      }}
    >
      {/* Tab bar */}
      <div
        className="flex items-center overflow-x-auto no-scrollbar thin-scrollbar pb-1"
        style={{
          backgroundColor: '#FAF5F5',
          border: '1px solid #D4AF37',
          borderRadius: '12px',
          padding: '8px',
          gap: '60px',
        }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => onTabChange(tab.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 whitespace-nowrap ${isActive
                ? 'bg-[#A83A3A] text-white shadow-md transform scale-105'
                : 'bg-transparent text-black border border-gray-300 hover:bg-gray-100'
                }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-black'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 flex flex-col">
        {activeTab === 'flights' && <FlightSearchSection onFlightSearch={onFlightSearch} />}
        {activeTab === 'hotels' && <HotelSearchSection />}
        {activeTab === 'cabs' && <CabSearchSection />}
        {['visa', 'tours'].includes(activeTab) && <VisaSearchSection activeTab={activeTab} />}
        {activeTab === 'insurance' && <InsuranceSearchSection />}
      </div>
    </div>
  );
}