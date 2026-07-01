import { Plane, ChevronRight, Globe, MapPin, Star, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface FlyFlightProps {
    onViewFlights?: (type: 'domestic' | 'international') => void;
}

export default function FlyFlight({ onViewFlights }: FlyFlightProps) {
    const navigate = useNavigate();
    return (
        <div
            className="w-full max-w-7xl mx-auto px-4 py-0 -mt-18"
            style={{
                backgroundColor: '#1595B8',
                border: '1px solid #1595B8',
            }}
        >
            {/* Main Container - Flex layout with image on right */}
            <div className="flex flex-col lg:flex-row items-stretch gap-4 lg:gap-6">

                {/* Left Side - Content */}
                <div className="flex-1 w-full flex flex-col justify-center">

                    {/* Single Card Container - Height matches image */}
                    <div className="bg-white p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300 h-full max-w-lg mx-auto flex flex-col justify-center">

                        {/* Header Section - Left Aligned */}
                        <div className="mb-6">
                            <div className="flex items-center gap-3 mb-2">
                                <img
                                    src="/logo/StarBrown.png"
                                    alt="Ninja Logo"
                                    className="w-8 h-6 object-contain"
                                    style={{ color: '#9A0707' }}
                                />
                                <h2
                                    style={{
                                        fontFamily: "'Playfair Display', serif",
                                        fontWeight: 500,
                                        fontSize: '32px',
                                        lineHeight: '100%',
                                        letterSpacing: '-1px',
                                        color: '#9A0707'
                                    }}
                                >
                                    Book Your Flights
                                </h2>
                            </div>
                            <p
                                className="text-gray-500 text-base"
                                style={{ fontFamily: "'Inter', sans-serif" }}
                            >
                                Choose your trip. Find the best flights and experience the journey in comfort
                            </p>
                        </div>

                        {/* Flight Options - Left Aligned */}
                        <div className="flex flex-col gap-4 w-full">
                            {/* Domestic Flights */}
                            <div className="flex items-center justify-between p-5 border-b-2 border-[#D89B1D] hover:border-b-4 transition-all duration-300">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <MapPin className="w-5 h-5 text-[#D89B1D]" />
                                        <h3
                                            className="text-lg font-bold text-[#1A1F4D]"
                                            style={{ fontFamily: "'Inter', sans-serif" }}
                                        >
                                            Domestic
                                        </h3>
                                    </div>
                                    <p
                                        className="text-gray-500 text-sm"
                                        style={{ fontFamily: "'Inter', sans-serif" }}
                                    >
                                        Explore top destinations across the country.
                                    </p>
                                </div>
                                <button
                                    onClick={() => window.location.href = '/'}
                                    className="inline-flex items-center gap-1 text-[#D89B1D] font-semibold hover:gap-2 transition-all duration-300 whitespace-nowrap ml-4"
                                    style={{ fontFamily: "'Inter', sans-serif" }}
                                >
                                    View Flights
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>

                            {/* International Flights */}
                            <div className="flex items-center justify-between p-5 border-b-2 border-[#D89B1D] hover:border-b-4 transition-all duration-300">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <Globe className="w-5 h-5 text-[#D89B1D]" />
                                        <h3
                                            className="text-lg font-bold text-[#1A1F4D]"
                                            style={{ fontFamily: "'Inter', sans-serif" }}
                                        >
                                            International
                                        </h3>
                                    </div>
                                    <p
                                        className="text-gray-500 text-sm"
                                        style={{ fontFamily: "'Inter', sans-serif" }}
                                    >
                                        Fly to your favorite international destinations with ease.
                                    </p>
                                </div>
                                <button
                                    onClick={() => window.location.href = '/'}
                                    className="inline-flex items-center gap-1 text-[#D89B1D] font-semibold hover:gap-2 transition-all duration-300 whitespace-nowrap ml-4"
                                    style={{ fontFamily: "'Inter', sans-serif" }}
                                >
                                    View Flights
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                {/* Right Side - Image - Full height */}
                <div className="flex-1 w-full flex items-stretch max-h-[800px]">
                    <img
                        src="/images/Fly.png"
                        alt="Flight Travel"
                        className="w-full h-full object-cover rounded-2xl"
                    />
                </div>
            </div>
        </div>
    );
}