import React, { useState, useEffect } from 'react';
import {
    FaStar, FaMapMarkerAlt, FaWifi,
    FaCamera, FaCalendarAlt, FaChevronRight,
    FaUser, FaChild, FaCheckCircle, FaTag
} from 'react-icons/fa';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import { getHotelProducts } from '../../features/hotels/services/hotelSearchService';

interface RoomCardProps {
    title: string;
    price: string | number;
    image: string;
    features: string[];
    oldPrice?: string | number;
    savePercent?: string;
    rateKey?: string;
    boardName?: string;
    adults?: number;
    children?: number;
    roomTypeCode?: string;
    numberOfRooms?: number;
    hotelData: any;
    searchParams: any;
}

const RoomCard: React.FC<RoomCardProps> = ({
    title, price, image, features, oldPrice, savePercent, rateKey, boardName,
    adults, children, roomTypeCode, numberOfRooms, hotelData, searchParams
}) => {
    const navigate = useNavigate();

    const handleSelect = () => {
        console.log('--- REDIRECTING TO BOOKING FLOW ---');
        console.log('Hotel Data:', hotelData);
        console.log('Search Params:', searchParams);
        console.log('Selected Room:', {
            title,
            price,
            image,
            rateKey,
            boardName,
            adults,
            children,
            roomTypeCode
        });

        navigate('/hotels/review-booking', {
            state: {
                hotelData,
                searchParams,
                selectedRoom: {
                    title,
                    price,
                    image,
                    rateKey,
                    boardName,
                    adults,
                    children,
                    roomTypeCode
                }
            }
        });
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all group">
            <div className="relative h-48">
                <img
                    src={image}
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.onerror = null;
                        target.style.display = 'none'; // Hide if image fails
                    }}
                />
                {numberOfRooms && (
                    <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-md font-bold">
                        {numberOfRooms} rooms available
                    </div>
                )}
                <div className="absolute top-2 right-2 text-white bg-black/20 p-1.5 rounded-full backdrop-blur-sm">
                    <FaCamera size={14} />
                </div>
            </div>
            <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-lg text-gray-800 flex-1">{title}</h3>
                    {roomTypeCode && (
                        <span className="text-xs text-gray-400 ml-2">#{roomTypeCode}</span>
                    )}
                </div>

                {/* Board type badge */}
                {boardName && (
                    <div className="mb-3">
                        <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-semibold">
                            <FaTag size={10} /> {boardName}
                        </span>
                    </div>
                )}

                {/* Occupancy info */}
                {(adults || children) && (
                    <div className="flex gap-3 mb-3 text-sm text-gray-600">
                        {adults && adults > 0 && (
                            <div className="flex items-center gap-1">
                                <FaUser size={12} className="text-blue-500" />
                                <span className="font-medium">{adults} Adult{adults > 1 ? 's' : ''}</span>
                            </div>
                        )}
                        {children && children > 0 && (
                            <div className="flex items-center gap-1">
                                <FaChild size={12} className="text-pink-500" />
                                <span className="font-medium">{children} Child{children > 1 ? 'ren' : ''}</span>
                            </div>
                        )}
                    </div>
                )}

                {/* Features */}
                <div className="space-y-1.5 mb-4 max-h-20 overflow-y-auto">
                    {features.map((feature, i) => (
                        <div key={i} className="flex items-start text-xs text-gray-600">
                            <FaCheckCircle className="text-green-500 mr-2 mt-0.5 flex-shrink-0" size={12} />
                            <span>{feature}</span>
                        </div>
                    ))}
                </div>

                {/* Price section */}
                <div className="border-t border-gray-100 pt-4">
                    <div className="flex justify-between items-end mb-3">
                        <div>
                            {oldPrice && (
                                <p className="text-gray-400 text-sm line-through">INR {typeof oldPrice === 'number' ? oldPrice.toLocaleString() : oldPrice}</p>
                            )}
                            {savePercent && (
                                <span className="text-red-600 text-xs bg-red-50 px-2 py-0.5 rounded font-bold">
                                    {savePercent}
                                </span>
                            )}
                        </div>
                        <div className="text-right">
                            <div className="flex items-baseline justify-end gap-1">
                                <span className="text-xs text-gray-500">INR</span>
                                <span className="text-2xl font-bold text-gray-900">
                                    {typeof price === 'number' ? price.toLocaleString() : price}
                                </span>
                            </div>
                            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">per night</p>
                        </div>
                    </div>
                    <button
                        onClick={handleSelect}
                        className="w-full bg-[#E81919] text-white font-bold py-2.5 rounded-md text-sm hover:bg-red-700 transition-all uppercase tracking-wide shadow-md hover:shadow-lg active:scale-[0.98]"
                    >
                        Book Now
                    </button>
                </div>
            </div>
        </div>
    );
}

