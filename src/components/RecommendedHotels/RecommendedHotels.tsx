import React, { useRef, useState, useEffect } from 'react';
import { Star, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { useUserLocation } from '../../hooks/useUserLocation';
import { searchHotels } from '@/features/hotels/services/hotelSearchService';
import { useNavigate } from 'react-router-dom';
import { encodeRoomsToUrl } from '@/utils/hotelUtils';

const getDates = () => {
  const checkin = new Date();
  checkin.setDate(checkin.getDate() + 1);
  const checkout = new Date(checkin);
  checkout.setDate(checkout.getDate() + 1);
  return {
    ci: checkin.toISOString().split('T')[0],
    co: checkout.toISOString().split('T')[0]
  };
};

const RecommendedHotels: React.FC = () => {
  const { city, loading: locationLoading } = useUserLocation();
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const handleCardClick = (hotel: any) => {
    const { ci, co } = getDates();
    const rooms = [{ Adults: 2, Children: 0, childrenAges: [] }];
    const roomsStr = encodeRoomsToUrl(rooms);
    const queryStr = `?city=${encodeURIComponent(hotel.location)}&checkin=${ci}&checkout=${co}&rooms=${roomsStr}`;
    
    navigate(`/hotels/${hotel.id}${queryStr}`, {
      state: {
        hotel,
        searchParams: {
          location: hotel.location,
          checkIn: ci,
          checkOut: co,
          rooms
        }
      }
    });
  };

  useEffect(() => {
    const fetchHotels = async () => {
      if (!city) return;

      const cacheKey = `recommended_hotels_${city.toLowerCase()}`;
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setHotels(parsed);
            setLoading(false);
            return;
          }
        } catch (e) {
          console.error('Failed to parse cached hotels', e);
        }
      }

      try {
        setLoading(true);
        const { ci, co } = getDates();
        const response = await searchHotels({
          destination: city,
          checkin: ci,
          checkout: co,
          rooms: [{ Adults: 2, Children: 0 }],
          filters: { starRatings: [3, 4, 5] }
        });
        
        if (response && response.hotels && response.hotels.length > 0) {
          const mapped = response.hotels.slice(0, 8).map((h: any) => {
            const price = h.minPrice || 4000;
            return {
              ...h,
              id: h.id,
              name: h.name,
              location: h.city || city,
              image: h.images && h.images.length > 0 ? h.images[0] : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
              rating: h.starRating || 4,
              discountedPrice: price,
              taxesAndFees: Math.round(price * 0.18),
            };
          });
          setHotels(mapped);
          sessionStorage.setItem(`recommended_hotels_${city.toLowerCase()}`, JSON.stringify(mapped));
        }
      } catch (err) {
        console.error('Failed to fetch recommended hotels', err);
      } finally {
        setLoading(false);
      }
    };

    if (city && !locationLoading) {
      fetchHotels();
    } else if (!locationLoading && !city) {
      setLoading(false);
    }
  }, [city, locationLoading]);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -320, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 320, behavior: 'smooth' });
    }
  };

  if (locationLoading || loading) {
    return (
      <section className="mb-16 mt-8 max-w-7xl mx-auto px-4 md:px-0">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Recommended Hotels</h2>
        </div>
        <div className="flex gap-5 overflow-hidden">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="flex-none w-[300px] h-72 bg-gray-200 animate-pulse rounded-xl"></div>
          ))}
        </div>
      </section>
    );
  }
  
  if (!hotels.length) return null;

  return (
    <section className="mb-16 mt-8">
      <div className="flex items-center justify-between mb-4 md:mb-6">
        <h2 className="text-xl md:text-2xl font-bold text-gray-900">Recommended Hotels</h2>
        <div className="hidden md:flex gap-2">
          <button
            onClick={scrollLeft}
            className="p-1.5 rounded-full border border-gray-300 hover:bg-gray-100 transition-colors bg-white"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <button
            onClick={scrollRight}
            className="p-1.5 rounded-full border border-gray-300 hover:bg-gray-100 transition-colors bg-white"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      <div className="relative">
        <div
          ref={scrollContainerRef}
          className="flex overflow-x-auto gap-5 snap-x snap-mandatory scrollbar-hide pb-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {hotels.map((hotel) => (
            <div
              key={hotel.id}
              onClick={() => handleCardClick(hotel)}
              className="flex-none w-[300px] bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 snap-start hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="relative h-48 md:h-52">
                <img
                  src={hotel.image}
                  alt={hotel.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm text-white text-xs font-semibold px-2 py-1 rounded flex items-center gap-1">
                  <Star className="w-3 h-3 fill-white" />
                  Featured
                </div>
              </div>

              <div className="p-4 flex flex-col gap-2">
                <h3 className="font-bold text-gray-900 text-[15px] leading-snug line-clamp-2 min-h-[44px]">
                  {hotel.name}
                </h3>
                
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < hotel.rating ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 text-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-blue-600">
                      <MapPin className="w-3 h-3" />
                      {hotel.location}
                    </div>
                  </div>
                  
                  <div className="text-right flex flex-col items-end">
                    {hotel.originalPrice && hotel.discountPercent && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-green-600 font-semibold bg-green-50 px-1 rounded">
                          {hotel.discountPercent}% off
                        </span>
                        <span className="text-xs text-gray-400 line-through">
                          ₹{hotel.originalPrice.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                    <div className="text-xl font-bold text-gray-900 leading-none mt-1">
                      ₹{hotel.discountedPrice.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-gray-500 mt-1">
                      +₹{hotel.taxesAndFees} taxes & fees
                    </div>
                    <div className="text-[10px] text-gray-500">
                      per room per night
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RecommendedHotels;
