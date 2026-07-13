import {
  Bell,
  Plane,
  MapPin,
  Tag,
  Star,
  Heart,
  Award,
  Headphones,
  CreditCard,
  Shield,
} from 'lucide-react';
import Footer from '@/components/layout/Footer';
import Calender from '/logo/Calender.png';
import Headset from '/logo/HeadSet.png';
import Lock from '/logo/Lock.png';
import Pentagon2 from '/logo/Pentagon2.png';
import Flight1 from '/images/Flight1.png';
import Flight2 from '/images/Flight2.png';
import Flight3 from '/images/Flight3.png';
import Flight4 from '/images/Flight4.png';
import { useNavigate } from 'react-router-dom';
import HelpSection from './HelpSection';

export default function FlightsContent() {
  return (
    <div className="bg-white">
      {/* Curated Collection Section */}
      <div className="text-center mt-16 mb-8">
        <div className="flex justify-center mb-4">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#1A1F4D] bg-transparent"
            style={{
              background:
                'radial-gradient(50% 100% at 50% 50%, rgba(255, 255, 255, 0.217) 0%, rgba(212, 175, 55, 0.175) 100%)',
            }}
          >
            <img src="/logo/Flight.png" alt="Flight" className="w-5 h-5 object-contain" />
            <span className="text-[#1A1F4D] text-md font-semibold tracking-wider">
              FLIGHT BOOKINGS
            </span>
          </div>
        </div>

        <h3
          className="text-center mb-3"
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 600,
            fontStyle: 'normal',
            fontSize: '36px',
            lineHeight: '60px',
            letterSpacing: '-1px',
            textAlign: 'center',
            color: '#1A1F4D',
          }}
        >
          BOOK YOUR FLIGHTS
        </h3>
        <p
          className="text-center mb-6"
          style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 400,
            fontSize: '20px',
            lineHeight: '24px',
            color: '#45556C',
          }}
        >
          Choose your trip. Find the best flights and experience the journey in comfort
        </p>

        <div className="flex items-center justify-center gap-4 mb-10">
          <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
          <div className="flex flex-col items-center gap-0">
            <Star className="w-4 h-4" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
            <Star className="w-2.5 h-2.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
          </div>
          <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Best Price Guarantee */}
          <div className="rounded-xl p-4 text-left hover:shadow-lg transition-shadow duration-300 flex items-start gap-4">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: '#DBEAFE' }}
            >
              <img src={Pentagon2} alt="Best Price" className="w-5 h-5 object-contain" />
            </div>
            <div>
              <h4
                className="text-[#1A1F4D] font-semibold text-base mb-1"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Best Price Guarantee
              </h4>
              <p className="text-[#45556C] text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>
                Get the best rates for your next journey.
              </p>
            </div>
          </div>

          {/* 24/7 Support */}
          <div className="rounded-xl p-4 text-left hover:shadow-lg transition-shadow duration-300 flex items-start gap-4">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: '#FEF9C3' }}
            >
              <img src={Calender} alt="24/7 Support" className="w-5 h-5 object-contain" />
            </div>
            <div>
              <h4
                className="text-[#1A1F4D] font-semibold text-base mb-1"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                24/7 Support
              </h4>
              <p className="text-[#45556C] text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>
                Round-the-clock assistance for your travel.
              </p>
            </div>
          </div>

          {/* Flexible Booking */}
          <div className="rounded-xl p-4 text-left hover:shadow-lg transition-shadow duration-300 flex items-start gap-4">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: '#DCFCE7' }}
            >
              <img src={Headset} alt="Flexible Booking" className="w-5 h-5 object-contain" />
            </div>
            <div>
              <h4
                className="text-[#1A1F4D] font-semibold text-base mb-1"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Flexible Booking
              </h4>
              <p className="text-[#45556C] text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>
                Change or cancel with flexible options.
              </p>
            </div>
          </div>

          {/* Secure Payments */}
          <div className="rounded-xl p-4 text-left hover:shadow-lg transition-shadow duration-300 flex items-start gap-4">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: '#FEE2E2' }}
            >
              <img src={Lock} alt="Secure Payments" className="w-5 h-5 object-contain" />
            </div>
            <div>
              <h4
                className="text-[#1A1F4D] font-semibold text-base mb-1"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Secure Payments
              </h4>
              <p className="text-[#45556C] text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>
                Your payment information is always safe with us.
              </p>
            </div>
            <div className="w-1 shrink-0 md:hidden" />
          </div>
        </div>
      </div>

      {/* Images Section - 2 images per row */}
      <div className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {/* Domestic Flights */}
          <div
            onClick={() => window.location.href = '/'}
            className="relative rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 group cursor-pointer"
          >
            <img
              src={Flight1}
              alt="Domestic Flights"
              className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {/* Tag at top-right */}
            <div className="absolute top-4 right-4">
              <span className="text-xs font-semibold bg-[#272E7C] text-white px-3 py-1 rounded-full shadow-lg">
                BEST FARES
              </span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-semibold mb-2">Domestic Flights</h3>
              </div>
              <span className="text-xs opacity-80">
                Explore top destinations across the country.
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  window.location.href = '/';
                }}
                className="text-[#D4AF37] font-medium text-sm hover:text-blue-300 transition-colors flex items-center gap-1"
              >
                View Flights →
              </button>
            </div>
          </div>

          {/* International Flights */}
          <div
            onClick={() => window.location.href = '/'}
            className="relative rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 group cursor-pointer"
          >
            <img
              src={Flight2}
              alt="International Flights"
              className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {/* Tag at top-right */}
            <div className="absolute top-4 right-4">
              <span className="text-xs font-semibold bg-[#272E7C] text-white px-3 py-1 rounded-full shadow-lg">
                POPULAR
              </span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-semibold mb-2">International Flights</h3>
              </div>
              <span className="text-xs opacity-80">
                Fly to your favorite international destinations with ease.
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  window.location.href = '/';
                }}
                className="text-[#D4AF37] font-medium text-sm hover:text-blue-300 transition-colors flex items-center gap-1"
              >
                View Flights →
              </button>
            </div>
          </div>

          {/* Business Class */}
          <div
            onClick={() => window.location.href = '/'}
            className="relative rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 group cursor-pointer"
          >
            <img
              src={Flight3}
              alt="Business Class"
              className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {/* Tag at top-right */}
            <div className="absolute top-4 right-4">
              <span className="text-xs font-semibold bg-[#272E7C] text-white px-3 py-1 rounded-full shadow-lg">
                PREMIUM
              </span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-semibold mb-2">Business Class</h3>
              </div>
              <span className="text-xs opacity-80">
                Experience luxury and comfort in every journey with us.
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  window.location.href = '/';
                }}
                className="text-[#D4AF37] font-medium text-sm hover:text-blue-300 transition-colors flex items-center gap-1"
              >
                View Flights →
              </button>
            </div>
          </div>

          {/* Last Minute Deals */}
          <div
            onClick={() => window.location.href = '/'}
            className="relative rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 group cursor-pointer"
          >
            <img
              src={Flight4}
              alt="Last Minute Deals"
              className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {/* Tag at top-right */}
            <div className="absolute top-4 right-4">
              <span className="text-xs font-semibold bg-[#272E7C] text-white px-3 py-1 rounded-full shadow-lg">
                DEALS
              </span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-semibold mb-2">Last Minute Deals</h3>
              </div>
              <span className="text-xs opacity-80">
                Grab exclusive last-minute deals on popular routes.
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  window.location.href = '/';
                }}
                className="text-[#D4AF37] font-medium text-sm hover:text-blue-300 transition-colors flex items-center gap-1"
              >
                View Flights →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Help Section */}
      <HelpSection />

      <Footer />
    </div>
  );
}
