import { ArrowRight } from 'lucide-react';

interface PopularDestinationsProps {
    onViewAll?: () => void;
}

export default function PopularDestinations({ onViewAll }: PopularDestinationsProps) {
    const destinations = [
        {
            id: 1,
            name: 'Taj Mahal',
            state: 'U T T A R  P R A D E S H',
            properties: 4688,
            image: '/images/Tajmahal.png',
        },
        {
            id: 2,
            name: 'Mumbai',
            state: 'M A H A R A S H T R A',
            properties: 1766,
            image: '/images/Mumbai.png',
        },
        {
            id: 3,
            name: 'Goa',
            state: 'G O A',
            properties: 4728,
            image: '/images/Goa.png',
        },
        {
            id: 4,
            name: 'Chennai',
            state: 'T A M I L  N A D U',
            properties: 1401,
            image: '/images/Chennai.png',
        },
    ];

    return (
        <div className="w-full max-w-7xl mx-auto px-4 py-8">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row items-center justify-between mb-6">
                <h2
                    className="text-2xl md:text-3xl font-bold text-[#9A0707]"
                    style={{
                        fontFamily: "'Playfair Display', serif",
                        fontWeight: 500,
                        fontSize: '32px',
                        lineHeight: '100%',
                        letterSpacing: '-1px',
                    }}
                >
                    Popular Destinations
                </h2>
                <button
                    onClick={onViewAll}
                    className="flex items-center gap-1 text-[#D89B1D] font-semibold hover:gap-2 transition-all duration-300 mt-2 sm:mt-0"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                >
                    View All
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>

            {/* Destinations Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {destinations.map((destination) => (
                    <div
                        key={destination.id}
                        className="group relative rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
                    >
                        {/* Background Image */}
                        <div
                            className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 group-hover:scale-110 transition-transform duration-500"
                            style={{
                                backgroundImage: `url(${destination.image})`,
                            }}
                        />

                        {/* Gradient Overlay for better text readability */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                        {/* Content */}
                        <div className="relative z-10 p-5 min-h-[220px] flex flex-col justify-end">
                            {/* Destination Info */}
                            <div>
                                <h3
                                    className="text-2xl font-bold text-white drop-shadow-lg"
                                    style={{ fontFamily: "'Inter', sans-serif" }}
                                >
                                    {destination.name}
                                </h3>
                                <p
                                    className="text-white/80 text-sm drop-shadow-lg mb-2"
                                    style={{ fontFamily: "'Inter', sans-serif" }}
                                >
                                    {destination.state}
                                </p>

                                {/* Property Count - White background */}
                                <div className="inline-flex items-center gap-1 bg-white rounded-full px-3 py-1 shadow-lg">
                                    <span className="text-xs font-bold text-[#1A1F4D]">
                                        {destination.properties.toLocaleString()} Properties
                                    </span>
                                    <ArrowRight className="w-3 h-3 text-[#D89B1D]" />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}