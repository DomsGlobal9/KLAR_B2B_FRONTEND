import { useNavigate } from 'react-router-dom';
import { encodeRoomsToUrl } from '@/utils/hotelUtils';
import { getHotelSuggestions } from '@/features/hotels/services/hotelSearchService';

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

  const handleHotelLinkClick = async (e: React.MouseEvent, hotelName: string) => {
    e.preventDefault();
    const checkIn = getTomorrowStr();
    const checkOut = getDayAfterStr(checkIn);
    const rooms = [{ numberOfRoom: 1, Adults: 2, Children: 0, childrenAges: [], paxes: [] }];
    const roomsStr = encodeRoomsToUrl(rooms);

    // Hardcoded mapping for instant redirection and direct details loading
    const HOTEL_MAP: Record<string, { id: string; city: string }> = {
      'Fairmont Jaipur': { id: 'TJ:100000418549', city: 'amer' },
      'ITC Grand Chola': { id: 'TJ:100000430897', city: 'chennai' },
      'The Oberoi Udaivilas': { id: 'TJ:100000000021', city: 'udaipur' },
      'The Leela Palace': { id: 'TJ:100000000223', city: 'bengaluru' },
      'Taj Bengal': { id: 'TJ:100000415274', city: 'kolkata' },
      'The Westin Goa': { id: 'TJ:100000488204', city: 'anjuna' },
      'Marina Bay Sands': { id: 'TJ:100000606085', city: 'singapore' },
      'Burj Al Arab': { id: 'TJ:100000442894', city: 'dubai' },
      'The Palm Dubai': { id: 'TJ:100000457923', city: 'dubai' },
      'Bangkok Palace Hotel': { id: 'TJ:100000583015', city: 'bangkok' },
      'Hilton Pattaya': { id: 'TJ:100000364705', city: 'pattaya' }
    };

    const mapped = HOTEL_MAP[hotelName];
    if (mapped) {
      const hotelId = mapped.id;
      const city = mapped.city;

      const searchParams = {
        location: city,
        destinationCode: '',
        checkIn,
        checkOut,
        rooms,
        bookForGroup: false,
        hotelId: hotelId,
      };
      sessionStorage.setItem('hotelSearchParams', JSON.stringify(searchParams));
      sessionStorage.removeItem('hotelSearchResults');

      navigate(`/hotels/${hotelId}?city=${encodeURIComponent(city)}&checkin=${checkIn}&checkout=${checkOut}&rooms=${roomsStr}`, {
        state: {
          triggerSearch: true,
          hotel: {
            id: hotelId,
            propertyCode: hotelId.replace('TJ:', '').replace('RG:', ''),
            brandCode: '',
            name: hotelName,
            city: city,
            images: [],
            amenities: [],
            address: ''
          },
          searchParams: searchParams
        }
      });
      return;
    }

    try {
      const suggestions = await getHotelSuggestions(hotelName);
      const hotelSuggestion = suggestions.find(
        (s: any) => s.type === 'hotel' || s.hotelId || s.id?.includes(':')
      );

      if (hotelSuggestion) {
        const hotelId = hotelSuggestion.id || hotelSuggestion.hotelId;
        const city = hotelSuggestion.location || hotelSuggestion.city || hotelName;

        const searchParams = {
          location: city,
          destinationCode: hotelSuggestion.destinationCode || '',
          checkIn,
          checkOut,
          rooms,
          bookForGroup: false,
          hotelId: hotelId,
        };
        sessionStorage.setItem('hotelSearchParams', JSON.stringify(searchParams));
        sessionStorage.removeItem('hotelSearchResults');

        navigate(`/hotels/${hotelId}?city=${encodeURIComponent(city)}&checkin=${checkIn}&checkout=${checkOut}&rooms=${roomsStr}`, {
          state: {
            triggerSearch: true,
            hotel: {
              id: hotelId,
              propertyCode: hotelId.replace('TJ:', '').replace('RG:', ''),
              brandCode: '',
              name: hotelName,
              city: city,
              images: [],
              amenities: [],
              address: ''
            },
            searchParams: searchParams
          }
        });
        return;
      }
    } catch (err) {
      console.error('Failed to resolve hotel suggestions:', err);
    }

    // Fallback: general search by name
    const searchParams = {
      location: hotelName,
      destinationCode: '',
      checkIn,
      checkOut,
      rooms,
      bookForGroup: false,
    };
    sessionStorage.setItem('hotelSearchParams', JSON.stringify(searchParams));
    sessionStorage.removeItem('hotelSearchResults');

    const searchUrl = `/hotels/search?city=${encodeURIComponent(hotelName)}&destCode=&checkin=${checkIn}&checkout=${checkOut}&rooms=${roomsStr}`;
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
              <a
                href="#"
                onClick={(e) => handleHotelLinkClick(e, 'Fairmont Jaipur')}
                className="hover:text-[#272E7C] transition-colors duration-200"
              >
                Fairmont Jaipur
              </a>
              <span className="text-gray-300">|</span>
              <a
                href="#"
                onClick={(e) => handleHotelLinkClick(e, 'ITC Grand Chola')}
                className="hover:text-[#272E7C] transition-colors duration-200"
              >
                ITC Grand Chola
              </a>
              <span className="text-gray-300">|</span>
              <a
                href="#"
                onClick={(e) => handleHotelLinkClick(e, 'The Oberoi Udaivilas')}
                className="hover:text-[#272E7C] transition-colors duration-200"
              >
                The Oberoi Udaivilas
              </a>
              <span className="text-gray-300">|</span>
              <a
                href="#"
                onClick={(e) => handleHotelLinkClick(e, 'The Leela Palace')}
                className="hover:text-[#272E7C] transition-colors duration-200"
              >
                The Leela Palace
              </a>
              <span className="text-gray-300">|</span>
              <a
                href="#"
                onClick={(e) => handleHotelLinkClick(e, 'Taj Bengal')}
                className="hover:text-[#272E7C] transition-colors duration-200"
              >
                Taj Bengal
              </a>
              <span className="text-gray-300">|</span>
              <a
                href="#"
                onClick={(e) => handleHotelLinkClick(e, 'The Westin Goa')}
                className="hover:text-[#272E7C] transition-colors duration-200"
              >
                The Westin Goa
              </a>
            </div>
          </div> */}

          {/* TOP INTERNATIONAL HOTELS */}
          {/* <div>
            <h3 className="font-semibold text-[20px] uppercase tracking-wide text-black mb-2">
              TOP INTERNATIONAL HOTELS
            </h3>
            <div className="flex flex-wrap gap-x-2 gap-y-1 text-[15px]">
              <a
                href="#"
                onClick={(e) => handleHotelLinkClick(e, 'Marina Bay Sands Singapore')}
                className="hover:text-[#272E7C] transition-colors duration-200"
              >
                Marina Bay Sands
              </a>
              <span className="text-gray-300">|</span>
              <a
                href="#"
                onClick={(e) => handleHotelLinkClick(e, 'Burj Al Arab Dubai')}
                className="hover:text-[#272E7C] transition-colors duration-200"
              >
                Burj Al Arab
              </a>
              <span className="text-gray-300">|</span>
              <a
                href="#"
                onClick={(e) => handleHotelLinkClick(e, 'The Palm Dubai')}
                className="hover:text-[#272E7C] transition-colors duration-200"
              >
                The Palm Dubai
              </a>
              <span className="text-gray-300">|</span>
              <a
                href="#"
                onClick={(e) => handleHotelLinkClick(e, 'Bangkok Palace Hotel')}
                className="hover:text-[#272E7C] transition-colors duration-200"
              >
                Bangkok Palace Hotel
              </a>
              <span className="text-gray-300">|</span>
              <a
                href="#"
                onClick={(e) => handleHotelLinkClick(e, 'Hilton Pattaya')}
                className="hover:text-[#272E7C] transition-colors duration-200"
              >
                Hilton Pattaya
              </a>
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
