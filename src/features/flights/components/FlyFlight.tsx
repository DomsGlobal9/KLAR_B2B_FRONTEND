import { Plane, ChevronRight, Globe, MapPin } from 'lucide-react';

interface FlyFlightProps {
    onViewFlights?: (type: 'domestic' | 'international') => void;
}

export default function FlyFlight({ onViewFlights }: FlyFlightProps) {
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
                    {/* Header Section */}
                    <div className="text-center lg:text-left mb-3">
                        <div className="flex items-center justify-center lg:justify-start gap-2 mb-1">
                            <Plane className="w-6 h-6 text-white" />
                            <h2
                                className="text-2xl font-bold text-white"
                                style={{ fontFamily: "'Inter', sans-serif" }}
                            >
                                Book Your Flights
                            </h2>
                        </div>
                        <p
                            className="text-white/90 text-sm max-w-md mx-auto lg:mx-0"
                            style={{ fontFamily: "'Inter', sans-serif" }}
                        >
                            Choose your trip. Find the best flights and experience the journey in comfort
                        </p>
                    </div>

                    {/* Flight Options Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto lg:mx-0">
                        {/* Domestic Flights Card */}
                        <div className="bg-white rounded-2xl p-4 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <MapPin className="w-5 h-5 text-[#D89B1D]" />
                                        <h3
                                            className="text-lg font-bold text-[#1A1F4D]"
                                            style={{ fontFamily: "'Inter', sans-serif" }}
                                        >
                                            Domestic
                                        </h3>
                                    </div>
                                    <p
                                        className="text-gray-500 text-sm mb-2"
                                        style={{ fontFamily: "'Inter', sans-serif" }}
                                    >
                                        Explore top destinations across the country.
                                    </p>
                                    <button
                                        onClick={() => onViewFlights?.('domestic')}
                                        className="inline-flex items-center gap-1 text-[#D89B1D] font-semibold hover:gap-2 transition-all duration-300"
                                        style={{ fontFamily: "'Inter', sans-serif" }}
                                    >
                                        View Flights
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                                <div className="bg-[#F5F3F0] rounded-full p-2.5">
                                    <Plane className="w-5 h-5 text-[#1A1F4D] transform rotate-45" />
                                </div>
                            </div>
                        </div>

                        {/* International Flights Card */}
                        <div className="bg-white rounded-2xl p-4 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Globe className="w-5 h-5 text-[#D89B1D]" />
                                        <h3
                                            className="text-lg font-bold text-[#1A1F4D]"
                                            style={{ fontFamily: "'Inter', sans-serif" }}
                                        >
                                            International
                                        </h3>
                                    </div>
                                    <p
                                        className="text-gray-500 text-sm mb-2"
                                        style={{ fontFamily: "'Inter', sans-serif" }}
                                    >
                                        Fly to your favorite international destinations with ease.
                                    </p>
                                    <button
                                        onClick={() => onViewFlights?.('international')}
                                        className="inline-flex items-center gap-1 text-[#D89B1D] font-semibold hover:gap-2 transition-all duration-300"
                                        style={{ fontFamily: "'Inter', sans-serif" }}
                                    >
                                        View Flights
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                                <div className="bg-[#F5F3F0] rounded-full p-2.5">
                                    <Globe className="w-5 h-5 text-[#1A1F4D]" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Image - Full height */}
                <div className="flex-1 w-full flex items-stretch">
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