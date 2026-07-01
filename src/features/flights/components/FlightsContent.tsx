import Footer from '@/components/layout/Footer';
import Calender from '../../../../public/logo/Calender.png';
import Headset from '../../../../public/logo/HeadSet.png';
import Lock from '../../../../public/logo/Lock.png';
import Pentagon2 from '../../../../public/logo/Pentagon2.png';
import HelpSection from './HelpSection';
import FlyFlight from './FlyFlight';
import PopularDestinations from './PopularDestinations';
import ChooseYourSpace from './ChooseYourSpace';
import TravelPartner from './TravelPartner';

export default function FlightsContent() {
  return (
    <div className="bg-white">
      {/* Curated Collection Section */}
      <div className="text-center mt-16 mb-8">
      </div>
      <div className="max-w-7xl mx-auto px-4 pb-16">
        <div className="max-w-7xl mx-auto px-4 pb-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8 max-w-6xl mx-auto">
            {/* Best Price Guarantee */}
            <div className="rounded-xl p-4 text-left hover:shadow-lg transition-shadow duration-300 flex items-start gap-4 bg-white">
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
            <div className="rounded-xl p-4 text-left hover:shadow-lg transition-shadow duration-300 flex items-start gap-4 bg-white">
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
            <div className="rounded-xl p-4 text-left hover:shadow-lg transition-shadow duration-300 flex items-start gap-4 bg-white">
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
            <div className="rounded-xl p-4 text-left hover:shadow-lg transition-shadow duration-300 flex items-start gap-4 bg-white">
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
            </div>
          </div>
        </div>
      </div>

      <FlyFlight/>
      <PopularDestinations/>

      {/* Help Section */}
      <HelpSection />
      <ChooseYourSpace/>
      <TravelPartner/>

      <Footer />
    </div>
  );
}
