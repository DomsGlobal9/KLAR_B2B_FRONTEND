import React from 'react';
import {
    FaStar, FaMapMarkerAlt, FaWifi, FaParking, FaClock,
    FaSwimmingPool, FaUtensils, FaTv, FaCamera, FaCalendarAlt,
    FaChevronRight
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';

interface RoomCardProps {
    title: string;
    price: string;
    image: string;
    features: string[];
    oldPrice?: string;
    savePercent?: string;
}

const RoomCard: React.FC<RoomCardProps> = ({ title, price, image, features, oldPrice, savePercent }) => {
    const navigate = useNavigate();

    const handleSelect = () => {
        navigate('/hotels/review-booking', {
            state: {
                hotelName: 'Marina Bay Sands',
                roomType: title,
                price: price,
                image: image
            }
        });
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
            <div className="relative h-48">
                <img src={image} alt={title} className="w-full h-full object-cover" />
                <div className="absolute top-2 right-2 text-white bg-black/20 p-1.5 rounded-full backdrop-blur-sm">
                    <FaCamera size={14} />
                </div>
            </div>
            <div className="p-4">
                <h3 className="font-bold text-lg text-gray-800 mb-2">{title}</h3>
                <div className="space-y-1.5 mb-5 h-24 overflow-hidden">
                    {features.map((feature, i) => (
                        <div key={i} className="flex items-start text-xs text-gray-500">
                            <span className="text-green-500 mr-2 font-bold">✓</span> {feature}
                        </div>
                    ))}
                </div>

                <div className="flex justify-between items-end border-t border-gray-100 pt-4">
                    <div>
                        {oldPrice && <p className="text-gray-400 text-[10px] line-through">€{oldPrice}</p>}
                        {savePercent && <span className="text-red-500 text-[10px] bg-red-50 px-1.5 py-0.5 rounded font-medium">{savePercent}</span>}
                    </div>
                    <div className="text-right">
                        <div className="flex items-center justify-end">
                            <span className="text-2xl font-bold text-gray-900">€{price}</span>
                        </div>
                        <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">per night</p>
                    </div>
                </div>
                <button
                    onClick={handleSelect}
                    className="w-full bg-[#E81919] text-white font-bold py-2.5 rounded mt-4 text-sm hover:bg-red-700 transition-colors uppercase tracking-wide"
                >
                    Select
                </button>
            </div>
        </div>
    );
}

const HotelDetailPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-white flex flex-col">
            <PackagesHeader activeService="hotels" />

            {/* Search Sub-Header */}
            <div className="bg-[#1e1e6e] text-white p-3 py-4 shadow-inner">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-6 items-end">
                    <div className="flex-grow grid grid-cols-1 md:grid-cols-4 gap-6 w-full">
                        <div className="relative group">
                            <label className="text-[10px] text-gray-400 block mb-1 font-medium transition-colors group-hover:text-white">City, Property Name Or Location</label>
                            <input type="text" value="Muscat, Muscat Governorate, Oman" className="w-full bg-transparent border-b border-gray-600 pb-2 text-sm font-semibold focus:outline-none focus:border-white transition-colors cursor-default" readOnly />
                        </div>
                        <div className="relative group">
                            <label className="text-[10px] text-gray-400 block mb-1 font-medium transition-colors group-hover:text-white">Check In</label>
                            <div className="flex justify-between items-center border-b border-gray-600 pb-2 transition-colors group-hover:border-white">
                                <span className="text-sm font-semibold">02 Dec 25</span>
                                <FaCalendarAlt className="text-gray-400 group-hover:text-white" />
                            </div>
                        </div>
                        <div className="relative group">
                            <label className="text-[10px] text-gray-400 block mb-1 font-medium transition-colors group-hover:text-white">Check Out</label>
                            <div className="flex justify-between items-center border-b border-gray-600 pb-2 transition-colors group-hover:border-white">
                                <span className="text-sm font-semibold">03 Dec 25</span>
                                <FaCalendarAlt className="text-gray-400 group-hover:text-white" />
                            </div>
                        </div>
                        <div className="relative group">
                            <label className="text-[10px] text-gray-400 block mb-1 font-medium transition-colors group-hover:text-white">Rooms & Guests</label>
                            <div className="flex justify-between items-center border-b border-gray-600 pb-2 transition-colors group-hover:border-white">
                                <span className="text-sm font-semibold">1 Room, 2 Guests</span>
                            </div>
                        </div>
                    </div>
                    <button className="bg-white text-[#1e1e6e] px-10 py-2 rounded font-bold uppercase text-[12px] hover:bg-gray-100 transition-all shadow-md active:scale-95 w-full md:w-auto">
                        Search
                    </button>
                </div>
            </div>

            <main className="flex-grow">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    {/* Breadcrumb */}
                    <div className="flex items-center text-[11px] text-[#4b4be0] mb-5 font-bold uppercase tracking-wider">
                        <span className="cursor-pointer hover:underline flex items-center gap-1" onClick={() => navigate('/dashboard')}>Home</span>
                        <FaChevronRight className="mx-2 text-gray-300" size={8} />
                        <span className="cursor-pointer hover:underline" onClick={() => navigate('/hotels/search')}>Hotels In Muscat</span>
                        <FaChevronRight className="mx-2 text-gray-300" size={8} />
                        <span className="text-gray-500">Savoy Inn Hotel</span>
                    </div>

                    {/* Hotel Identity */}
                    <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-1">
                                Savoy Inn Hotel
                                <div className="flex text-[#FFC107] text-[12px]">
                                    <FaStar /><FaStar /><FaStar /><FaStar className="text-gray-200" />
                                </div>
                                <span className="bg-[#f0f0f0] text-[#666] text-[11px] px-1.5 py-0.5 rounded-sm font-bold ml-1">4.5</span>
                            </h1>
                            <div className="flex items-center text-[13px] text-gray-500 font-medium">
                                <FaMapMarkerAlt className="text-[#E81919] mr-2" />
                                <span className="mr-3">126 An Noor Street , Muscat , Oman Muscat , Oman - 101222</span>
                                <button className="text-[#E81919] hover:underline font-bold text-[11px] uppercase tracking-wider">See On Map</button>
                            </div>
                        </div>
                    </div>

                    {/* Main Layout: Gallery & Price Card */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-10">
                        {/* Gallery Section - 2/3 Width */}
                        <div className="lg:col-span-8">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 h-[350px] md:h-[450px]">
                                <div className="md:col-span-2 h-full overflow-hidden rounded-l-lg shadow-sm">
                                    <img
                                        src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
                                        alt="Main"
                                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                                    />
                                </div>
                                <div className="grid grid-rows-2 gap-2 h-full">
                                    <div className="overflow-hidden rounded-tr-lg shadow-sm h-full">
                                        <img
                                            src="https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?auto=format&fit=crop&w=800&q=80"
                                            alt="Pool"
                                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                                        />
                                    </div>
                                    <div className="relative overflow-hidden rounded-br-lg shadow-sm h-full">
                                        <img
                                            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80"
                                            alt="Lobby"
                                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                                        />
                                        <button className="absolute bottom-5 right-5 bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-md text-[11px] font-bold flex items-center gap-2 hover:bg-black/80 transition-all border border-white/20 shadow-xl">
                                            <FaCamera size={14} /> 20 Photos
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Sticky Price Summary - 1/3 Width */}
                        <div className="lg:col-span-4 h-full">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col justify-between h-full hover:shadow-md transition-shadow">
                                <div>
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-bold text-gray-900 text-lg">Twin Room</h3>
                                    </div>
                                    <p className="text-sm text-gray-500 mb-4 font-medium">Fits 2 Adult - 0 Child</p>

                                    <div className="space-y-3 mb-6">
                                        <div className="flex items-center text-xs text-gray-600 gap-2 font-medium">
                                            <FaParking className="text-gray-400" />
                                            <span>Parking Express check - In , Free WiFi , Room Only</span>
                                        </div>
                                        <div className="flex items-center text-xs text-red-500 font-bold gap-2">
                                            <span className="w-5 h-5 flex items-center justify-center bg-red-50 rounded-full text-[10px]">✕</span>
                                            <span>Non Refundable</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-auto pt-6 border-t border-gray-50">
                                    <div className="mb-4">
                                        <p className="text-[10px] text-gray-400 font-bold uppercase mb-1 tracking-wider">Per Room / Night :</p>
                                        <p className="text-xl font-bold text-gray-900">INR 2096 + INR 485 taxes & fees</p>
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        <button
                                            onClick={() => navigate('/hotels/review-booking', {
                                                state: {
                                                    hotelName: 'Savoy Inn Hotel',
                                                    roomType: 'Twin Room',
                                                    price: '2096',
                                                    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=200&q=80'
                                                }
                                            })}
                                            className="w-full bg-[#1e1e6e] text-white font-bold py-3 rounded-lg text-sm hover:bg-blue-900 transition-all shadow-lg active:scale-[0.98]"
                                        >
                                            BOOK NOW
                                        </button>
                                        <button className="text-blue-600 text-[11px] font-bold hover:underline py-1 text-center" onClick={() => document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' })}>
                                            1 More Options
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Popular Facilities Section */}
                    <div className="mb-12 border-t border-gray-100 pt-10">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-1.5 h-8 bg-[#FFC107] rounded-full"></div>
                            <h2 className="text-xl font-bold text-gray-800">Popular Facilities</h2>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-10 max-w-4xl">
                            {[
                                { icon: <FaClock className="text-gray-400" />, label: 'Power Backup' },
                                { icon: <FaSwimmingPool className="text-gray-400" />, label: 'Geyser/Water Heater' },
                                { icon: <FaUtensils className="text-gray-400" />, label: 'Restaurant' },
                                { icon: <FaClock className="text-gray-400" />, label: '24-hour Room Service' },
                                { icon: <FaCamera className="text-gray-400" />, label: 'CCTV' },
                                { icon: <FaTv className="text-gray-400" />, label: 'TV' },
                                { icon: <FaWifi className="text-gray-400" />, label: 'Internet Services' },
                                { icon: <FaParking className="text-gray-400" />, label: 'Luggage Assistance' },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-4 group cursor-default">
                                    <div className="p-3 bg-gray-50 rounded-xl group-hover:bg-blue-50 transition-colors duration-300 border border-gray-100">
                                        {item.icon}
                                    </div>
                                    <span className="text-xs font-bold text-gray-600 group-hover:text-gray-900 transition-colors uppercase tracking-tight">{item.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Description Section */}
                    <div className="mb-16 border-t border-gray-100 pt-10">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-1.5 h-8 bg-[#FFC107] rounded-full"></div>
                            <h2 className="text-xl font-bold text-gray-800">Description</h2>
                        </div>
                        <div className="max-w-4xl">
                            <p className="text-[13px] leading-[1.8] text-gray-600 font-medium">
                                Savoy Inn Hotel offers top-notch services and amenities, ensuring guests experience utmost comfort. Share your photos and respond to emails at your convenience, thanks to the free Wi-Fi internet access offered by hotel. Should you require transportation to or from the airport, hotel is able to organize it prior to your arrival date. Visitors can take advantage of complimentary parking directly at the hotel. Reception services such as express check-in or check-out and luggage storage are available to accommodate your requirements. Traveling with minimal baggage is achievable at Savoy Inn Hotel...
                                <button className="text-blue-600 font-bold ml-2 hover:underline">View More</button>
                            </p>
                        </div>
                    </div>

                    {/* Available Rooms Section */}
                    <div className="mb-20" id="rooms">
                        <div className="bg-[#EBF3FF] p-4 rounded-lg flex flex-wrap gap-4 justify-between items-center mb-10">
                            <div className="flex gap-3 flex-wrap">
                                {['Parking', 'Express Check in', 'Free Wifi', 'Room Only'].map(tag => (
                                    <span key={tag} className="bg-white px-5 py-2 rounded-md text-[11px] font-bold text-gray-600 border border-blue-100 shadow-sm">{tag}</span>
                                ))}
                            </div>
                            <div className="flex items-center gap-3 bg-white px-5 py-2 rounded-md border border-blue-100 shadow-sm cursor-pointer hover:border-blue-300">
                                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Room Type : </span>
                                <span className="text-[11px] font-bold text-gray-900 uppercase">All Rooms</span>
                                <FaChevronRight size={8} className="rotate-90 text-gray-400" />
                            </div>
                        </div>

                        <h2 className="text-2xl font-bold text-gray-900 mb-8">Available Rooms</h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            <RoomCard
                                title="Standard Room"
                                price="95"
                                oldPrice="100"
                                savePercent="Save 5%"
                                image="https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80"
                                features={['Breakfast included', 'Free cancellation until 18:00', 'Free Wi-Fi', 'Double bed']}
                            />
                            <RoomCard
                                title="Superior Room"
                                price="135"
                                oldPrice="158"
                                savePercent="Save 12%"
                                image="https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80"
                                features={['Breakfast included', 'Free cancellation', 'City view', 'Coffee machine', 'King size bed']}
                            />
                            <RoomCard
                                title="Business Suite"
                                price="175"
                                oldPrice="205"
                                savePercent="Save 16%"
                                image="https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80"
                                features={['Breakfast included', 'Lounge access', 'Work desk', 'Separate living area', 'High floor']}
                            />
                        </div>
                    </div>

                    {/* Map Section */}
                    <div className="mb-10 pt-10 border-t border-gray-100">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-1.5 h-8 bg-[#FFC107] rounded-full"></div>
                            <h2 className="text-xl font-bold text-gray-800 uppercase tracking-wider">Location</h2>
                        </div>
                        <div className="w-full h-[450px] bg-gray-200 rounded-3xl overflow-hidden relative shadow-lg group">
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d117032.53123512253!2d58.309068066224384!3d23.5855013066113!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e91ff795b871639%3A0xc3434680879deec5!2sMuscat%2C%20Oman!5e0!3m2!1sen!2som!4v1707019183984!5m2!1sen!2som"
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            ></iframe>
                            <div className="absolute bottom-10 left-10 bg-white p-6 rounded-2xl shadow-2xl border border-gray-50 flex flex-col gap-3 max-w-sm">
                                <div className="flex items-center gap-3 border-b border-gray-50 pb-3">
                                    <div className="bg-red-50 p-2 rounded-lg">
                                        <FaMapMarkerAlt className="text-red-500" size={18} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900 text-sm">Savoy Inn Hotel</p>
                                        <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest">Muscat, Oman</p>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[11px] font-bold text-gray-600">23°35'16.4"N 58°22'19.3"E</p>
                                    <p className="text-[11px] text-gray-400 font-medium">H9QC+4RR Muscat, Oman</p>
                                </div>
                                <button className="w-full bg-[#1e1e6e] text-white text-[11px] font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-900 transition-all uppercase tracking-widest mt-2">
                                    View on Map
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <PackagesFooter />
        </div>
    );
};

export default HotelDetailPage;
