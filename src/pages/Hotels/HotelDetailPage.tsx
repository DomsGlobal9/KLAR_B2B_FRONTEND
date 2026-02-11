import React, { useState, useEffect } from 'react';
import {
    FaStar, FaMapMarkerAlt, FaWifi,
    FaCamera, FaCalendarAlt, FaChevronRight,
    FaUser, FaChild, FaCheckCircle, FaTag,
    FaSwimmingPool, FaDumbbell, FaUtensils, FaGlassMartiniAlt,
    FaCar, FaSpa, FaBriefcase, FaSnowflake,
    FaTv, FaTshirt, FaConciergeBell, FaBus,
    FaCoffee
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
                <div className="space-y-1.5 mb-4">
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
};

interface GalleryModalProps {
    isOpen: boolean;
    onClose: () => void;
    images: string[];
    hotelName: string;
}

const GalleryModal: React.FC<GalleryModalProps> = ({ isOpen, onClose, images, hotelName }) => {
    const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);

    if (!isOpen) return null;

    const handleNext = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (selectedImageIndex !== null) {
            setSelectedImageIndex((selectedImageIndex + 1) % images.length);
        }
    };

    const handlePrev = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (selectedImageIndex !== null) {
            setSelectedImageIndex((selectedImageIndex - 1 + images.length) % images.length);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] bg-white overflow-y-auto animate-in fade-in duration-300">
            {/* Header */}
            <div className="sticky top-0 bg-white/80 backdrop-blur-md z-10 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-gray-900">{hotelName}</h2>
                    <p className="text-sm text-gray-500">{images.length} Photos</p>
                </div>
                <button
                    onClick={onClose}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600 hover:text-gray-900"
                >
                    <FaChevronRight className="rotate-180" size={24} />
                </button>
            </div>

            {/* Image Grid */}
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
                    {images.map((img, idx) => (
                        <div
                            key={idx}
                            className="break-inside-avoid relative group cursor-pointer overflow-hidden rounded-xl shadow-sm hover:shadow-xl transition-all duration-500"
                            onClick={() => setSelectedImageIndex(idx)}
                        >
                            <img
                                src={img}
                                alt={`${hotelName} - ${idx + 1}`}
                                className="w-full h-auto object-cover group-hover:scale-110 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Lightbox / Large View */}
            {selectedImageIndex !== null && (
                <div
                    className="fixed inset-0 z-[110] bg-black/95 flex flex-col items-center justify-center p-4 animate-in zoom-in duration-300"
                    onClick={() => setSelectedImageIndex(null)}
                >
                    <button
                        className="absolute top-6 right-6 text-white/70 hover:text-white p-2 text-3xl transition-colors"
                        onClick={() => setSelectedImageIndex(null)}
                    >
                        ✕
                    </button>

                    <div className="relative w-full max-w-5xl max-h-[85vh] flex items-center justify-center">
                        <button
                            className="absolute -left-12 lg:-left-20 text-white/50 hover:text-white p-4 transition-colors"
                            onClick={handlePrev}
                        >
                            <FaChevronRight className="rotate-180" size={40} />
                        </button>

                        <img
                            src={images[selectedImageIndex]}
                            alt="Full View"
                            className="max-w-full max-h-[85vh] object-contain shadow-2xl rounded-lg"
                        />

                        <button
                            className="absolute -right-12 lg:-right-20 text-white/50 hover:text-white p-4 transition-colors"
                            onClick={handleNext}
                        >
                            <FaChevronRight size={40} />
                        </button>
                    </div>

                    <div className="mt-8 text-white/70 text-sm font-medium">
                        {selectedImageIndex + 1} / {images.length}
                    </div>
                </div>
            )}
        </div>
    );
};

// Helper for mapping amenity names to icons
const getAmenityIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('wifi') || lower.includes('internet')) return <FaWifi className="text-blue-500" />;
    if (lower.includes('pool') || lower.includes('swimming')) return <FaSwimmingPool className="text-cyan-500" />;
    if (lower.includes('gym') || lower.includes('fitness') || lower.includes('health club')) return <FaDumbbell className="text-gray-700" />;
    if (lower.includes('restaurant') || lower.includes('dining') || lower.includes('breakfast') || lower.includes('buffet')) return <FaUtensils className="text-orange-500" />;
    if (lower.includes('bar') || lower.includes('cocktail') || lower.includes('lounge')) return <FaGlassMartiniAlt className="text-purple-500" />;
    if (lower.includes('parking') || lower.includes('valet')) return <FaCar className="text-blue-600" />;
    if (lower.includes('spa') || lower.includes('sauna') || lower.includes('massage') || lower.includes('steam')) return <FaSpa className="text-pink-500" />;
    if (lower.includes('business') || lower.includes('meeting') || lower.includes('conference')) return <FaBriefcase className="text-brown-600" />;
    if (lower.includes('air conditioning') || lower.includes('ac')) return <FaSnowflake className="text-blue-300" />;
    if (lower.includes('tv') || lower.includes('television')) return <FaTv className="text-slate-800" />;
    if (lower.includes('laundry') || lower.includes('dry cleaning')) return <FaTshirt className="text-teal-500" />;
    if (lower.includes('concierge') || lower.includes('reception') || lower.includes('bellboy') || lower.includes('room service')) return <FaConciergeBell className="text-amber-600" />;
    if (lower.includes('shuttle') || lower.includes('transfer') || lower.includes('bus')) return <FaBus className="text-red-500" />;
    if (lower.includes('coffee') || lower.includes('cafe')) return <FaCoffee className="text-amber-800" />;

    return <FaCheckCircle className="text-green-500" />;
};

