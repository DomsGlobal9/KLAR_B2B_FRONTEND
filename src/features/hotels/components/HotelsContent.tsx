import { useEffect, useState, useRef } from 'react';
import { Star, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatHotelImageUrl, encodeRoomsToUrl } from '@/utils/hotelUtils';
import { useMarkup } from '@/features/hotels/hooks/useMarkup';
import Footer from '@/components/layout/Footer';

export default function HotelsContent() {
  const navigate = useNavigate();
  const { applyMarkup } = useMarkup('HOTELS');
  const [recentHotels, setRecentHotels] = useState<any[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('recentHotels');
    if (stored) {
      try {
        setRecentHotels(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse recent hotels', e);
      }
    }
  }, []);

  const handleClearAll = () => {
    localStorage.removeItem('recentHotels');
    setRecentHotels([]);
  };

  const handleHotelClick = (hotelEntry: any) => {
    let queryStr = '';
    const params = hotelEntry.searchParams;
    if (params) {
      const roomsStr = encodeRoomsToUrl(params.rooms || []);
      queryStr = `?city=${encodeURIComponent(params.location || '')}&destCode=${encodeURIComponent(params.destinationCode || '')}&checkin=${params.checkIn || ''}&checkout=${params.checkOut || ''}&rooms=${roomsStr}`;
    }
    navigate(`/hotels/${hotelEntry.id}${queryStr}`, {
      state: {
        hotel: hotelEntry.hotel,
        searchParams: hotelEntry.searchParams
      }
    });
  };

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 300; // width of card + gap
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Why Book Hotels With Klar?</h2>
          <div className="flex overflow-x-auto snap-x gap-4 pb-4 md:mx-0 md:px-0 md:grid md:grid-cols-4 hide-scrollbar">
            <div className="shrink-0 snap-start w-[160px] md:w-auto bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 text-center">
              <div className="bg-blue-600 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                96%
              </div>
              <p className="text-gray-900 font-semibold text-sm md:text-base">
                Best deals &<br />
                prices on hotels
              </p>
            </div>
            <div className="shrink-0 snap-start w-[160px] md:w-auto bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-6 text-center">
              <div className="text-5xl md:text-6xl mb-2">📞</div>
              <p className="text-gray-900 font-semibold text-sm md:text-base">
                24x7
                <br />
                customer support
              </p>
            </div>
            <div className="shrink-0 snap-start w-[160px] md:w-auto bg-gradient-to-br from-green-50 to-teal-50 rounded-2xl p-6 text-center">
              <div className="text-5xl md:text-6xl mb-2">🏨</div>
              <p className="text-gray-900 font-semibold text-sm md:text-base">
                Largest selection
                <br />
                of hotels
              </p>
            </div>
            <div className="shrink-0 snap-start w-[160px] md:w-auto bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-6 text-center">
              <div className="text-5xl md:text-6xl mb-2">🏪</div>
              <p className="text-gray-900 font-semibold text-sm md:text-base">
                Pay at hotel
                <br />
                option available
              </p>
            </div>
            <div className="w-1 shrink-0 md:hidden" />
          </div>
        </section>

        {recentHotels.length > 0 ? (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Recent searches</h2>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleClearAll}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Clear all
                </button>
                <button
                  onClick={() => scrollCarousel('left')}
                  className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                >
                  <span className="text-gray-600">&lt;</span>
                </button>
                <button
                  onClick={() => scrollCarousel('right')}
                  className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                >
                  <span className="text-gray-600">&gt;</span>
                </button>
              </div>
            </div>
            <div
              ref={scrollRef}
              className="flex overflow-x-auto gap-6 pb-4 snap-x no-scrollbar scroll-smooth"
            >
              {recentHotels.slice(0, 7).map((hotel, index) => (
                <div
                  key={index}
                  onClick={() => handleHotelClick(hotel)}
                  className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer group shrink-0 w-[280px] snap-start"
                >
                  <div className="relative">
                    <img src={formatHotelImageUrl(hotel.image)} alt={hotel.name} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
                    <button className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center hover:bg-gray-100" onClick={(e) => e.stopPropagation()}>
                      <Heart className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-1 truncate">{hotel.name}</h3>
                    <p className="text-sm text-gray-600 mb-2 truncate">{hotel.location}</p>


                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="text-xs text-gray-500">From </span>
                          <span className="text-xl font-bold text-gray-900">₹{applyMarkup(hotel.price || 0).toLocaleString('en-IN')}</span>
                          <span className="text-xs text-gray-500"> per night</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <div className="w-1 shrink-0 md:hidden" />
            </div>
          </section>
        ) : null}
        {/* 
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Popular Destinations</h2>
          {isDestinationsLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-4" />
              <p className="text-gray-500 italic">Discovering amazing places for you...</p>
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-6">
              {popularDestinations.map((destination, index) => (
                <div
                  key={index}
                  onClick={() => handleDestinationClick(destination)}
                  className="relative rounded-2xl overflow-hidden h-64 group cursor-pointer"
                >
                  <img
                    src={destination.image}
                    alt={destination.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
                  <div className="absolute bottom-6 left-6 right-6 text-white">
                    <h3 className="text-2xl font-bold mb-2">{destination.name}</h3>
                    <div className="flex items-center gap-1 text-sm">
                      <span>{destination.properties} Properties</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                  <button className="absolute top-4 right-4 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Heart className="w-5 h-5 text-gray-700" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section> */}

        <section className="mb-16">
          <div className="relative rounded-3xl overflow-hidden h-80">
            <img
              src="https://images.pexels.com/photos/3155666/pexels-photo-3155666.jpeg?auto=compress&cs=tinysrgb&w=1200"
              alt="Australia"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent"></div>
            <div className="absolute inset-0 flex flex-col justify-center px-16">
              <span className="inline-block bg-red-600 text-white text-sm font-semibold px-3 py-1 rounded-full w-fit mb-4">
                LIMITED PERIOD
              </span>
              <h2 className="text-5xl font-bold text-white mb-4">Stay in Australia</h2>
              <p className="text-xl text-white/90 mb-8 max-w-xl">
                Enjoy exclusive hotel deals that combine the best
                <br />
                of comfort, premium booking experience.
              </p>
              <button disabled className="bg-white/80 cursor-not-allowed text-gray-600 px-8 py-3 rounded-lg font-semibold w-fit transition-colors">
                Coming Soon
              </button>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Browse by Property Type</h2>
          <div className="flex overflow-x-auto snap-x gap-4 pb-4 md:mx-0 md:px-0 md:grid md:grid-cols-6 hide-scrollbar">
            {[
              {
                name: 'Resorts',
                image:
                  'https://images.pexels.com/photos/261102/pexels-photo-261102.jpeg?auto=compress&cs=tinysrgb&w=400',
              },
              {
                name: 'Villas',
                image:
                  'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=400',
              },
              {
                name: 'Apartments',
                image:
                  'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=400',
              },
              {
                name: 'Cabins',
                image:
                  'https://images.pexels.com/photos/247763/pexels-photo-247763.jpeg?auto=compress&cs=tinysrgb&w=400',
              },
              {
                name: 'Beachfront',
                image:
                  'https://images.pexels.com/photos/237272/pexels-photo-237272.jpeg?auto=compress&cs=tinysrgb&w=400',
              },
              {
                name: 'Luxury',
                image:
                  'https://images.pexels.com/photos/1134176/pexels-photo-1134176.jpeg?auto=compress&cs=tinysrgb&w=400',
              },
            ].map((type, index) => (
              <div key={index} className="group cursor-not-allowed shrink-0 snap-start w-[140px] md:w-auto relative" title="Coming Soon">
                <div className="absolute top-2 right-2 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded z-10">Coming Soon</div>
                <div className="relative rounded-2xl overflow-hidden h-40 mb-3 opacity-80">
                  <img
                    src={type.image}
                    alt={type.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors"></div>
                </div>
                <h3 className="text-center font-semibold text-gray-900">{type.name}</h3>
              </div>
            ))}
            <div className="w-1 shrink-0 md:hidden" />
          </div>
        </section>

        <section className="mb-16">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Explore Travel Styles</h2>
            <p className="text-gray-600">Curated lists for every kind of traveler</p>
          </div>
          <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2 w-full mb-6">
            {['Beach', 'Culture', 'Family', 'Wellness', 'Adventure'].map((style, index) => (
              <button
                key={index}
                disabled
                className={`cursor-not-allowed whitespace-nowrap px-6 py-2 rounded-full font-medium transition-colors ${index === 0
                  ? 'bg-blue-600/70 text-white'
                  : 'bg-gray-100 text-gray-500'
                  }`}
              >
                {style}
              </button>
            ))}
          </div>
          <div className="flex overflow-x-auto snap-x gap-4 pb-4 md:mx-0 md:px-0 md:grid md:grid-cols-4 hide-scrollbar">
            {[
              {
                name: 'Maldives',
                details: '5 Nights · Flight + Hotel',
                price: '45000',
                image:
                  'https://images.pexels.com/photos/3250613/pexels-photo-3250613.jpeg?auto=compress&cs=tinysrgb&w=400',
                rating: '4.8',
              },
              {
                name: 'Bali',
                details: '5 Nights · Flight + Hotel',
                price: '57000',
                image:
                  'https://images.pexels.com/photos/2166559/pexels-photo-2166559.jpeg?auto=compress&cs=tinysrgb&w=400',
                rating: '4.9',
              },
              {
                name: 'Greece',
                details: '4 Nights · Flight + Hotel',
                price: '69000',
                image:
                  'https://images.pexels.com/photos/1010657/pexels-photo-1010657.jpeg?auto=compress&cs=tinysrgb&w=400',
                rating: '5.0',
              },
              {
                name: 'Paris',
                details: '4 Nights · Flight + Hotel',
                price: '81000',
                image:
                  'https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg?auto=compress&cs=tinysrgb&w=400',
                rating: '5.0',
              },
            ].map((destination, index) => (
              <div
                key={index}
                className="shrink-0 snap-start w-[240px] md:w-auto bg-white rounded-2xl shadow-md overflow-hidden relative cursor-not-allowed opacity-90 group"
                title="Coming Soon"
              >
                <div className="absolute inset-0 bg-white/30 z-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <span className="bg-black/70 text-white text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-sm">Coming Soon</span>
                </div>
                <div className="relative">
                  <img
                    src={destination.image}
                    alt={destination.name}
                    className="w-full h-64 object-cover"
                  />
                  <div className="absolute top-3 right-3 bg-white rounded-full px-3 py-1 flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="text-sm font-semibold">{destination.rating}</span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{destination.name}</h3>
                  <p className="text-sm text-gray-600 mb-3">{destination.details}</p>
                  <div>
                    <span className="text-sm text-gray-600">From </span>
                    <span className="text-2xl font-bold text-gray-900">₹ {destination.price}</span>
                  </div>
                </div>
              </div>
            ))}
            <div className="w-1 shrink-0 md:hidden" />
          </div>
        </section>

        <section>
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Popular Bundles</h2>
          <div className="flex overflow-x-auto snap-x gap-4 pb-4 md:mx-0 md:px-0 md:grid md:grid-cols-3 hide-scrollbar">
            {[
              {
                name: 'London Corporate',
                tag: 'Business Special',
                discount: '15% OFF',
                nights: '5 Nights',
                features: ['4-Star Stay', 'Airport Transfers'],
                price: '68000',
                image:
                  'https://images.pexels.com/photos/460672/pexels-photo-460672.jpeg?auto=compress&cs=tinysrgb&w=600',
              },
              {
                name: 'Paris for Two',
                tag: 'Romantic Getaway',
                discount: '18% OFF',
                nights: '4 Nights',
                features: ['Return Flights', 'Airport Transfers'],
                price: '72000',
                image:
                  'https://images.pexels.com/photos/1174732/pexels-photo-1174732.jpeg?auto=compress&cs=tinysrgb&w=600',
              },
              {
                name: 'Manali Hills',
                tag: 'Hill Station Bliss',
                discount: '15% OFF',
                nights: '4 Nights',
                features: ['4-Star Stay', 'Airport Transfers'],
                price: '76000',
                image:
                  'https://images.pexels.com/photos/1680140/pexels-photo-1680140.jpeg?auto=compress&cs=tinysrgb&w=600',
              },
            ].map((bundle, index) => (
              <div
                key={index}
                className="shrink-0 snap-start w-[280px] md:w-auto bg-white rounded-2xl shadow-md overflow-hidden relative cursor-not-allowed opacity-90 group"
                title="Coming Soon"
              >
                <div className="absolute inset-0 bg-white/30 z-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                   <span className="bg-black/70 text-white text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-sm">Coming Soon</span>
                </div>
                <div className="relative">
                  <img src={bundle.image} alt={bundle.name} className="w-full h-48 object-cover" />
                  <div className="absolute top-3 left-3 bg-gray-900/80 backdrop-blur-sm text-white text-sm font-medium px-3 py-1 rounded-full">
                    {bundle.tag}
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-900">{bundle.name}</h3>
                    <span className="bg-green-100 text-green-700 text-sm font-semibold px-3 py-1 rounded-full">
                      {bundle.discount}
                    </span>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="text-blue-600">✈</span>
                      <span>{bundle.nights}</span>
                    </div>
                    {bundle.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="text-blue-600">✓</span>
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-end justify-between pt-4 border-t border-gray-200">
                    <div>
                      <span className="text-2xl font-bold text-gray-900">₹ {bundle.price}</span>
                    </div>
                    <button disabled className="bg-blue-400 cursor-not-allowed text-white px-6 py-2 rounded-lg font-medium transition-colors">
                      Coming Soon
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <div className="w-1 shrink-0 md:hidden" />
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
