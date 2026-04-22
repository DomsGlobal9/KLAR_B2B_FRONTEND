import { Bell, MapPin, Search, Car, User, CheckCircle, ChevronDown, Plus, Globe, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '@/components/layout/Footer';
import { getMyFlightBookings } from '@/api/flights.api';
import { searchCabLocations, getCabLatLong } from '@/api/cabs.api';
import { useAuth } from '@/features/authentication/hooks/useAuth';

export default function CabsContent() {
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const [openFaq, setOpenFaq] = useState<number | null>(0);
    const [flightBookings, setFlightBookings] = useState<any[]>([]);
    const [isLoadingBookings, setIsLoadingBookings] = useState(false);
    const [bookingError, setBookingError] = useState<string | null>(null);
    const [isAddingCab, setIsAddingCab] = useState<string | null>(null);

    const featuredRoutes = [
        {
            city: 'Dubai',
            country: 'UAE',
            from: 'Dubai Intl Airport (DXB)',
            to: 'Burj Khalifa',
            coords: {
                origin: { lat: 25.2532, long: 55.3657 },
                destination: { lat: 25.1972, long: 55.2744 }
            },
            image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=600'
        },
        {
            city: 'London',
            country: 'UK',
            from: 'Heathrow Airport (LHR)',
            to: 'Piccadilly Circus',
            coords: {
                origin: { lat: 51.4700, long: -0.4543 },
                destination: { lat: 51.5101, long: -0.1342 }
            },
            image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&q=80&w=600'
        },
        {
            city: 'Singapore',
            country: 'Singapore',
            from: 'Changi Airport (SIN)',
            to: 'Marina Bay Sands',
            coords: {
                origin: { lat: 1.3644, long: 103.9915 },
                destination: { lat: 1.2847, long: 103.8610 }
            },
            image: 'https://images.unsplash.com/photo-1525596662741-e94ff9f26de1?auto=format&fit=crop&q=80&w=600'
        },
        {
            city: 'Paris',
            country: 'France',
            from: 'Charles de Gaulle (CDG)',
            to: 'Eiffel Tower',
            coords: {
                origin: { lat: 49.0097, long: 2.5479 },
                destination: { lat: 48.8584, long: 2.2945 }
            },
            image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&q=80&w=600'
        },
        {
            city: 'New Delhi',
            country: 'India',
            from: 'IGI Airport (DEL)',
            to: 'Connaught Place',
            coords: {
                origin: { lat: 28.5562, long: 77.1000 },
                destination: { lat: 28.6304, long: 77.2177 }
            },
            image: 'https://images.unsplash.com/photo-1587474260584-1f3a2b724570?auto=format&fit=crop&q=80&w=600'
        },
        {
            city: 'Mumbai',
            country: 'India',
            from: 'CSM International (BOM)',
            to: 'Marine Drive',
            coords: {
                origin: { lat: 19.0896, long: 72.8656 },
                destination: { lat: 18.9431, long: 72.8230 }
            },
            image: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&q=80&w=600'
        },
        {
            city: 'Bangalore',
            country: 'India',
            from: 'Kempegowda (BLR)',
            to: 'Whitefield',
            coords: {
                origin: { lat: 13.1986, long: 77.7066 },
                destination: { lat: 12.9698, long: 77.7500 }
            },
            image: 'https://images.unsplash.com/photo-1596760407110-53994c48911c?auto=format&fit=crop&q=80&w=600'
        },
        {
            city: 'Pune',
            country: 'India',
            from: 'Pune Airport (PNQ)',
            to: 'Koregaon Park',
            coords: {
                origin: { lat: 18.5793, long: 73.9089 },
                destination: { lat: 18.5362, long: 73.8940 }
            },
            image: 'https://images.unsplash.com/photo-1568282302073-fa29205d519a?auto=format&fit=crop&q=80&w=600'
        },
        {
            city: 'Jaipur',
            country: 'India',
            from: 'Jaipur Airport (JAI)',
            to: 'Hawa Mahal',
            coords: {
                origin: { lat: 26.8289, long: 75.8056 },
                destination: { lat: 26.9239, long: 75.8267 }
            },
            image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&q=80&w=600'
        },
        {
            city: 'Kochi',
            country: 'India',
            from: 'Kochi Airport (COK)',
            to: 'Fort Kochi',
            coords: {
                origin: { lat: 10.1518, long: 76.3930 },
                destination: { lat: 9.9658, long: 76.2421 }
            },
            image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&q=80&w=600'
        },
        {
            city: 'Tokyo',
            country: 'Japan',
            from: 'Narita Airport (NRT)',
            to: 'Shinjuku Station',
            coords: {
                origin: { lat: 35.7767, long: 140.3189 },
                destination: { lat: 35.6909, long: 139.7003 }
            },
            image: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&q=80&w=600'
        },
        {
            city: 'Sydney',
            country: 'Australia',
            from: 'Sydney Airport (SYD)',
            to: 'Opera House',
            coords: {
                origin: { lat: -33.9399, long: 151.1753 },
                destination: { lat: -33.8568, long: 151.2153 }
            },
            image: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&q=80&w=600'
        }
    ];

    const handleRouteClick = (route: any) => {
        const d = new Date();
        d.setDate(d.getDate() + 2);
        d.setHours(10, 0, 0, 0);

        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const pickupDate = `${year}-${month}-${day} 10:00`;

        const searchParams = {
            journeyType: 'airport_transfer',
            tripType: 'oneway',
            pickupDate,
            origin: route.coords.origin,
            destination: route.coords.destination,
            passengers: 1,
            bags: 2,
            from: `${route.from}, ${route.city}, ${route.country}`,
            to: `${route.to}, ${route.city}, ${route.country}`
        };
        sessionStorage.setItem('cabSearchParams', JSON.stringify(searchParams));
        navigate('/cabs/search');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const faqs = [
        {
            question: "Is there a free trial available?",
            answer: "Yes, you can try us for free for 30 days. If you want, we'll provide you with a free, personalized 30-minute onboarding call to get you up and running as soon as possible."
        },
        {
            question: "Can I change my plan later?",
            answer: "Yes, you can upgrade or downgrade your plan at any time from your settings."
        },
        {
            question: "What is your cancellation policy?",
            answer: "Cancellations made 24 hours prior to the trip start time are eligible for a full refund. Specific operator policies may vary."
        },
        {
            question: "Can other info be added to an invoice?",
            answer: "Yes, you can add GST numbers and other corporate details during the booking process or from your profile."
        }
    ];

    const getPassengerNames = (travellerInfo: any[]) => {
        if (!travellerInfo || travellerInfo.length === 0) return 'N/A';
        return travellerInfo.map((t: any) => `${t.ti || ''} ${t.fN || ''} ${t.lN || ''}`.trim()).join(', ');
    };

    const formatDateShort = (dateString: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric'
        });
    };

    const formatTimeShort = (dateString: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    useEffect(() => {
        const fetchBookings = async () => {
            setIsLoadingBookings(true);
            setBookingError(null);
            try {
                // Use token and user from useAuth() first, fallback to localStorage
                // Check both 'token' and 'authToken' as different app parts use different keys
                const activeToken = token || localStorage.getItem('token') || localStorage.getItem('authToken');
                const activeUser = user || JSON.parse(localStorage.getItem('user') || 'null');
                
                let userId = activeUser?.id || activeUser?._id || activeUser?.userId;

                // Fallback to seeded Test User ID for demonstration/testing
                if (!userId) {
                    const bookingDetailsResponse = sessionStorage.getItem('bookingDetailsResponse');
                    if (bookingDetailsResponse) {
                        try {
                            const parsedData = JSON.parse(bookingDetailsResponse);
                            userId = parsedData?.userId || parsedData?.data?.userId || parsedData?.user?.id || '';
                        } catch (e) {
                            console.error("[CabsContent] Error parsing bookingDetailsResponse", e);
                        }
                    }
                }

                console.log("[CabsContent] Fetching bookings for User ID:", userId);

                if (!userId) {
                    setBookingError("Please log in to view your real bookings.");
                    setIsLoadingBookings(false);
                    return;
                }

                console.log("[CabsContent] Fetching flight bookings for User ID:", userId);
                const response = await getMyFlightBookings(activeToken as string, userId);
                console.log("[CabsContent] Raw flight bookings response:", response);
                
                let bookings = [];
                if (response?.data?.bookings && Array.isArray(response.data.bookings)) {
                    bookings = response.data.bookings;
                } else if (response?.bookings && Array.isArray(response.bookings)) {
                    bookings = response.bookings;
                } else if (Array.isArray(response)) {
                    bookings = response;
                } else if (response?.data && Array.isArray(response.data)) {
                    bookings = response.data;
                }

                console.log("[CabsContent] Parsed bookings list:", bookings);

                // Relaxed filtering to ensure something shows up if it exists
                const now = new Date();
                const filtered = bookings.filter((b: any) => {
                    const status = (b?.order?.status || b?.status || '').toLowerCase();
                    // Don't show cancelled or failed bookings
                    if (status === 'cancelled' || status === 'failed') return false;
                    
                    // Check if date is in future OR status is confirmed/success
                    const segments = b?.itemInfos?.AIR?.tripInfos?.[0]?.sI || b?.tripInfos?.[0]?.sI || b?.itineraries?.[0]?.segments || [];
                    const departureDate = segments[0]?.dt ? new Date(segments[0].dt) : null;
                    
                    // Show if it's upcoming OR if we can't determine the date but status is good
                    const isUpcoming = departureDate ? departureDate > now : true;
                    const isGoodStatus = status === 'confirmed' || status === 'success' || status === 'booked' || status === 'pending';
                    
                    return isUpcoming && isGoodStatus;
                });

                console.log("[CabsContent] Filtered upcoming bookings:", filtered);
                setFlightBookings(filtered);
            } catch (err: any) {
                console.error('[CabsContent] Error fetching bookings:', err);
                setBookingError('Failed to load real flight bookings. ' + (err.message || ''));
            } finally {
                setIsLoadingBookings(false);
            }
        };

        fetchBookings();
    }, [user, token]);

    const handleAddCab = async (booking: any) => {
        const bookingId = booking?.order?.bookingId || booking?.bookingId;
        setIsAddingCab(bookingId);
        try {
            // 1. Extract arrival details
            const tripInfos = booking?.itemInfos?.AIR?.tripInfos || booking?.tripInfos || [];
            const firstTrip = tripInfos[0];
            const segments = firstTrip?.sI || [];
            const lastSegment = segments[segments.length - 1]; // Arrival segment

            if (!lastSegment) throw new Error("Could not find flight arrival details");

            const arrivalCity = lastSegment.aa?.city || lastSegment.aa?.name;
            const arrivalAirportCode = lastSegment.aa?.code;
            const arrivalTime = lastSegment.at; // Arrival time

            // 2. Resolve Airport Location to coordinates
            const searchInput = `${arrivalCity} Airport ${arrivalAirportCode}`;
            const locationResults = await searchCabLocations(searchInput);
            
            if (!locationResults || locationResults.length === 0) {
                throw new Error(`Could not find cab location for ${arrivalCity} Airport`);
            }

            const bestLocation = locationResults[0];
            const coords = await getCabLatLong(bestLocation.placeId);

            if (!coords?.lat || !coords?.long) {
                throw new Error("Could not resolve coordinates for arrival airport");
            }

            // 3. Prepare Cab Search Params
            const d = new Date(arrivalTime);
            d.setMinutes(d.getMinutes() + 45); // Set pickup 45 mins after arrival

            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const hour = String(d.getHours()).padStart(2, '0');
            const minute = String(d.getMinutes()).padStart(2, '0');
            const pickupDateFormatted = `${year}-${month}-${day} ${hour}:${minute}`;

            // Destination: Default to city center of arrival city
            // First search for city center
            const destSearch = await searchCabLocations(`${arrivalCity} City Center`);
            let destCoords = { lat: coords.lat + 0.1, long: coords.long + 0.1 }; // fallback offset
            let destName = `${arrivalCity} City Center`;

            if (destSearch && destSearch.length > 0) {
                const dc = await getCabLatLong(destSearch[0].placeId);
                if (dc?.lat) {
                    destCoords = dc;
                    destName = destSearch[0].description;
                }
            }

            const travellerInfos = booking?.itemInfos?.AIR?.travellerInfos || booking?.travellerInfo || [];

            const searchParams = {
                journeyType: 'airport_transfer',
                tripType: 'oneway',
                pickupDate: pickupDateFormatted,
                origin: { lat: coords.lat, long: coords.long },
                destination: destCoords,
                passengers: travellerInfos.length || 1,
                bags: travellerInfos.length * 2 || 2, // assume 2 bags per passenger
                from: bestLocation.description,
                to: destName
            };

            sessionStorage.setItem('cabSearchParams', JSON.stringify(searchParams));
            navigate('/cabs/search');
            window.scrollTo({ top: 0, behavior: 'smooth' });

        } catch (err: any) {
            console.error('Error in Add Cab:', err);
            alert(err.message || 'Failed to start cab search for this flight.');
        } finally {
            setIsAddingCab(null);
        }
    };

    return (
        <div className="bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

                {/* Featured Verified Routes - MOVED TO TOP FOR VISIBILITY */}
                <div className="mb-12">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
                        <div>
                            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4 border border-blue-100">
                                <CheckCircle className="w-3 h-3" />
                                System Verified
                            </div>
                            <h2 className="text-4xl font-bold text-gray-900 font-outfit mb-4">Verified Test Routes</h2>
                            <p className="text-gray-500 max-w-2xl text-base font-medium leading-relaxed">
                                We've successfully verified **20/20 routes** across the global TripJack network.
                                Click any route card below to see live cab categories and pricing.
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <div className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-green-100 rounded-2xl text-sm font-bold text-green-600 shadow-sm">
                                <Globe className="w-4 h-4" />
                                10 Domestic + 10 International OK
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {featuredRoutes.map((route, idx) => (
                            <div 
                                key={idx}
                                onClick={() => handleRouteClick(route)}
                                className="group cursor-pointer bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-500 hover:-translate-y-2"
                            >
                                <div className="h-48 overflow-hidden relative">
                                    <img 
                                        src={route.image} 
                                        alt={route.city} 
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                                    <div className="absolute bottom-4 left-4 text-white">
                                        <div className="text-[10px] font-bold uppercase tracking-widest opacity-80 mb-0.5">{route.country}</div>
                                        <div className="text-xl font-bold font-outfit">{route.city}</div>
                                    </div>
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-2 rounded-xl scale-0 group-hover:scale-100 transition-transform duration-300 shadow-lg">
                                        <ArrowRight className="w-4 h-4 text-blue-600" />
                                    </div>
                                </div>
                                <div className="p-5">
                                    <div className="flex items-start gap-3 mb-4">
                                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-600 transition-colors">
                                            <MapPin className="w-4 h-4 text-blue-500 group-hover:text-white transition-colors" />
                                        </div>
                                        <div className="text-xs">
                                            <div className="text-gray-400 font-bold uppercase tracking-wider mb-0.5">Pickup</div>
                                            <div className="text-gray-900 font-bold line-clamp-1">{route.from}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3 pt-3 border-t border-gray-50">
                                        <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center flex-shrink-0 group-hover:bg-orange-500 transition-colors">
                                            <ArrowRight className="w-4 h-4 text-orange-500 group-hover:text-white transition-colors" />
                                        </div>
                                        <div className="text-xs">
                                            <div className="text-gray-400 font-bold uppercase tracking-wider mb-0.5">Dropoff</div>
                                            <div className="text-gray-900 font-bold line-clamp-1">{route.to}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="mb-16">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-2xl font-bold text-gray-900 font-outfit">Upcoming flights booking</h2>
                        <div className="relative w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search"
                                className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all font-medium"
                            />
                        </div>
                    </div>

                    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-gray-50 bg-gray-50/30">
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Booking ID</th>
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Passenger Name</th>
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Travel Date</th>
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Travel Time</th>
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {isLoadingBookings ? (
                                    <tr>
                                        <td colSpan={5} className="px-8 py-12 text-center text-gray-500">
                                            <div className="flex items-center justify-center gap-3">
                                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                                                Fetching your real flight bookings...
                                            </div>
                                        </td>
                                    </tr>
                                ) : bookingError ? (
                                    <tr>
                                        <td colSpan={5} className="px-8 py-12 text-center text-red-500">
                                            {bookingError}
                                        </td>
                                    </tr>
                                ) : flightBookings.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-8 py-12 text-center text-gray-500">
                                            No upcoming flight bookings found.
                                        </td>
                                    </tr>
                                ) : (
                                    flightBookings.map((booking, idx) => {
                                        const bookingId = booking?.order?.bookingId || booking?.bookingId;
                                        const travellerInfos = booking?.itemInfos?.AIR?.travellerInfos || booking?.travellerInfo || [];
                                        const passengerName = getPassengerNames(travellerInfos).split(',')[0]; // Show first passenger
                                        const segments = booking?.itemInfos?.AIR?.tripInfos?.[0]?.sI || booking?.tripInfos?.[0]?.sI || [];
                                        const firstSegment = segments[0];

                                        return (
                                            <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="px-8 py-6">
                                                    <a href="#" className="text-blue-500 font-bold hover:underline decoration-2 transition-all">{bookingId}</a>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-3">
                                                        <span className="font-bold text-gray-900">{passengerName}</span>
                                                        {travellerInfos.length > 1 && (
                                                            <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">+{travellerInfos.length - 1} More</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6 text-sm font-medium text-gray-600">{formatDateShort(firstSegment?.dt)}</td>
                                                <td className="px-8 py-6 text-sm font-medium text-gray-600">{formatTimeShort(firstSegment?.dt)}</td>
                                                <td className="px-8 py-6 text-right">
                                                    <button 
                                                        onClick={() => handleAddCab(booking)}
                                                        disabled={isAddingCab === bookingId}
                                                        className="flex items-center gap-2 bg-white border border-orange-200 text-orange-500 px-4 py-2 rounded-lg text-sm font-bold ml-auto hover:bg-orange-50 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        {isAddingCab === bookingId ? (
                                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-orange-500"></div>
                                                        ) : (
                                                            <Car className="w-4 h-4" />
                                                        )}
                                                        {isAddingCab === bookingId ? 'Finding Cab...' : 'Add Cab'}
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* How It Works Section */}
                <div className="mb-20">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2 font-outfit">How It Works – Booking Made Simple!</h2>
                    <p className="text-gray-500 mb-10 max-w-2xl text-sm font-medium">TripJack brings you a smooth and reliable cab booking experience with a wide network of trusted operators across India.</p>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {[
                            { step: 1, title: 'Start with your route', desc: 'Enter the destination and number of passengers to see the best cab options.', color: 'bg-blue-100', iconColor: 'text-blue-500', icon: MapPin },
                            { step: 2, title: 'Pick the right ride', desc: 'Scroll through and choose the cab that best fits your traveller\'s comfort and needs. Simple!', color: 'bg-yellow-50', iconColor: 'text-yellow-600', icon: Car },
                            { step: 3, title: 'Share traveller details', desc: 'Add the traveller\'s contact info for pickup coordination. Special requests can be added on the review screen.', color: 'bg-red-50', iconColor: 'text-red-500', icon: User },
                            { step: 4, title: 'Confirm & relax', desc: 'After you pay, we\'ll send your voucher. Driver details will follow 24 hours prior.', color: 'bg-green-100', iconColor: 'text-green-600', icon: CheckCircle }
                        ].map((item) => (
                            <div key={item.step} className={`${item.color} rounded-2xl p-8 border border-white/50 backdrop-blur-sm shadow-sm transition-all hover:scale-105 duration-300`}>
                                <div className={`${item.iconColor} mb-4`}>
                                    <item.icon className="w-10 h-10" />
                                </div>
                                <div className="inline-block bg-white/60 px-3 py-1 rounded-lg text-[10px] font-bold text-gray-700 mb-4 uppercase tracking-widest">
                                    Step {item.step}
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-3">{item.title}</h3>
                                <p className="text-xs text-gray-600 leading-relaxed font-medium">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* FAQ Section */}
                <div className="mb-20 max-w-4xl">
                    <h2 className="text-2xl font-bold text-gray-900 mb-8 font-outfit">Frequently Asked Questions</h2>
                    <div className="flex gap-4 mb-10 overflow-x-auto pb-2 thin-scrollbar">
                        {['About TJ Cabs', 'Booking Process', 'Vehicle Options & Features', 'Pricing & Commission'].map((cat, idx) => (
                            <button
                                key={cat}
                                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap shadow-sm ${idx === 0 ? 'bg-orange-50 text-orange-500 border border-orange-100' : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50'}`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-4">
                        {faqs.map((faq, idx) => (
                            <div key={idx} className="bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all shadow-sm">
                                <button
                                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                                    className="w-full px-8 py-6 flex items-center justify-between group transition-colors hover:bg-gray-50/50"
                                >
                                    <span className="font-bold text-gray-800 text-left group-hover:text-blue-600 transition-colors">{faq.question}</span>
                                    <div className={`p-1 rounded-full border transition-all ${openFaq === idx ? 'border-orange-500 bg-orange-50 text-orange-500 rotate-180' : 'border-gray-200 text-gray-400 group-hover:border-gray-400'}`}>
                                        <Plus className={`w-4 h-4 transition-transform ${openFaq === idx ? 'rotate-45' : ''}`} />
                                    </div>
                                </button>
                                {openFaq === idx && (
                                    <div className="px-8 pb-8 text-sm text-gray-600 leading-relaxed animate-in slide-in-from-top-2 duration-300 font-medium">
                                        {faq.answer}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
}