// Helper for categorizing amenities
const categorizeAmenities = (amenities: string[]) => {
    const categories: { [key: string]: string[] } = {
        "Food & Drink": [],
        "Wellness & Spa": [],
        "Services & Convenience": [],
        "Business & Meeting": [],
        "Room Features": [],
        "General Facilities": []
    };

    amenities.forEach(amenity => {
        const lower = amenity.toLowerCase();
        if (lower.includes('restaurant') || lower.includes('bar') || lower.includes('breakfast') || lower.includes('dining') || lower.includes('coffee') || lower.includes('buffet') || lower.includes('lounge')) {
            categories["Food & Drink"].push(amenity);
        } else if (lower.includes('pool') || lower.includes('swimming') || lower.includes('gym') || lower.includes('fitness') || lower.includes('spa') || lower.includes('sauna') || lower.includes('massage') || lower.includes('wellness')) {
            categories["Wellness & Spa"].push(amenity);
        } else if (lower.includes('wifi') || lower.includes('internet') || lower.includes('parking') || lower.includes('laundry') || lower.includes('reception') || lower.includes('concierge') || lower.includes('shuttle') || lower.includes('transfer')) {
            categories["Services & Convenience"].push(amenity);
        } else if (lower.includes('business') || lower.includes('meeting') || lower.includes('conference')) {
            categories["Business & Meeting"].push(amenity);
        } else if (lower.includes('air conditioning') || lower.includes('tv') || lower.includes('television') || lower.includes('safe') || lower.includes('mini bar')) {
            categories["Room Features"].push(amenity);
        } else {
            categories["General Facilities"].push(amenity);
        }
    });

    // Remove empty categories
    return Object.fromEntries(Object.entries(categories).filter(([_, list]) => list.length > 0));
};


