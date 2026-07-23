import React from 'react';

const features = [
    {
        title: 'Best Price Guarantee',
        description: 'Never overpay for your journey. We compare thousands of travel options to bring you the best available prices.',
    },
    {
        title: '24/7 Expert Support',
        description: 'Travel confidently with dedicated assistance available anytime, anywhere around the world.',
    },
    {
        title: 'Flexible Booking',
        description: 'Plans change. Modify or cancel your bookings easily with flexible travel options.',
    },
    {
        title: 'Secure Payments',
        description: 'Enjoy worry-free transactions protected by advanced encryption and globally trusted payment gateways.',
    },
];

const stats = [
    { number: '50K+', label: 'Happy Travelers' },
    { number: '120+', label: 'Countries Covered' },
    { number: '4.9★', label: 'Average Rating' },
    { number: '24/7', label: 'Support' },
];

export default function WhyTravelWithKlar() {
    return (
        <div className="w-full py-12 md:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-transparent">
            <div className="max-w-7xl mx-auto">
                {/* Capsule Badge - Why Travel With Klar */}
                <div className="flex items-center justify-center gap-4 mb-3">
                    <div className="h-px w-12 bg-[#2563EB]/30"></div>
                    <div className="bg-[#2563EB]/10 border border-[#2563EB]/30 rounded-full px-6 py-1.5">
                        <p
                            className="text-[#2563EB] uppercase whitespace-nowrap"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                fontWeight: 600,
                                fontSize: "14px",
                                lineHeight: "20px",
                                letterSpacing: "0px",
                                textAlign: "center",
                                verticalAlign: "middle"
                            }}
                        >
                            Why Travel With Klar
                        </p>
                    </div>
                    <div className="h-px w-12 bg-[#2563EB]/30"></div>
                </div>

                {/* Header Section */}
                <div className="text-center mb-10 md:mb-14">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-3 md:mb-4" style={{ color: '#7F0909' }}>
                        Premium travel experiences
                        <br />
                        backed by <span className="text-[#7F0909]">trust</span>
                    </h2>
                    <p
                        className="text-gray-600 max-w-2xl mx-auto"
                        style={{
                            fontFamily: "'Playfair Display', serif",
                            fontWeight: 400,
                            fontSize: "20px",
                            lineHeight: "28px",
                            letterSpacing: "0px",
                            textAlign: "center",
                            verticalAlign: "middle"
                        }}
                    >
                        We're committed to making every journey simple, safe, and unforgettable.
                    </p>
                </div>

                {/* Features Grid - 4 columns on large screens */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-12 md:mb-16">
                    {features.map((feature, index) => (
                        <div
                            key={index}
                            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 md:p-8 transition-all duration-300 border border-gray-500 hover:border-[#2563EB]/30"
                        >
                            <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-800 mb-2">
                                {feature.title}
                            </h3>
                            <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Stats Section - with glass effect */}
                {/* Stats Section - Increased width */}
                <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 md:p-8 shadow-lg border border-white/30 max-w-5xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                        {stats.map((stat, index) => (
                            <div
                                key={index}
                                className="text-center relative"
                            >
                                <div className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-1" style={{ color: '#1F2357' }}>
                                    {stat.number}
                                </div>
                                <div className="text-gray-600 text-xs sm:text-sm md:text-base">
                                    {stat.label}
                                </div>
                                {index < stats.length - 1 && (
                                    <div className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 w-px h-12 bg-gray-300"></div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}