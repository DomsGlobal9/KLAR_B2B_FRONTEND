import { Link } from 'react-router-dom';
import { ROUTES } from '../../../routes/routes.config';

const HotelFooter = () => {
  const textStyle = {
    color: '#5E616E',
    fontFamily: '"M PLUS 1p", sans-serif',
    fontSize: '12px',
    fontStyle: 'normal' as const,
    fontWeight: 400,
    lineHeight: '18px',
  };

  const flexRowStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    flexShrink: 0,
    height: '18px',
    flexWrap: 'wrap' as const,
  };

  return (
    <footer className="w-full bg-white pt-10 pb-12 mt-16 px-6 border-t border-gray-100">
      <div className="max-w-[1440px] mx-auto flex flex-col items-center">
        {/* Important Links Section */}
        <div className="mb-10 w-full flex flex-col items-center">
          <h4 className="text-[#3E4149] font-bold text-sm mb-4 text-center w-full" style={{ fontFamily: '"M PLUS 1p", sans-serif' }}>
            Important Links
          </h4>
          <div style={{ ...textStyle, ...flexRowStyle }} className="w-full justify-center">
            <a href="#" className="hover:text-blue-600 transition-colors whitespace-nowrap">Hotel Deals</a>
            <a href="#" className="hover:text-blue-600 transition-colors whitespace-nowrap">Free Cancellation Policy</a>
            <a href="#" className="hover:text-blue-600 transition-colors whitespace-nowrap">Pay at Hotel</a>
            <a href="#" className="hover:text-blue-600 transition-colors whitespace-nowrap">GST Invoice Hotels</a>
            <a href="#" className="hover:text-blue-600 transition-colors whitespace-nowrap">Corporate Booking</a>
            <a href="#" className="hover:text-blue-600 transition-colors whitespace-nowrap">Last Minute Hotel Deals</a>
            <a href="#" className="hover:text-blue-600 transition-colors whitespace-nowrap">5 Star Hotels</a>
            <a href="#" className="hover:text-blue-600 transition-colors whitespace-nowrap">4 Star Hotels</a>
            <a href="#" className="hover:text-blue-600 transition-colors whitespace-nowrap">3 Star Hotels</a>
          </div>
        </div>

        {/* Separator */}
        <div className="w-full h-[1px] bg-[#EEF0F2] mb-8"></div>

        {/* Bottom Section */}
        <div style={{ ...textStyle, ...flexRowStyle, gap: '24px' }} className="w-full justify-center">
          <span className="whitespace-nowrap">© 2025 Flight. All brands are trademarks of their respective owners.</span>
          
          <div className="flex gap-4">
            <Link to={ROUTES.PRIVACY_POLICY} className="hover:text-blue-600 transition-colors whitespace-nowrap">Privacy Policy</Link>
            <Link to={ROUTES.TERMS_AND_CONDITIONS} className="hover:text-blue-600 transition-colors whitespace-nowrap">Terms of Use</Link>
            <a href="#" className="hover:text-blue-600 transition-colors whitespace-nowrap">Careers</a>
            <a href="#" className="hover:text-blue-600 transition-colors whitespace-nowrap">Customer Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default HotelFooter;
