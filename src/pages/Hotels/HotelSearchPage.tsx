import React, { useEffect, useState } from 'react';
import HotelFilters from '../../features/hotels/components/HotelFilters';
import HotelList from '../../features/hotels/components/HotelList';
import { FaChevronRight, FaCalendarAlt } from 'react-icons/fa';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import type { RoomOccupancy, Hotel, HotelSearchResponse } from '../../features/hotels/types/hotelTypes';
import { searchHotels } from '../../features/hotels/services/hotelSearchService';

const HotelSearchPage = () => {
    const [searchParams, setSearchParams] = useState<{
        location: string;
        destinationCode: string;
        checkIn: string;
        checkOut: string;
        rooms: RoomOccupancy[];
        bookForGroup: boolean;
    } | null>(null);

    const [hotels, setHotels] = useState<Hotel[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalHotels, setTotalHotels] = useState(0);

    const ITEMS_per_PAGE = 10;

    useEffect(() => {
        const storedParams = sessionStorage.getItem('hotelSearchParams');
        const storedResults = sessionStorage.getItem('hotelSearchResults');

        if (storedParams) {
            try {
                const params = JSON.parse(storedParams);
                setSearchParams(params);
            } catch (error) {
                console.error('Error parsing search params:', error);
            }
        }

        if (storedResults) {
            try {
                const results: HotelSearchResponse = JSON.parse(storedResults);
                setHotels(results.hotels || []);
                setTotalHotels(results.total || 0);
            } catch (error) {
                console.error('Error parsing search results:', error);
            }
        }
    }, []);

    const handleSearch = async (page = 1) => {
        if (!searchParams) return;

        setIsLoading(true);
        setCurrentPage(page);
        console.log('Current Search Params State:', searchParams); // Debug log to check state

        try {
            const apiParams = {
                destinationCode: searchParams.destinationCode || 'PAR',
                checkin: searchParams.checkIn,
                checkout: searchParams.checkOut,
                Rooms: searchParams.rooms.map(room => ({
                    Adults: room.Adults,
                    Children: room.Children,
                    childrenAges: room.childrenAges || []
                })),
                pageNo: page
            };

            console.log('Sending Search Request:', apiParams);
            const response = await searchHotels(apiParams);
            console.log('Received Search Response:', response);
            setHotels(response.hotels);
            setTotalHotels(response.total || response.hotels.length);
            sessionStorage.setItem('hotelSearchResults', JSON.stringify(response));
        } catch (error) {
            console.error("Search failed", error);
        } finally {
            setIsLoading(false);
        }
    };

    const getRoomsGuestsSummary = () => {
        if (!searchParams || !searchParams.rooms || searchParams.rooms.length === 0) {
            return '1 Room, 2 Guests';
        }

        const totalRooms = searchParams.rooms.length;
        const totalAdults = searchParams.rooms.reduce((sum, room) => sum + room.Adults, 0);
        const totalChildren = searchParams.rooms.reduce((sum, room) => sum + room.Children, 0);
        const totalGuests = totalAdults + totalChildren;

        return `${totalRooms} Room${totalRooms > 1 ? 's' : ''}, ${totalGuests} Guest${totalGuests > 1 ? 's' : ''}`;
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' });
    };

    return (
        <>
            <PackagesHeader activeService="hotels" />
            <div className="min-h-screen bg-gray-50 pb-10">
                {/* Search Header */}
                <div className="bg-[#1e1e6e] text-white p-4 py-6">
                    <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 items-end">
                        <div className="flex-grow grid grid-cols-1 md:grid-cols-4 gap-4 w-full">
                            <div className="relative">
                                <label className="text-[10px] text-gray-300 block mb-1">City, Property Name Or Location</label>
                                <input
                                    type="text"
                                    value={searchParams?.location || 'Select Location'}
                                    className="w-full bg-transparent border-b border-gray-400 pb-2 text-sm font-medium focus:outline-none"
                                    readOnly
                                />
                            </div>
                            <div className="relative">
                                <label className="text-[10px] text-gray-300 block mb-1">Check In</label>
                                <div className="flex justify-between items-center border-b border-gray-400 pb-2">
                                    <span className="text-sm font-medium">
                                        {searchParams?.checkIn ? formatDate(searchParams.checkIn) : 'Select Date'}
                                    </span>
                                    <FaCalendarAlt className="text-gray-400" />
                                </div>
                            </div>
                            <div className="relative">
                                <label className="text-[10px] text-gray-300 block mb-1">Check Out</label>
                                <div className="flex justify-between items-center border-b border-gray-400 pb-2">
                                    <span className="text-sm font-medium">
                                        {searchParams?.checkOut ? formatDate(searchParams.checkOut) : 'Select Date'}
                                    </span>
                                    <FaCalendarAlt className="text-gray-400" />
                                </div>
                            </div>
                            <div className="relative">
                                <label className="text-[10px] text-gray-300 block mb-1">Rooms & Guests</label>
                                <div className="flex justify-between items-center border-b border-gray-400 pb-2">
                                    <span className="text-sm font-medium">{getRoomsGuestsSummary()}</span>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => handleSearch(1)}
                            disabled={isLoading}
                            className="bg-white text-[#1e1e6e] px-8 py-2 rounded font-bold uppercase text-sm hover:bg-gray-100 transition-colors w-full md:w-auto overflow-hidden relative">
                            {isLoading ? 'Searching...' : 'Search'}
                        </button>

                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 py-4">
                    {/* Breadcrumb */}
                    <div className="flex items-center text-xs text-blue-500 mb-4">
                        <span className="cursor-pointer hover:underline">Home</span>
                        <FaChevronRight className="mx-2 text-gray-400" size={10} />
                        <span className="text-gray-600">
                            Hotels In {searchParams?.location || 'Selected Location'}
                        </span>
                    </div>

                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Sidebar */}
                        <div className="w-full md:w-64 flex-shrink-0">
                            <div className="mb-4 bg-white p-3 rounded shadow-sm border border-gray-100 flex items-center gap-2">
                                <input type="checkbox" className="rounded" />
                                <span className="text-sm font-medium">Show Offer Price</span>
                            </div>

                            <div className="mb-4 bg-white p-3 rounded shadow-sm border border-gray-100 flex justify-between items-center">
                                <span className="text-sm font-medium text-gray-500">Currency : ₹ INR</span>
                                <FaChevronRight className="transform rotate-90 text-gray-400" />
                            </div>

                            <HotelFilters />

                            <button className="w-full mt-4 bg-white border border-blue-200 text-blue-500 font-bold py-3 rounded shadow-sm uppercase text-sm flex justify-center items-center hover:bg-blue-50">
                                SCROLL TO TOP <span className="ml-2">↑</span>
                            </button>
                        </div>

                        {/* Main Content */}
                        <div className="flex-grow">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-md font-bold text-gray-800">
                                    Showing Properties in {searchParams?.location || 'Selected Location'}
                                </h2>
                                <div className="flex items-center gap-2">
                                    <button className="bg-white border border-gray-200 px-3 py-1.5 rounded text-xs text-gray-600 shadow-sm">
                                        Sort By : Price ( Low to High )
                                    </button>
                                </div>
                            </div>
                            <HotelList
                                hotels={hotels}
                                isLoading={isLoading}
                                currentPage={currentPage}
                                totalRecords={totalHotels}
                                onPageChange={handleSearch}
                            />
                        </div>
                    </div>
                </div>
            </div>
            <PackagesFooter />
        </>
    );
};

export default HotelSearchPage;
