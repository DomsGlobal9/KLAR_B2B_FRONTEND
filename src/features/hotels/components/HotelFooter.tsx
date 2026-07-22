import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import FooterInfo from '@/components/Footer/FooterInfo';
import Footer2 from '@/components/Footer/Footer2';
import { encodeRoomsToUrl } from '@/utils/hotelUtils';
import { getHotelSuggestions } from '@/features/hotels/services/hotelSearchService';

const footerSections = [
  {
    title: 'Popular Hotel Destinations in India',
    links: [
      'Hotels in Delhi', 'Hotels in Bangalore', 'Hotels in Mumbai', 'Hotels in Hyderabad', 
      'Hotels in Agra', 'Hotels in Chennai', 'Hotels in Haridwar', 'Hotels in Kolkata', 
      'Hotels in Manali', 'Hotels in Goa', 'Hotels in Ayodhya', 'Hotels in Varanasi', 
      'Hotels in Rajasthan', 'Hotels in Rishikesh', 'Hotels in Coimbatore', 
      'Hotels in Visakhapatnam', 'Hotels in Kochi', 'Hotels in Pune', 'Hotels in Mysore', 
      'Hotels in Lucknow'
    ]
  },
  {
    title: 'Popular Hill Hotel Destinations in India',
    links: [
      'Hotels in Manali', 'Hotels in Shimla', 'Hotels in Ooty', 'Hotels in Coorg', 
      'Hotels in Mount Abu', 'Hotels in Munnar', 'Hotels in Darjeeling', 'Hotels in Gulmarg', 
      'Hotels in Dehradun', 'Hotels in Nainital', 'Hotels in Mussoorie', 'Hotels in Guwahati', 
      'Hotels in Dalhousie', 'Hotels in Mahabaleshwar', 'Hotels in Araku Valley'
    ]
  },
  {
    title: 'International Hotel Destinations',
    links: [
      'Hotels in Dubai', 'Hotels in Singapore', 'Hotels in Bangkok', 'Hotels in Paris',
      'Hotels in London', 'Hotels in New York', 'Hotels in Bali', 'Hotels in Maldives',
      'Hotels in Kuala Lumpur', 'Hotels in Pattaya', 'Hotels in Colombo', 'Hotels in Phuket'
    ]
  },
  {
    title: 'Most Searched Hotels In India',
    links: [
      'Fairmont Jaipur', 'ITC Grand Chola', 'The Oberoi Udaivilas', 'The Leela Palace', 
      'Taj Bengal', 'The Westin Goa', 'Grand Hyatt Mumbai', 'Hilton Jaipur', 
      'The St. Regis Mumbai', 'Taj Exotica Resort & Spa Goa'
    ]
  },
  {
    title: 'Pilgrimage Hotel Destinations',
    links: [
      'Hotels in Prayagraj', 'Hotels in Ayodhya', 'Hotels in Varanasi', 'Hotels in Haridwar', 
      'Hotels in Shirdi', 'Hotels in Katra', 'Hotels in Vrindavan', 'Hotels in Dwarka', 
      'Hotels in Tirupati', 'Hotels in Puri', 'Hotels in Bodhgaya', 'Hotels in Amritsar', 
      'Hotels in Ajmer', 'Hotels in Rameshwaram', 'Hotels in Madurai', 'Hotels in Ujjain'
    ]
  },
  {
    title: 'Top 5 Star Rating Hotels',
    links: [
      '5 Star Hotels in New Delhi', '5 Star Hotels in Bangalore', '5 Star Hotels in Mumbai', 
      '5 Star Hotels in Goa', '5 Star Hotels in Manali', '5 Star Hotels in Ooty', 
      '5 Star Hotels in Shimla', '5 Star Hotels in Gurugram', '5 Star Hotels in Kolkata', 
      'Grand Hyatt Mumbai', 'Hilton Jaipur', 'Hyatt Ahmedabad', 'Jaipur Marriott Hotel'
    ]
  },
  {
    title: 'Popular Hotel Chains',
    links: [
      'Taj Hotels', 'Sarovar Hotels', 'Fortune Hotels', 'Carlson Hotels', 'Ginger Hotels', 
      'Club Mahindra Hotels', 'Treebo Hotels', 'Sterling Hotels', 'Ramada Hotels', 
      'ITDC Group', 'KTDC Hotels', 'Fab Hotels', 'Lemon Tree Hotels', 'The Park Hotels'
    ]
  },
  {
    title: 'Popular Luxury Hotels in India',
    links: [
      'Fairmont Jaipur', 'The Oberoi Udaivilas', 'ITC Grand Chola', 'The Leela Palace', 
      'Taj Bengal', 'The Taj Mahal Palace', 'ITC Mughal Agra'
    ]
  },
  {
    title: 'Popular Beach Hotel Destinations',
    links: [
      'Hotels in Goa', 'Hotels in Andaman', 'Hotels in Kerala', 'Hotels in Pondicherry', 
      'Hotels in Gokarna', 'Hotels in Varkala', 'Hotels in Alibaug', 'Hotels in Daman'
    ]
  },
  {
    title: 'Popular Resort Destinations',
    links: [
      'Resorts in Coorg', 'Resorts in Munnar', 'Resorts in Wayanad', 'Resorts in Udaipur', 
      'Resorts in Jim Corbett', 'Resorts in Mahabaleshwar', 'Resorts in Lonavala'
    ]
  },
  {
    title: 'Honeymoon Hotel Destinations',
    links: [
      'Hotels in Maldives', 'Hotels in Bali', 'Hotels in Santorini', 'Hotels in Mauritius', 
      'Hotels in Seychelles', 'Hotels in Kashmir', 'Hotels in Andaman'
    ]
  }
];