const HotelDetailPage = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const location = useLocation();

    const [hotelData, setHotelData] = useState<any>(null);
    const [searchParams, setSearchParams] = useState<any>(null);
    const [roomProducts, setRoomProducts] = useState<any[]>([]);
    const [isLoadingRooms, setIsLoadingRooms] = useState(false);
    const [roomsError, setRoomsError] = useState<string | null>(null);
    const [isGalleryOpen, setIsGalleryOpen] = useState(false);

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
                rooms: [{ Adults: 1, Children: 0, childrenAges: [] }]
            });
        }
    }, [location]);

    useEffect(() => {
        if (hotelData?.propertyCode && hotelData?.brandCode && searchParams && !isLoadingRooms) {
            fetchRoomProducts();
        }
    }, [hotelData?.propertyCode, hotelData?.brandCode, searchParams]);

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

            // RESTORE DESCRIPTION AND IMAGES FROM DETAILED RESPONSE
            if (response.body) {
                const detailedInfo = response.body;

                // Extract a more robust list of amenities
                let apiAmenities: string[] = [];
                if (detailedInfo.facility) {
                    apiAmenities = Array.isArray(detailedInfo.facility)
                        ? detailedInfo.facility.map((f: any) => (typeof f === 'object' ? (f.name || f.description || f.code || '') : f))
                        : [detailedInfo.facility];
                } else if (detailedInfo.hotelAmenities) {
                    apiAmenities = Array.isArray(detailedInfo.hotelAmenities) ? detailedInfo.hotelAmenities : [];
                } else if (detailedInfo.hotelBoard) {
                    apiAmenities = Array.isArray(detailedInfo.hotelBoard)
                        ? detailedInfo.hotelBoard.map((f: any) => (typeof f === 'object' ? (f.name || f.description || '') : f))
                        : [detailedInfo.hotelBoard];
                }

                setHotelData((prev: any) => ({
                    ...prev,
                    description: detailedInfo.description || prev.description,
                    latitude: detailedInfo.latitude || prev.latitude,
                    longitude: detailedInfo.longitude || prev.longitude,
                    images: (detailedInfo.images && detailedInfo.images.length > 0) ? detailedInfo.images : prev.images,
                    address: detailedInfo.address || prev.address,
                    city: detailedInfo.city || prev.city,
                    phoneNumber: detailedInfo.phone || prev.phoneNumber,
                    amenities: apiAmenities.length > 0 ? apiAmenities : prev.amenities,
                    // Restore review info if available
                    reviewScore: detailedInfo.categoryName?.includes('STAR') ? prev.reviewScore : (detailedInfo.reviewScore || prev.reviewScore),
                }));
            }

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
        : [];

    const nights = calculateNights();

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">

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
                            <div
                                className="grid grid-cols-1 md:grid-cols-[500.56px_276.62px] gap-[8.79px] h-auto md:h-[384.94px] max-w-[785.97px]"
                                style={{ opacity: 1 }}
                            >
                                {/* Main Image */}
                                <div
                                    className="h-[300px] md:h-full overflow-hidden shadow-md"
                                    style={{ borderRadius: '8.78px' }}
                                >
                                    <img
                                        src={displayImages[0] || 'https://via.placeholder.com/500x385?text=No+Image'}
                                        alt="Main"
                                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                                        onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.onerror = null;
                                            target.style.display = 'none';
                                        }}
                                    />
                                </div>

                                {/* Right Column - Only show if there are more images */}
                                <div className="grid grid-rows-2 gap-[10.26px] h-full">
                                    <div
                                        className="overflow-hidden shadow-md h-[187.34px] md:h-full"
                                        style={{ borderRadius: '8.78px' }}
                                    >
                                        <img
                                            src={displayImages[1] || displayImages[0] || 'https://via.placeholder.com/276x187?text=No+Image'}
                                            alt="Secondary"
                                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                                            onError={(e) => {
                                                const target = e.target as HTMLImageElement;
                                                target.onerror = null;
                                                target.style.display = 'none';
                                            }}
                                        />
                                    </div>
                                    <div
                                        className="relative overflow-hidden shadow-md h-[187.34px] md:h-full"
                                        style={{ borderRadius: '8.78px' }}
                                    >
                                        <img
                                            src={displayImages[2] || displayImages[0] || 'https://via.placeholder.com/276x187?text=No+Image'}
                                            alt="Tertiary"
                                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                                            onError={(e) => {
                                                const target = e.target as HTMLImageElement;
                                                target.onerror = null;
                                                target.style.display = 'none';
                                            }}
                                        />
                                        {displayImages.length > 3 && (
                                            <button
                                                onClick={() => setIsGalleryOpen(true)}
                                                className="absolute inset-0 bg-black/40 hover:bg-black/50 transition-colors flex flex-col items-center justify-center text-white font-bold group"
                                            >
                                                <FaCamera size={24} className="mb-2 group-hover:scale-110 transition-transform" />
                                                <span className="text-sm">View All {displayImages.length} Photos</span>
                                            </button>
                                        )}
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
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-1.5 h-10 bg-[#FFC107] rounded-full"></div>
                                <h2 className="text-2xl font-bold text-gray-900">Hotel Facilities</h2>
                            </div>

                            <div className="space-y-10">
                                {Object.entries(categorizeAmenities(hotelData.amenities)).map(([category, list]) => (
                                    <div key={category} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                                        <h3 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
                                            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                            {category}
                                        </h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                            {list.map((amenity: string, i: number) => (
                                                <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-gray-50 bg-gray-50/30 hover:bg-white hover:shadow-md hover:border-blue-100 transition-all group">
                                                    <div className="p-2.5 bg-white rounded-lg shadow-sm group-hover:bg-blue-50 transition-colors border border-gray-100 group-hover:border-blue-200 flex items-center justify-center min-w-[42px]">
                                                        {getAmenityIcon(amenity)}
                                                    </div>
                                                    <span className="text-sm font-semibold text-gray-700 group-hover:text-blue-700 transition-colors leading-tight">
                                                        {amenity}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Hotel Description Section */}
                    {hotelData.description && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-10">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-1.5 h-10 bg-[#FFC107] rounded-full"></div>
                                <h2 className="text-2xl font-bold text-gray-900">Hotel Description</h2>
                            </div>
                            <div className="text-gray-700 leading-relaxed text-sm">
                                {hotelData.description}
                            </div>
                        </div>
                    )}

                    {/* Available Rooms Section - Restored and Positioned after Description */}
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
                                        // Prioritize room-specific images, fall back to hotel main image
                                        image={room.images?.[0] || room.image || displayImages[0]}
                                        features={[
                                            room.boardName || 'Room Only',
                                            `Sleeps ${(room.adults || 0) + (room.children || 0)} guests`,
                                            room.adults ? `${room.adults} Adult${room.adults > 1 ? 's' : ''}` : '',
                                            room.children ? `${room.children} Child${room.children > 1 ? 'ren' : ''}` : '',
                                            // Add room amenities if available
                                            ...(room.amenities || []),
                                            ...(room.facilities || [])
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


                    {/* Location Section */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-10">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-1.5 h-10 bg-[#FFC107] rounded-full"></div>
                            <h2 className="text-2xl font-bold text-gray-900">Location</h2>
                        </div>
                        <div
                            className="relative w-full h-[400px] rounded-lg overflow-hidden border border-gray-100 shadow-inner group cursor-pointer"
                            onClick={() => {
                                const query = hotelData.latitude && hotelData.longitude
                                    ? `${hotelData.latitude},${hotelData.longitude}`
                                    : encodeURIComponent(`${hotelData.name} ${hotelData.address || hotelData.city || ''}`);
                                window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
                            }}
                        >
                            <iframe
                                width="100%"
                                height="100%"
                                frameBorder="0"
                                style={{ border: 0, pointerEvents: 'none' }}
                                src={`https://www.google.com/maps/embed/v1/place?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''}&q=${hotelData.latitude && hotelData.longitude ? `${hotelData.latitude},${hotelData.longitude}` : encodeURIComponent(hotelData.name + ' ' + (hotelData.address || hotelData.city || ''))}`}
                                allowFullScreen
                            ></iframe>

                            {/* Enlarge Overlay */}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 flex items-center justify-center transition-all duration-300">
                                <div className="bg-white/90 backdrop-blur-sm text-blue-600 px-4 py-3 rounded-full font-bold shadow-lg transform translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center gap-2">
                                    <FaMapMarkerAlt size={16} />
                                    <span>Open in Google Maps</span>
                                </div>
                            </div>
                        </div>
                        {/* <div className="mt-4 flex items-center text-sm text-gray-600 font-medium">
                            <FaMapMarkerAlt className="text-[#E81919] mr-2" />
                            <span>{hotelData.address || hotelData.location || hotelData.city}</span>
                        </div> */}
                    </div>


                </div>
            </main>


            {/* Modal for all images */}
            <GalleryModal
                isOpen={isGalleryOpen}
                onClose={() => setIsGalleryOpen(false)}
                images={hotelData.images || []}
                hotelName={hotelData.name}
            />
        </div>
    );
};

export default HotelDetailPage;
