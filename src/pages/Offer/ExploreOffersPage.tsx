import React from 'react';
import { useNavigate } from 'react-router-dom';
import Flights_Offer from '../../../public/images/Flights_offer.png';
import Hotels_Offer from '../../../public/images/Hotel_Offer.png';
import Cabs_Offer from '../../../public/images/Cabs_offer.png';
import Klar from '../../../public/logo/klarLogo.png';

interface Offer {
    id: number;
    title: string;
    description: string;
    badge: string;
    image: string;
    bgColor: string;
    tag?: string;
}

const ExploreOffersPage: React.FC = () => {
    const navigate = useNavigate();

    const offers: Offer[] = [
        {
            id: 1,
            title: "Take Off to Great Savings",
            description: "Exclusive deals on dedicated air transportation flights",
            badge: "PICKET",
            image: Flights_Offer,
            bgColor: "bg-blue-900"
        },
        {
            id: 2,
            title: "Stay More, Pay Less",
            description: "Premium stays, exclusive offers, luxurious amenities",
            badge: "RENT",
            image: Hotels_Offer,
            bgColor: "bg-indigo-900",
            tag: "CARE"
        },
        {
            id: 3,
            title: "Reliable Rides, Better Deals",
            description: "Appropriate for city, city, and vacation cars and trailers",
            badge: "CARRY",
            image: Cabs_Offer,
            bgColor: "bg-gray-900"
        }
    ];

    const handleCardClick = () => {
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-white">

            <div className="flex justify-center pt-6 sm:pt-8">
                <img
                    src= {Klar}
                    alt="Logo"
                    className="h-8 sm:h-10 md:h-12 w-auto object-contain"
                />
            </div>
            {/* Header Section - Responsive */}
            <div className="text-center pt-12 sm:pt-16 pb-6 sm:pb-8 px-4 mt-6">
                <h1
                    className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2 -ml-220"
                    style={{ fontFamily: "'Playfair Display', serif", color: '#0F172A' }}
                >
                    Explore Offers
                </h1>
                <p className="text-gray-500 text-sm sm:text-base px-4 -ml-220">
                    Handpicked offers for your next journey
                </p>
            </div>

            {/* Three Cards - Responsive Images */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16">
                <div className="flex flex-col gap-4 sm:gap-6">
                    {offers.map((offer, index) => (
                        <div
                            key={offer.id}
                            onClick={handleCardClick}
                            className="rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 w-full cursor-pointer transform hover:scale-[1.02] active:scale-[0.98]"
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    handleCardClick();
                                }
                            }}
                        >
                            {/* Responsive image container */}
                            <div className={`
                                relative overflow-hidden bg-gray-100
                                ${index === 0 ? 'h-64 sm:h-80 md:h-96' : 'h-56 sm:h-64 md:h-80'}
                            `}>
                                <img
                                    src={offer.image}
                                    alt={offer.title}
                                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer Links - Responsive */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
                <div className="flex flex-col sm:flex-row justify-center sm:justify-start space-y-3 sm:space-y-0 sm:space-x-6 text-center sm:text-left">
                    <a
                        href="#"
                        className="text-gray-500 hover:text-gray-700 text-sm transition-colors"
                    >
                        About Us
                    </a>
                    <a
                        href="#"
                        className="text-gray-500 hover:text-gray-700 text-sm transition-colors"
                    >
                        Contact Us
                    </a>
                    <a
                        href="#"
                        className="text-gray-500 hover:text-gray-700 text-sm transition-colors"
                    >
                        Find Us
                    </a>
                </div>
            </div>

            {/* Start Planning Button - Responsive */}
            <div className="text-center pb-12 sm:pb-16 px-4">
                <button
                    onClick={() => navigate('/')}
                    className="px-6 sm:px-8 py-2.5 sm:py-3 rounded-full text-white text-xs sm:text-sm font-semibold hover:opacity-90 hover:scale-105 transition-all duration-300 transform cursor-pointer"
                    style={{ backgroundColor: '#1A1F4D', fontFamily: "'Inter', sans-serif" }}
                >
                    Start Planning
                </button>
            </div>
        </div>
    );
};

export default ExploreOffersPage;