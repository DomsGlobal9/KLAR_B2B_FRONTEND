import React, { useState } from 'react';
import FlightsContent from '../../features/flights/components/FlightsContent';
import HotelsContent from '../../features/hotels/components/HotelsContent';
import VisaContent from '../../features/visa/components/VisaContent';
import DashboardSearchCard from '../../components/DashboardComponents/DashboardSerachCard';

interface DashboardProps {
  onLogout: () => void;
  onFlightSearch?: (params: {
    tripType: string;
    from: string;
    to: string;
    departureDate: string;
    travelers: string;
    class: string;
    fareType: string;
  }) => void;
}

export default function Dashboard({ onLogout, onFlightSearch }: DashboardProps) {
  const [activeTab, setActiveTab] = useState('flights');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section with Airplane Wing Background */}
      <div className="relative overflow-hidden">
        {/* Background Image - Airplane Wing Sunset */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: 'url(/images/airplane-wing-sky.jpg)',
          }}
        />
        {/* Gradient overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/40 via-purple-900/30 to-pink-900/40" />

        <div className="relative z-10">
          <nav className="bg-transparent backdrop-blur-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-20">
                <div className="flex items-center gap-12">
                  <button className="text-white hover:text-gray-200 transition-colors font-medium">
                    Destinations
                  </button>
                  <button className="text-white hover:text-gray-200 transition-colors font-medium">
                    Experiences
                  </button>
                </div>

                <div className="absolute left-1/2 transform -translate-x-1/2">
                  <img
                    src="/images/klar-logo.png"
                    alt="Klar Travel"
                    className="h-12 w-auto"
                  />
                </div>

                <div className="flex items-center gap-8">
                  <button className="text-white hover:text-gray-200 transition-colors font-medium">
                    Contact Us
                  </button>
                  <button className="text-white hover:text-gray-200 transition-colors font-medium">
                    About Us
                  </button>
                  <button
                    onClick={onLogout}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
                  >
                    Login | Create Account
                  </button>
                </div>
              </div>
            </div>
          </nav>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20">
            <div className="text-center mb-12">
              <h1 className="text-5xl font-bold text-white mb-4">Your Journey Begins Here</h1>
              <p className="text-xl text-white/90">
                Discover amazing destinations and create unforgettable memories
              </p>
            </div>

            <DashboardSearchCard
              activeTab={activeTab}
              onTabChange={setActiveTab}
              onFlightSearch={onFlightSearch}
            />
          </div>
        </div>
      </div>

      {/* Body Section - Results/Content */}
      <div className="bg-gray-50">
        {activeTab === 'flights' && <FlightsContent />}
        {activeTab === 'hotels' && <HotelsContent />}
        {activeTab === 'visa' && <VisaContent />}
      </div>
    </div>
  );
}