const HotelDetailPage = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const location = useLocation();

    const [hotelData, setHotelData] = useState<any>(null);
    const [searchParams, setSearchParams] = useState<any>(null);
    const [roomProducts, setRoomProducts] = useState<any[]>([]);
    const [isLoadingRooms, setIsLoadingRooms] = useState(false);
    const [roomsError, setRoomsError] = useState<string | null>(null);

    useEffect(() => {
        if (location.state?.hotel) {
            setHotelData(location.state.hotel);
        }
        if (location.state?.searchParams) {
            setSearchParams(location.state.searchParams);
        } else {
            // Default search params fallback: Check-in tomorrow, 1 night, 2 adults
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const dayAfter = new Date(tomorrow);
            dayAfter.setDate(dayAfter.getDate() + 1);

            setSearchParams({
                checkIn: tomorrow.toISOString().split('T')[0],
                checkOut: dayAfter.toISOString().split('T')[0],
                rooms: [{ Adults: 2, Children: 0, childrenAges: [] }]
            });
        }
    }, [location]);

    useEffect(() => {
        if (hotelData?.propertyCode && hotelData?.brandCode && searchParams) {
            fetchRoomProducts();
        }
    }, [hotelData, searchParams]);

    const fetchRoomProducts = async () => {
        if (!hotelData?.propertyCode || !hotelData?.brandCode || !searchParams) {
            console.log('Missing required data for fetching rooms');
            return;
        }

        setIsLoadingRooms(true);
        setRoomsError(null);

        try {
            console.log('Fetching room products for:', {
                propertyId: id,
                propertyCode: hotelData.propertyCode,
                brandCode: hotelData.brandCode,
                searchParams
            });

            const response = await getHotelProducts(id!, {
                PropertyCode: hotelData.propertyCode,
                BrandCode: hotelData.brandCode,
                checkin: searchParams.checkIn,
                checkout: searchParams.checkOut,
                Rooms: searchParams.rooms.map((room: any) => {
                    // When children exist but ages are missing, generate default ages of 5
                    const childCount = room.Children || 0;
                    let childAges = room.childrenAges || [];

                    // If children count > 0 but childrenAges is empty, generate defaults
                    if (childCount > 0 && childAges.length === 0) {
                        childAges = Array(childCount).fill(5);
                    }

                    return {
                        numberOfRoom: 1,
                        adults: room.Adults,
                        children: childCount,
                        childrenAges: childAges
                    };
                })
            });

            console.log('Room products response:', response);

            // RateGain Product API returns { body: { products: [ { rate: [ ... ] } ] } }
            let rawRooms = response.body?.products || response.products || response.body || response.rooms || [];

            // Ensure we handle single object vs array
            if (rawRooms && !Array.isArray(rawRooms) && typeof rawRooms === 'object') {
                rawRooms = [rawRooms];
            }

            if (!Array.isArray(rawRooms)) {
                rawRooms = [];
            }

            // Flatten products so each rate is a separate card
            const flattenedRooms: any[] = [];
            rawRooms.forEach((room: any) => {
                const rates = Array.isArray(room.rate) ? room.rate : (room.rates ? (Array.isArray(room.rates) ? room.rates : [room.rates]) : []);

                if (rates.length > 0) {
                    rates.forEach((rate: any) => {
                        flattenedRooms.push({
                            ...room,
                            // Use rate-specific fields
                            rateKey: rate.rateKey || rate.RoomSelectionKey,
                            price: rate.totalPrice || rate.net || rate.rate || 0,
                            boardName: rate.boardName || room.boardName || "ROOM ONLY",
                            adults: rate.adults || room.adults || (searchParams.rooms[0].Adults),
                            children: rate.children || room.children || (searchParams.rooms[0].Children),
                            roomTypeName: room.name || room.roomTypeName || "Standard Room",
                            roomTypeCode: room.roomCode || room.roomTypeCode || ""
                        });
                    });
                } else {
                    // Fallback for rooms without explicit rates array
                    flattenedRooms.push({
                        ...room,
                        rateKey: room.rateKey || "",
                        price: room.price || room.rate || 0,
                        roomTypeName: room.name || room.roomTypeName || "Standard Room"
                    });
                }
            });

            console.log('Final flattened room products:', flattenedRooms);
            setRoomProducts(flattenedRooms);
        } catch (error: any) {
            console.error('Error fetching room products:', error);
            setRoomsError(error.message || 'Failed to fetch room products');
        } finally {
            setIsLoadingRooms(false);
        }
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' });
    };

    const getRoomsGuestsSummary = () => {
        if (!searchParams?.rooms || searchParams.rooms.length === 0) {
            return '1 Room, 2 Guests';
        }

        const totalRooms = searchParams.rooms.length;
        const totalAdults = searchParams.rooms.reduce((sum: number, room: any) => sum + room.Adults, 0);
        const totalChildren = searchParams.rooms.reduce((sum: number, room: any) => sum + room.Children, 0);
        const totalGuests = totalAdults + totalChildren;

        return `${totalRooms} Room${totalRooms > 1 ? 's' : ''}, ${totalGuests} Guest${totalGuests > 1 ? 's' : ''}`;
    };

    const calculateNights = () => {
        if (!searchParams?.checkIn || !searchParams?.checkOut) return 0;
        const checkIn = new Date(searchParams.checkIn);
        const checkOut = new Date(searchParams.checkOut);
        const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    if (!hotelData) {
        return (
            <div className="min-h-screen bg-white flex flex-col">
                <PackagesHeader activeService="hotels" />
                <div className="flex-grow flex items-center justify-center">
                    <div className="text-center">
                        <p className="text-gray-600 mb-4">Hotel information not found</p>
                        <button
                            onClick={() => navigate('/hotels/search')}
                            className="bg-[#1e1e6e] text-white px-6 py-2 rounded hover:bg-blue-900"
                        >
                            Back to Search
                        </button>
                    </div>
                </div>

            </div>
        );
    }

    const displayImages = hotelData.images && hotelData.images.length > 0
        ? hotelData.images
        : [
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80'
        ];

    const nights = calculateNights();

    return (
        <div className="min-h-screen bg-white flex flex-col">
            <PackagesHeader activeService="hotels" />

            {/* Search Sub-Header */}
            <div className="bg-[#1e1e6e] text-white p-3 py-4 shadow-inner">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-6 items-end">
                    <div className="flex-grow grid grid-cols-1 md:grid-cols-4 gap-6 w-full">
                        <div className="relative group">
                            <label className="text-[10px] text-gray-400 block mb-1 font-medium transition-colors group-hover:text-white">City, Property Name Or Location</label>
                            <input type="text" value={hotelData.location || searchParams?.location || 'Selected Location'} className="w-full bg-transparent border-b border-gray-600 pb-2 text-sm font-semibold focus:outline-none focus:border-white transition-colors cursor-default" readOnly />
                        </div>
                        <div className="relative group">
                            <label className="text-[10px] text-gray-400 block mb-1 font-medium transition-colors group-hover:text-white">Check In</label>
                            <div className="flex justify-between items-center border-b border-gray-600 pb-2 transition-colors group-hover:border-white">
                                <span className="text-sm font-semibold">{searchParams?.checkIn ? formatDate(searchParams.checkIn) : 'Select Date'}</span>
                                <FaCalendarAlt className="text-gray-400 group-hover:text-white" />
                            </div>
                        </div>
                        <div className="relative group">
                            <label className="text-[10px] text-gray-400 block mb-1 font-medium transition-colors group-hover:text-white">Check Out</label>
                            <div className="flex justify-between items-center border-b border-gray-600 pb-2 transition-colors group-hover:border-white">
                                <span className="text-sm font-semibold">{searchParams?.checkOut ? formatDate(searchParams.checkOut) : 'Select Date'}</span>
                                <FaCalendarAlt className="text-gray-400 group-hover:text-white" />
                            </div>
                        </div>
                        <div className="relative group">
                            <label className="text-[10px] text-gray-400 block mb-1 font-medium transition-colors group-hover:text-white">Rooms & Guests</label>
                            <div className="flex justify-between items-center border-b border-gray-600 pb-2 transition-colors group-hover:border-white">
                                <span className="text-sm font-semibold">{getRoomsGuestsSummary()}</span>
                            </div>
                        </div>
                    </div>
                    <button className="bg-white text-[#1e1e6e] px-10 py-2 rounded font-bold uppercase text-[12px] hover:bg-gray-100 transition-all shadow-md active:scale-95 w-full md:w-auto">
                        Search
                    </button>
                </div>
            </div>

            <main className="flex-grow">
                <div className="max-w-7xl mx-auto px-4 py-6">
                    {/* Breadcrumb */}
                    <div className="flex items-center text-[11px] text-[#4b4be0] mb-5 font-bold uppercase tracking-wider">
                        <span className="cursor-pointer hover:underline flex items-center gap-1" onClick={() => navigate('/dashboard')}>Home</span>
                        <FaChevronRight className="mx-2 text-gray-300" size={8} />
                        <span className="cursor-pointer hover:underline" onClick={() => navigate('/hotels/search')}>Hotels In {searchParams?.location || 'Selected Location'}</span>
                        <FaChevronRight className="mx-2 text-gray-300" size={8} />
                        <span className="text-gray-500">{hotelData.name}</span>
                    </div>

                    {/* Hotel Header with Badges */}
                    <div className="mb-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <h1 className="text-3xl font-bold text-gray-900">{hotelData.name}</h1>
                                    <div className="flex text-[#FFC107] text-sm">
                                        {[...Array(Math.min(hotelData.rating || 5, 5))].map((_, i) => <FaStar key={i} />)}
                                    </div>
                                </div>

                                {/* Badges */}
                                <div className="flex flex-wrap gap-2 mb-2">
                                    {hotelData.badges && hotelData.badges.map((badge: string, i: number) => (
                                        <span key={i} className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-md font-semibold">
                                            {badge}
                                        </span>
                                    ))}
                                    {hotelData.discount && (
                                        <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-md font-bold">
                                            {hotelData.discount}% OFF
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center text-sm text-gray-600 font-medium gap-4">
                                    <div className="flex items-center">
                                        <FaMapMarkerAlt className="text-[#E81919] mr-2" />
                                        <span>{hotelData.address || hotelData.location || hotelData.city || 'Location not available'}</span>
                                    </div>
                                    {hotelData.distance && (
                                        <span className="text-blue-600">• {hotelData.distance}</span>
                                    )}
                                </div>
                            </div>

                            {/* Review Score */}
                            {(hotelData.reviewScore || hotelData.reviews) && (
                                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 min-w-[180px]">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-blue-600 text-white text-2xl font-bold px-4 py-3 rounded-lg">
                                            {hotelData.reviewScore || '4.5'}
                                        </div>
                                        <div>
                                            <div className="font-bold text-gray-900 text-sm">{hotelData.reviewLabel || 'Excellent'}</div>
                                            <div className="text-xs text-gray-500">{hotelData.reviews || 0} reviews</div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Main Layout */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
                        {/* Gallery Section */}
                        <div className="lg:col-span-8">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 h-[400px] md:h-[500px]">
                                <div className="md:col-span-2 h-full overflow-hidden rounded-l-xl shadow-md">
                                    <img
                                        src={displayImages[0]}
                                        alt="Main"
                                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                                        onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.onerror = null;
                                            target.style.display = 'none';
                                        }}
                                    />
                                </div>
                                <div className="grid grid-rows-2 gap-2 h-full">
                                    <div className="overflow-hidden rounded-tr-xl shadow-md h-full">
                                        <img
                                            src={displayImages[1] || displayImages[0]}
                                            alt="Secondary"
                                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                                            onError={(e) => {
                                                const target = e.target as HTMLImageElement;
                                                target.onerror = null;
                                                target.style.display = 'none';
                                            }}
                                        />
                                    </div>
                                    <div className="relative overflow-hidden rounded-br-xl shadow-md h-full">
                                        <img
                                            src={displayImages[2] || displayImages[0]}
                                            alt="Tertiary"
                                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                                            onError={(e) => {
                                                const target = e.target as HTMLImageElement;
                                                target.onerror = null;
                                                target.style.display = 'none';
                                            }}
                                        />
                                        <button className="absolute bottom-5 right-5 bg-black/70 backdrop-blur-md text-white px-5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-black/90 transition-all border border-white/30 shadow-xl">
                                            <FaCamera size={16} /> View All {displayImages.length} Photos
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Price Summary Sidebar */}
                        <div className="lg:col-span-4 h-full">
                            <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 sticky top-4">
                                <div className="mb-4">
                                    <h3 className="font-bold text-gray-900 text-xl mb-1">Price Summary</h3>
                                    <p className="text-sm text-gray-500">{getRoomsGuestsSummary()} • {nights} Night{nights !== 1 ? 's' : ''}</p>
                                </div>

                                <div className="space-y-3 mb-6 pb-6 border-b border-gray-100">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Base Price</span>
                                        <span className="font-semibold text-gray-900">INR {hotelData.price?.toLocaleString() || '0'}</span>
                                    </div>
                                    {hotelData.originalPrice && (
                                        <>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-600">Original Price</span>
                                                <span className="line-through text-gray-400">INR {hotelData.originalPrice.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-green-600 font-semibold">Savings</span>
                                                <span className="font-semibold text-green-600">
                                                    INR {(hotelData.originalPrice - hotelData.price).toLocaleString()}
                                                </span>
                                            </div>
                                        </>
                                    )}
                                </div>

                                {/* Features in sidebar */}
                                {hotelData.features && hotelData.features.length > 0 && (
                                    <div className="space-y-2 mb-6">
                                        {hotelData.features.slice(0, 3).map((feature: string, i: number) => (
                                            <div key={i} className="flex items-center text-xs text-gray-700 gap-2">
                                                <FaCheckCircle className="text-green-500 flex-shrink-0" size={14} />
                                                <span className="font-medium">{feature}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="space-y-3">
                                    <div className="bg-blue-50 rounded-lg p-4">
                                        <div className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">Starting From</div>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-3xl font-bold text-gray-900">INR {hotelData.price?.toLocaleString() || '0'}</span>
                                            <span className="text-sm text-gray-500">/ night</span>
                                        </div>
                                        <div className="text-xs text-gray-500 mt-1">+ taxes & fees</div>
                                    </div>

                                    <button
                                        disabled={isLoadingRooms || (!isLoadingRooms && roomProducts.length === 0)}
                                        onClick={() => {
                                            console.log('--- SIDEBAR BOOK YOUR STAY CLICKED ---');

                                            // Check if there are any available rooms
                                            if (!roomProducts || roomProducts.length === 0) {
                                                alert('No rooms available for the selected dates. Please try different dates.');
                                                return;
                                            }

                                            // Get the first available room (usually cheapest)
                                            const firstRoom = roomProducts[0];
                                            console.log('First room data selected from sidebar:', firstRoom);

                                            // Find the rate key robustly
                                            const rateKey = firstRoom.rateKey ||
                                                firstRoom.RoomSelectionKey ||
                                                (firstRoom.rate && firstRoom.rate[0]?.rateKey) ||
                                                (firstRoom.rates && firstRoom.rates[0]?.rateKey) ||
                                                '';

                                            const roomInfo = {
                                                title: firstRoom.roomTypeName || firstRoom.name || hotelData.name,
                                                price: firstRoom.price || (firstRoom.rates?.[0]?.net) || (firstRoom.rate?.[0]?.net) || 0,
                                                image: firstRoom.images?.[0] || hotelData.image,
                                                rateKey: rateKey,
                                                boardName: firstRoom.boardName || firstRoom.rates?.[0]?.boardName || firstRoom.rate?.[0]?.boardName || 'ROOM ONLY',
                                                adults: firstRoom.adults || (searchParams?.rooms?.[0]?.Adults) || 2,
                                                children: firstRoom.children || (searchParams?.rooms?.[0]?.Children) || 0,
                                                roomTypeCode: firstRoom.roomTypeCode || firstRoom.code || firstRoom.roomCode || ''
                                            };

                                            if (!roomInfo.rateKey) {
                                                console.error('CRITICAL: No rateKey found for sidebar room selection');
                                                alert('This room has no valid rate key. Please select a specific room from the list below.');
                                                return;
                                            }

                                            console.log('Navigating to review-booking with robust roomInfo:', roomInfo);

                                            navigate('/hotels/review-booking', {
                                                state: {
                                                    hotelData,
                                                    searchParams,
                                                    selectedRoom: roomInfo
                                                }
                                            });
                                        }}
                                        className={`w-full font-bold py-3.5 rounded-lg text-sm transition-all shadow-lg hover:shadow-xl active:scale-[0.98] uppercase tracking-wide ${isLoadingRooms || roomProducts.length === 0
                                            ? 'bg-gray-400 cursor-not-allowed'
                                            : 'bg-[#1e1e6e] text-white hover:bg-blue-900'
                                            }`}
                                    >
                                        {isLoadingRooms ? 'Loading Rooms...' : 'Book Your Stay'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Amenities Grid */}
                    {hotelData.amenities && hotelData.amenities.length > 0 && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-10">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-1.5 h-10 bg-[#FFC107] rounded-full"></div>
                                <h2 className="text-2xl font-bold text-gray-900">Hotel Facilities</h2>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {hotelData.amenities.map((amenity: string, i: number) => (
                                    <div key={i} className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 transition-colors group">
                                        <div className="p-2.5 bg-gray-50 rounded-lg group-hover:bg-blue-100 transition-colors border border-gray-100">
                                            <FaWifi className="text-gray-500 group-hover:text-blue-600" size={18} />
                                        </div>
                                        <span className="text-sm font-semibold text-gray-700 group-hover:text-gray-900">{amenity}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Available Rooms Section */}
                    <div className="mb-20" id="rooms">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900 mb-1">Select Your Room</h2>
                                <p className="text-gray-600">Select your preferred room to continue</p>
                            </div>
                            {roomProducts.length > 0 && (
                                <div className="text-sm text-gray-500">
                                    <span className="font-semibold text-gray-900">{roomProducts.length}</span> room type{roomProducts.length !== 1 ? 's' : ''} available
                                </div>
                            )}
                        </div>

                        {isLoadingRooms && (
                            <div className="flex items-center justify-center py-20 bg-white rounded-xl shadow-sm border border-gray-200">
                                <div className="text-center">
                                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                                    <p className="text-gray-600 font-medium">Loading available rooms...</p>
                                </div>
                            </div>
                        )}

                        {roomsError && (
                            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-8 text-center shadow-sm">
                                <div className="text-5xl mb-4">⚠️</div>
                                <p className="text-gray-800 font-semibold mb-2 text-lg">No API data</p>
                                <p className="text-sm text-gray-600 mb-4">We couldn't retrieve room products at this time.</p>
                                <button
                                    onClick={fetchRoomProducts}
                                    className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-semibold shadow-md hover:shadow-lg transition-all"
                                >
                                    Try Again
                                </button>
                            </div>
                        )}

                        {!isLoadingRooms && !roomsError && roomProducts.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {roomProducts.map((room: any, index: number) => (
                                    <RoomCard
                                        key={index}
                                        title={room.roomTypeName || `Room ${index + 1}`}
                                        price={room.price || 0}
                                        image={displayImages[0]}
                                        features={[
                                            room.boardName || 'Room Only',
                                            `Sleeps ${(room.adults || 0) + (room.children || 0)} guests`,
                                            room.adults ? `${room.adults} Adult${room.adults > 1 ? 's' : ''}` : '',
                                            room.children ? `${room.children} Child${room.children > 1 ? 'ren' : ''}` : ''
                                        ].filter(Boolean)}
                                        rateKey={room.rateKey}
                                        boardName={room.boardName}
                                        adults={room.adults}
                                        children={room.children}
                                        roomTypeCode={room.roomTypeCode}
                                        numberOfRooms={room.numberOfRooms}
                                        hotelData={hotelData}
                                        searchParams={searchParams}
                                    />
                                ))}
                            </div>
                        )}

                        {!isLoadingRooms && !roomsError && roomProducts.length === 0 && (
                            <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center shadow-sm">
                                <div className="text-4xl mb-3">📭</div>
                                <p className="text-gray-800 font-semibold text-lg">No API data</p>
                                <p className="text-sm text-gray-600">No rooms are currently available for this property.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <PackagesFooter />
        </div>
    );
};

export default HotelDetailPage;
