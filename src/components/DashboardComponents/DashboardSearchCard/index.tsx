import { Plane, Building2, Palmtree, FileText, Shield, Car, MoreHorizontal } from 'lucide-react';
import { useState } from 'react';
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
  const [showMobileTabs, setShowMobileTabs] = useState(false);
  return (
    <>
      {/* MOBILE VIEW */}
      <div
        className="relative z-20 mx-auto w-full flex flex-col backdrop-blur-md lg:hidden"
        style={{
          minHeight: '357px',
          maxWidth: '991px',
          width: '100%',
          borderRadius: '19.18px',
          borderWidth: '0.8px',
          padding: '18px',
          gap: '24px',
          background: '#FFFFFF26',
          borderTop: '0.8px solid #FFFFFF4D',
          borderColor: 'rgba(255,255,255,0.2)',
          boxShadow: '0px 15.99px 47.96px 0px #0000004D',
          marginTop: '-20px',
        }}
      >
        <div className="flex-1 flex flex-col">
          {activeTab === 'flights' && <FlightSearchSection onFlightSearch={onFlightSearch} />}
          {activeTab === 'hotels' && <HotelSearchSection />}
          {activeTab === 'cabs' && <CabSearchSection />}
          {['visa', 'tours'].includes(activeTab) && <VisaSearchSection activeTab={activeTab} />}
          {activeTab === 'insurance' && <InsuranceSearchSection />}
        </div>
      </div>

      {/* DESKTOP VIEW */}
      <div
        className="hidden lg:flex relative z-20 mx-auto flex-col bg-white"
        style={{
          width: '1100px',
          height: '315px',
          borderRadius: '15px',
          borderWidth: '1px',
          borderColor: '#e5d9c5',
          boxShadow: '0px 15.99px 47.96px 0px #0000004D',
          transform: 'translateY(-20px)',
          transition: 'transform 0.3s ease-in-out',
          paddingTop: '18px'
        }}
      >
        <div
            className="mx-auto flex items-center justify-between bg-white overflow-visible"
            style={{
                width: '1050px',
                height: '55px',
                borderRadius: '16px',
                borderWidth: '0.67px',
                borderColor: '#e5d9c5',
                padding: '0 8px'
            }}
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => onTabChange(tab.key)}
                className={`flex items-center gap-2 px-6 py-2 rounded-[12px] text-sm font-semibold transition-all duration-300 whitespace-nowrap ${isActive
                    ? 'bg-[#8b2323] text-white shadow-sm'
                    : 'bg-transparent text-[#2c3e50] hover:bg-gray-50'
                  }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#2c3e50]'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 flex flex-col w-full h-full relative">
          {activeTab === 'flights' && <FlightSearchSection onFlightSearch={onFlightSearch} />}
          {activeTab === 'hotels' && <HotelSearchSection />}
          {activeTab === 'cabs' && <CabSearchSection />}
          {['visa', 'tours'].includes(activeTab) && <VisaSearchSection activeTab={activeTab} />}
          {activeTab === 'insurance' && <InsuranceSearchSection />}
        </div>
      </div>
    </>
  );
}