export const HotelFooter: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const navigate = useNavigate();

  const getTomorrowStr = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getDayAfterStr = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return getTomorrowStr();
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  };

  const handleLinkClick = async (e: React.MouseEvent, linkText: string) => {
    e.preventDefault();
    const destName = linkText.replace(/^(Hotels in |5 Star Hotels in |Top 5 Star Rating Hotels |Resorts in )/i, '').trim();

    const checkIn = getTomorrowStr();
    const checkOut = getDayAfterStr(checkIn);
    const rooms = [{ numberOfRoom: 1, Adults: 2, Children: 0, childrenAges: [], paxes: [] }];
    const roomsStr = encodeRoomsToUrl(rooms);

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

    const mapped = HOTEL_MAP[destName];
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
            name: destName,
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
      const suggestions = await getHotelSuggestions(destName);
      const hotelSuggestion = suggestions.find(
        (s: any) => s.type === 'hotel' || s.hotelId || s.id?.includes(':')
      );

      if (hotelSuggestion) {
        const hotelId = hotelSuggestion.id || hotelSuggestion.hotelId;
        const city = hotelSuggestion.location || hotelSuggestion.city || destName;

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
              name: destName,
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
    } catch (error) {
      console.error('Error fetching hotel suggestion:', error);
    }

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
    <>
      <div className="w-full bg-[#f3f3f3] pt-[14px] pb-12">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col">
          {footerSections.slice(0, isExpanded ? footerSections.length : 4).map((section, idx) => (
            <div key={idx} className="flex flex-col mb-[14px]">
              <h4 
                className="font-bold text-[#262626] mb-[14px]"
                style={{ fontFamily: "'Lato', sans-serif", fontSize: '16px' }}
              >
                {section.title}
              </h4>
              <div className="flex flex-wrap gap-x-6 gap-y-[10px]">
                {section.links.map((link, linkIdx) => (
                  <a 
                    key={linkIdx} 
                    href="#" 
                    onClick={(e) => handleLinkClick(e, link)}
                    className="text-[#4D4D4D] hover:text-[#008cff] transition-colors duration-200"
                    style={{ fontFamily: "'Lato', sans-serif", fontSize: '14px' }}
                  >
                    {link}
                  </a>
                ))}
              </div>
            </div>
          ))}
          
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-[#008cff] hover:text-[#005ea6] text-[14px] flex items-center gap-1 font-medium w-fit mt-2"
            style={{ fontFamily: "'Lato', sans-serif" }}
          >
            {isExpanded ? 'Read Less' : 'Read More'} 
            <svg 
              className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>
      </div>
      <Footer2 />
      <FooterInfo serviceType="hotels" />
    </>
  );
};
