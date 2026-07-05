import { useNavigate } from 'react-router-dom';
import { encodeRoomsToUrl } from '@/utils/hotelUtils';

const FooterLinks = () => {
  const navigate = useNavigate();

  const getTomorrowStr = () => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  };

  const getDayAfterStr = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return getTomorrowStr();
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  };

  const handleDestinationClick = (e: React.MouseEvent, destName: string) => {
    e.preventDefault();
    const checkIn = getTomorrowStr();
    const checkOut = getDayAfterStr(checkIn);
    const rooms = [{ numberOfRoom: 1, Adults: 2, Children: 0, childrenAges: [], paxes: [] }];
    const roomsStr = encodeRoomsToUrl(rooms);

    const searchParams = {
      location: destName,
      destinationCode: '',
      checkIn,
      checkOut,
      rooms,
      bookForGroup: false,
    };

    sessionStorage.setItem('hotelSearchParams', JSON.stringify(searchParams));
    sessionStorage.removeItem('hotelSearchResults');

    const searchUrl = `/hotels/search?city=${encodeURIComponent(destName)}&destCode=&checkin=${checkIn}&checkout=${checkOut}&rooms=${roomsStr}`;
    navigate(searchUrl, { state: { triggerSearch: true } });
  };

  return (
    <div className="border-b border-gray-200 bg-white">
      <div className="w-full px-4 sm:px-6 lg:px-12 py-10 text-[13px] text-gray-600">
        <div className="space-y-8">
          {/* KLAR TRAVELS */}
          <div>
            <h3 className="font-semibold text-[20px] uppercase tracking-wide text-black mb-2">
              KLAR TRAVELS
            </h3>
            <div className="flex flex-wrap gap-x-2 gap-y-1 text-[15px]">
              <a href="/customer-support" className="hover:text-black">
                Customer Support
              </a>
              <a href="/payment-security" className="hover:text-black">
                Payment Security
              </a>
              <a href="/privacy-policy" className="hover:text-black">
                Privacy Policy
              </a>
              <a href="/cookie-policy" className="hover:text-black">
                Cookie Policy
              </a>
              <a href="/terms-and-conditions" className="hover:text-black">
                Terms of Service
              </a>
              <a href="/escalation" className="hover:text-black">
                Escalation Channel
              </a>
              <a href="/report-security" className="hover:text-black">
                Report Security Issues
              </a>
            </div>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h3 className="font-semibold text-[20px] uppercase tracking-wide text-black mb-2">
              QUICK LINKS
            </h3>
            <div className="flex flex-wrap gap-x-2 gap-y-1 text-[15px]">
              <span
                onClick={() => window.location.href = '/'}
                className="cursor-pointer text-[#555555] hover:text-black transition-colors"
              >
                Delhi Chennai Flights
              </span>
              <span
                onClick={() => window.location.href = '/'}
                className="cursor-pointer text-[#555555] hover:text-black transition-colors"
              >
                Delhi Mumbai Flights
              </span>
              <span
                onClick={() => window.location.href = '/'}
                className="cursor-pointer text-[#555555] hover:text-black transition-colors"
              >
                Delhi Goa Flights
              </span>
              <span
                onClick={() => window.location.href = '/'}
                className="cursor-pointer text-[#555555] hover:text-black transition-colors"
              >
                Chennai Mumbai Flights
              </span>
              <span
                onClick={() => window.location.href = '/'}
                className="cursor-pointer text-[#555555] hover:text-black transition-colors"
              >
                Mumbai Hyderabad Flights
              </span>
              <span
                onClick={() => window.location.href = '/'}
                className="cursor-pointer text-[#555555] hover:text-black transition-colors"
              >
                Kolkata to Pune Flights
              </span>
              <span
                onClick={() => window.location.href = '/'}
                className="cursor-pointer text-[#555555] hover:text-black transition-colors"
              >
                Bengaluru to Guwahati Flights
              </span>
              <span
                onClick={() => window.location.href = '/'}
                className="cursor-pointer text-[#555555] hover:text-black transition-colors"
              >
                Cheap Flights
              </span>
              <span
                onClick={() => window.location.href = '/'}
                className="cursor-pointer text-[#555555] hover:text-black transition-colors"
              >
                Hotels in Goa
              </span>
              <span
                onClick={() => window.location.href = '/'}
                className="cursor-pointer text-[#555555] hover:text-black transition-colors"
              >
                Hotels in Mumbai
              </span>
            </div>
          </div>

          {/* ABOUT THE SITE */}
          <div>
            <h3 className="font-semibold text-[20px] uppercase tracking-wide text-black mb-2">
              ABOUT THE SITE
            </h3>
            <div className="flex flex-wrap gap-x-2 gap-y-1 text-[15px]">
              <a href="/customer-support" className="hover:text-black">
                Customer Support
              </a>
              <a href="/payment-security" className="hover:text-black">
                Payment Security
              </a>
              <a href="/privacy-policy" className="hover:text-black">
                Privacy Policy
              </a>
              <a href="/cookie-policy" className="hover:text-black">
                Cookie Policy
              </a>
              <a href="/terms-and-conditions" className="hover:text-black">
                Terms of Service
              </a>
            </div>
          </div>

          {/* IMPORTANT LINKS */}
          <div>
            <h3 className="font-semibold text-[20px] uppercase tracking-wide text-black mb-2">
              IMPORTANT LINKS
            </h3>
            <div className="flex flex-wrap gap-x-2 gap-y-1 text-[15px]">
              <a href="#" className="hover:text-black">
                Cheap Flights
              </a>
              <a href="#" className="hover:text-black">
                Domestic Airlines
              </a>
              <a href="#" className="hover:text-black">
                International Airlines
              </a>
              <a href="#" className="hover:text-black">
                Trip Ideas
              </a>
              <a href="#" className="hover:text-black">
                Popular Destinations
              </a>
              <a href="#" className="hover:text-black">
                Resorts in Udaipur
              </a>
              <a href="#" className="hover:text-black">
                Hotels in Thailand
              </a>
            </div>
          </div>

          {/* CORPORATE TRAVEL */}
          <div>
            <h3 className="font-semibold text-[20px] uppercase tracking-wide text-black mb-2">
              CORPORATE TRAVEL
            </h3>
            <div className="flex flex-wrap gap-x-2 gap-y-1 text-[15px]">
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                Business Travel
              </span>
              <span 
              onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                Corporate Travel
              </span>
              <span 
              onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                Corporate Travel Management
              </span>
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                Corporate Hotel Booking
              </span>
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                GST on Hotel Rooms
              </span>
            </div>
          </div>

          {/* PRODUCT OFFERING */}
          <div>
            <h3 className="font-semibold text-[20px] uppercase tracking-wide text-black mb-2">
              PRODUCT OFFERING
            </h3>
            <div className="flex flex-wrap gap-x-2 gap-y-1 text-[15px]">
              <a href="#" className="hover:text-black">
                Flights
              </a>
              <a href="#" className="hover:text-black">
                Hotels
              </a>
              <a href="#" className="hover:text-black">
                Activities
              </a>
              <a href="#" className="hover:text-black">
                Holiday Packages
              </a>
              <a href="#" className="hover:text-black">
                Travel Insurance
              </a>
            </div>
          </div>

          {/* TOP HOTELS IN INDIA */}
          {/* <div>
            <h3 className="font-semibold text-[20px] uppercase tracking-wide text-black mb-2">
              TOP HOTELS IN INDIA
            </h3>
            <div className="flex flex-wrap gap-x-2 gap-y-1 text-[15px]">
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                Fairmont Jaipur
              </span>
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                ITC Grand Chola
              </span>
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                The Oberoi Udaivilas
              </span>
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                The Leela Palace
              </span>
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                Taj Bengal
              </span>
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                The Westin Goa
              </span>
            </div>
          </div> */}

          {/* TOP INTERNATIONAL HOTELS */}
          {/* <div>
            <h3 className="font-semibold text-[20px] uppercase tracking-wide text-black mb-2">
              TOP INTERNATIONAL HOTELS
            </h3>
            <div className="flex flex-wrap gap-x-2 gap-y-1 text-[15px]">
              <span className="cursor-not-allowed text-gray-400" title="Coming Soon">
                Marina Bay Sands
              </span>
              <span className="cursor-not-allowed text-gray-400" title="Coming Soon">
                Burj Al Arab
              </span>
              <span className="cursor-not-allowed text-gray-400" title="Coming Soon">
                The Palm Dubai
              </span>
              <span className="cursor-not-allowed text-gray-400" title="Coming Soon">
                Bangkok Palace Hotel
              </span>
              <span className="cursor-not-allowed text-gray-400" title="Coming Soon">
                Hilton Pattaya
              </span>
            </div>
          </div> */}

          {/* VISA OFFERING */}
          <div>
            <h3 className="font-semibold text-[20px] uppercase tracking-wide text-black mb-2">
              VISA OFFERING
            </h3>
            <div className="flex flex-wrap gap-x-2 gap-y-1 text-[15px]">
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                Australia Visa
              </span>
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                Canada Visa
              </span>
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                Dubai Visa
              </span>
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                France Visa
              </span>
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                Germany Visa
              </span>
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                Singapore Visa
              </span>
              <span 
               onClick={() => window.location.href = '/'}
              className="cursor-pointer text-[#555555] hover:text-black transition-colors">
                UK Visa
              </span>
            </div>
          </div>

          {/* HOTELS */}
          <div>
            <h3 className="font-semibold text-[20px] uppercase tracking-wide text-black mb-2">
              BOOK HOTELS IN INDIA FROM TOP DESTINATIONS
            </h3>
            <div className="flex flex-wrap gap-x-2 gap-y-1 text-[15px]">
              <a
                href="#"
                onClick={(e) => handleDestinationClick(e, 'Goa')}
                className="hover:text-black"
              >
                Hotels in Goa
              </a>
              <a
                href="#"
                onClick={(e) => handleDestinationClick(e, 'Delhi')}
                className="hover:text-black"
              >
                Hotels in Delhi
              </a>
              <a
                href="#"
                onClick={(e) => handleDestinationClick(e, 'Mumbai')}
                className="hover:text-black"
              >
                Hotels in Mumbai
              </a>
              <a
                href="#"
                onClick={(e) => handleDestinationClick(e, 'Bangalore')}
                className="hover:text-black"
              >
                Hotels in Bangalore
              </a>
              <a
                href="#"
                onClick={(e) => handleDestinationClick(e, 'Hyderabad')}
                className="hover:text-black"
              >
                Hotels in Hyderabad
              </a>
              <a
                href="#"
                onClick={(e) => handleDestinationClick(e, 'Chennai')}
                className="hover:text-black"
              >
                Hotels in Chennai
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FooterLinks;
