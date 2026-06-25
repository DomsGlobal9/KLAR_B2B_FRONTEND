import React from 'react';
import DestinationCard from '../DashboardPage/DestinationCard';

// Sample image - replace with your actual images
import AlpineImage from '../../../../public/images/Alpine.png';
import AzureImage from '../../../../public/images/Azure.png';
import Overwater from '../../../../public/images/Overwater.png';
import Infinite from '../../../../public/images/Infinite.png';


const DestinationsPage: React.FC = () => {
    const destinations = [
        {
            id: 1,
            rating: 4.9,
            title: 'Alpine Sanctuary',
            location: 'Zermatt, Switzerland',
            image: AlpineImage,
        },
        {
            id: 2,
            rating: 4.8,
            title: 'Azure Retreat',
            location: 'North Atoll, Maldives',
            image: AzureImage,
        },
    ];

    const destinations2 = [
        {
            id: 3,
            rating: 4.9,
            title: 'Private Overwater Villa',
            location: 'Maldives',
            image: Overwater,
            reviews: 'Entire villa • 342 reviews',
            price: '₹ 850 / night',
        },
        {
            id: 4,
            rating: 4.8,
            title: 'Azure Retreat',
            location: 'Bali, Indonesia',
            image: Infinite,
            reviews: 'Luxury suite • 289 reviews',
            price: '₹ 420/night',
        },
    ];

    const handleCardClick = (id: number) => {
        console.log('Clicked destination:', id);
        // Navigate to destination details
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <h2 className="text-2xl font-bold mb-6">Recommended for you</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {destinations.map((dest) => (
                    <DestinationCard
                        key={dest.id}
                        rating={dest.rating}
                        title={dest.title}
                        location={dest.location}
                        image={dest.image}
                        onClick={() => handleCardClick(dest.id)}
                    />
                ))}
            </div>
            <h2 className="text-2xl font-bold mb-6 mt-4 text-center">Premium Stays</h2>
            <p
                className="text-center"
                style={{
                    fontFamily: 'Inter',
                    fontWeight: 400,
                    fontStyle: 'normal',
                    fontSize: '14px',
                    lineHeight: '20px',
                    letterSpacing: '0px',
                    verticalAlign: 'middle',
                    color: '#1E255E',
                }}
            >
                Indulge in premium stays handpicked by travel experts
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {destinations2.map((dest) => (
                    <DestinationCard
                        key={dest.id}
                        rating={dest.rating}
                        title={dest.title}
                        location={dest.location}
                        image={dest.image}
                        price={dest.price}
                        reviews={dest.reviews}
                        onClick={() => handleCardClick(dest.id)}
                    />
                ))}
            </div>
            <div className="mt-8 flex justify-center">
                <button
                    className="text-white font-medium text-sm flex items-center gap-1 hover:opacity-80 transition px-6 py-2.5 rounded-lg"
                    style={{ backgroundColor: '#46191A' }}
                    onClick={() => console.log('View all properties')}
                >
                    View All Properties
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-4 h-4"
                    >
                        <path d="M5 12h14" />
                        <path d="M12 5l7 7-7 7" />
                    </svg>
                </button>
            </div>
            <h2 className="text-2xl font-bold mb-6 mt-4 text-center">Why Choose Klar</h2>
            <p
                className="text-center"
                style={{
                    fontFamily: 'Inter',
                    fontWeight: 400,
                    fontStyle: 'normal',
                    fontSize: '14px',
                    lineHeight: '20px',
                    letterSpacing: '0px',
                    verticalAlign: 'middle',
                    color: '#1E255E',
                }}
            >
                Thoughtfully curated experiences unmatched
                luxury complete peace of mind
            </p>
        </div>
    );
};

export default DestinationsPage;