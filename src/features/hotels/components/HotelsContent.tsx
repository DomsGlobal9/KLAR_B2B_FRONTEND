import { useEffect, useState } from 'react';
import { Star, ArrowRight, Heart, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { searchDestinations, searchHotels } from '../services/hotelSearchService';

export default function HotelsContent() {
  const navigate = useNavigate();
  const [recentHotels, setRecentHotels] = useState<any[]>([]);
  const [popularDestinations, setPopularDestinations] = useState<any[]>([]);
  const [isDestinationsLoading, setIsDestinationsLoading] = useState(true);

  // Premium image mapping for popular cities
  const DESTINATION_IMAGES: Record<string, string> = {
    'Ixtapa - Zihuatanejo Mexico': 'https://images.pexels.com/photos/1450360/pexels-photo-1450360.jpeg?auto=compress&cs=tinysrgb&w=800',
    'BANGALORE India': 'https://images.pexels.com/photos/3576214/pexels-photo-3576214.jpeg?auto=compress&cs=tinysrgb&w=800',
    'Dubai United Arab Emirates': 'https://images.pexels.com/photos/3767673/pexels-photo-3767673.jpeg?auto=compress&cs=tinysrgb&w=800',
    'Cancun (and vicinity) Mexico': 'https://images.pexels.com/photos/457881/pexels-photo-457881.jpeg?auto=compress&cs=tinysrgb&w=800',
    'NEW DELHI India': 'https://images.pexels.com/photos/1547637/pexels-photo-1547637.jpeg?auto=compress&cs=tinysrgb&w=800',
  };

  const DEFAULT_IMAGE = 'https://images.pexels.com/photos/2166559/pexels-photo-2166559.jpeg?auto=compress&cs=tinysrgb&w=400';

  useEffect(() => {
    const stored = localStorage.getItem('recentHotels');
    if (stored) {
      try {
        setRecentHotels(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse recent hotels', e);
      }
    }

    const fetchPopularDestinations = async () => {
      try {
        setIsDestinationsLoading(true);
        const allDestinations = await searchDestinations();
        
        // Specific codes from user's list
        const featuredCodes = ['IXT', 'BLR', 'DXB', 'CUN', 'DEL'];
        const featured = allDestinations
          .filter(d => featuredCodes.includes(d.code))
          .sort((a, b) => featuredCodes.indexOf(a.code) - featuredCodes.indexOf(b.code))
          .slice(0, 5);

        // If we don't find enough from our list, add others
        if (featured.length < 5) {
          const others = allDestinations
            .filter(d => !featured.some(f => f.code === d.code))
            .slice(0, 5 - featured.length);
          featured.push(...others);
        }

        // Fetch property counts for each (cached or default search)
        const checkIn = new Date();
        checkIn.setDate(checkIn.getDate() + 7);
        const checkOut = new Date(checkIn);
        checkOut.setDate(checkOut.getDate() + 3);

        const withPropertyCounts = await Promise.all(featured.map(async (dest) => {
          try {
            const results = await searchHotels({
              destinationCode: dest.code || '',
              checkin: checkIn.toISOString().split('T')[0] || '',
              checkout: checkOut.toISOString().split('T')[0] || '',
              Rooms: [{ Adults: 2, Children: 0 }]
            });
            return {
              ...dest,
              properties: results.total || 0,
              image: (dest.name && DESTINATION_IMAGES[dest.name]) || DEFAULT_IMAGE
            };
          } catch (err) {
            return {
              ...dest,
              properties: 'Unknown',
              image: (dest.name && DESTINATION_IMAGES[dest.name]) || DEFAULT_IMAGE
            };
          }
        }));

        setPopularDestinations(withPropertyCounts);
      } catch (error) {
        console.error('Error fetching dynamic destinations:', error);
      } finally {
        setIsDestinationsLoading(false);
      }
    };

    fetchPopularDestinations();
  }, []);

  const handleClearAll = () => {
    localStorage.removeItem('recentHotels');
    setRecentHotels([]);
  };

  const handleHotelClick = (hotelEntry: any) => {
    navigate(`/hotels/${hotelEntry.id}`, {
      state: {
        hotel: hotelEntry.hotel,
        searchParams: hotelEntry.searchParams
      }
    });
  };

  const handleDestinationClick = (dest: any) => {
    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() + 7);
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + 3);

    const searchParams = {
      location: dest.name,
      destinationCode: dest.code,
      checkIn: checkIn.toISOString().split('T')[0],
      checkOut: checkOut.toISOString().split('T')[0],
      rooms: [{ Adults: 2, Children: 0, childrenAges: [] }]
    };

    sessionStorage.setItem('hotelSearchParams', JSON.stringify(searchParams));
    sessionStorage.removeItem('hotelSearchResults'); // Clear old search results so the search page re-fetches
    navigate('/hotels/search', { state: { searchParams, triggerSearch: true } });
  };

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Why Book Hotels With Klar?</h2>
          <div className="grid grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 text-center">
              <div className="bg-blue-600 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                96%
              </div>
              <p className="text-gray-900 font-semibold">
                Best deals &<br />
                prices on hotels
              </p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-6 text-center">
              <div className="text-6xl mb-2">📞</div>
              <p className="text-gray-900 font-semibold">
                24x7
                <br />
                customer support
              </p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-2xl p-6 text-center">
              <div className="text-6xl mb-2">🏨</div>
              <p className="text-gray-900 font-semibold">
                Largest selection
                <br />
                of hotels
              </p>
            </div>
            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-6 text-center">
              <div className="text-6xl mb-2">🏪</div>
              <p className="text-gray-900 font-semibold">
                Pay at hotel
                <br />
                option available
              </p>
            </div>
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
                <button className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-gray-600">&lt;</span>
                </button>
                <button className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-gray-600">&gt;</span>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-6">
              {recentHotels.map((hotel, index) => (
                <div
                  key={index}
                  onClick={() => handleHotelClick(hotel)}
                  className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer group"
                >
                  <div className="relative">
                    <img src={hotel.image} alt={hotel.name} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
                    <button className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center hover:bg-gray-100" onClick={(e) => e.stopPropagation()}>
                      <Heart className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-1 truncate">{hotel.name}</h3>
                    <p className="text-sm text-gray-600 mb-2 truncate">{hotel.location}</p>
                    <p className="text-xs text-gray-500 mb-3">Published: India</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="bg-blue-600 text-white text-sm font-semibold px-2 py-0.5 rounded">
                          {hotel.rating}
                        </span>
                        <span className="text-sm text-gray-600">{hotel.reviews} Reviews</span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="text-xs text-gray-500">From </span>
                          <span className="text-xl font-bold text-gray-900">₹{hotel.price}</span>
                          <span className="text-xs text-gray-500"> per night</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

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
        </section>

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
              <button className="bg-white hover:bg-gray-100 text-gray-900 px-8 py-3 rounded-lg font-semibold w-fit transition-colors">
                Book Now
              </button>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Browse by Property Type</h2>
          <div className="grid grid-cols-6 gap-6">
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
              <div key={index} className="group cursor-pointer">
                <div className="relative rounded-2xl overflow-hidden h-40 mb-3">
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
          </div>
        </section>

        <section className="mb-16">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Explore Travel Styles</h2>
            <p className="text-gray-600">Curated lists for every kind of traveler</p>
          </div>
          <div className="flex gap-4 mb-6">
            {['Beach', 'Culture', 'Family', 'Wellness', 'Adventure'].map((style, index) => (
              <button
                key={index}
                className={`px-6 py-2 rounded-full font-medium transition-colors ${
                  index === 0
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-6">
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
                className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow"
              >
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
          </div>
        </section>

        <section>
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Popular Bundles</h2>
          <div className="grid grid-cols-3 gap-6">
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
                className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow"
              >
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
                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
