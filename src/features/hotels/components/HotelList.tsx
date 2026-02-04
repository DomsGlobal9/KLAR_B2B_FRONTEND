import React from 'react';
import HotelCard from './HotelCard';

const MOCK_HOTELS = [
    {
        id: '1',
        name: 'Sheraton Oman Hotel',
        location: 'Ruwi, Muscat',
        distance: '4.2 km from city center',
        rating: 5,
        reviews: 1028,
        reviewScore: '8.8',
        reviewLabel: 'Excellent',
        price: 6850,
        originalPrice: 8550,
        discount: '20% off',
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop',
        tags: ['Pool', 'Spa', 'Gym'],
        features: ['Fully refundable', 'Reserve now, pay later', 'No credit card fees'],
        badges: ['VIP Access']
    },
    {
        id: '2',
        name: 'W Muscat',
        location: 'Shatti Al Qurum, Muscat',
        distance: '8.5 km from city center',
        rating: 5,
        reviews: 856,
        reviewScore: '9.2',
        reviewLabel: 'Wonderful',
        price: 18200,
        originalPrice: 20000,
        discount: '15% off',
        image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&h=600&fit=crop',
        tags: ['Beachfront', 'Pool', 'Spa'],
        features: ['Breakfast included', 'Free cancellation'],
        badges: []
    },
    {
        id: '3',
        name: 'Kempinski Hotel Muscat',
        location: 'Al Mouj, Muscat',
        distance: '12.0 km from city center',
        rating: 5,
        reviews: 1540,
        reviewScore: '9.6',
        reviewLabel: 'Exceptional',
        price: 24500,
        originalPrice: 28000,
        discount: '15% off',
        image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&h=600&fit=crop',
        tags: ['Luxury', 'Beach', 'Golf'],
        features: ['Reserve now, pay later', 'Free cancellation'],
        badges: []
    },
    {
        id: '4',
        name: 'Grand Millennium Muscat',
        location: 'Al Khuwair, Muscat',
        distance: '2.5 km from city center',
        rating: 5,
        reviews: 2100,
        reviewScore: '9.0',
        reviewLabel: 'Wonderful',
        price: 11500,
        originalPrice: 13000,
        discount: '10% off',
        image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&h=600&fit=crop',
        tags: ['Mall access', 'Pool', 'Spa'],
        features: ['Member discount available', 'Free cancellation'],
        badges: []
    },
    {
        id: '5',
        name: 'Centara Muscat Hotel Oman',
        location: 'Shatti Al Qurum, Muscat',
        distance: '8.5 km from city center',
        rating: 5,
        reviews: 850,
        reviewScore: '9.2',
        reviewLabel: 'Wonderful',
        price: 18200,
        originalPrice: 22000,
        discount: '15% off',
        image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop',
        tags: ['Beachfront', 'Pool', 'Spa'],
        features: ['Breakfast included', 'Free cancellation'],
        badges: []
    },
    {
        id: '6',
        name: 'Royal Tulip Muscat',
        location: 'Shatti Al Qurum, Muscat',
        distance: '8.5 km from city center',
        rating: 5,
        reviews: 850,
        reviewScore: '9.2',
        reviewLabel: 'Wonderful',
        price: 18200,
        originalPrice: 22000,
        discount: '10% off',
        image: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800&h=600&fit=crop',
        tags: ['Beachfront', 'Pool', 'Spa'],
        features: ['Breakfast included', 'Free cancellation'],
        badges: []
    }
];

const HotelList = () => {
    return (
        <div className="w-full">
            {MOCK_HOTELS.map((hotel) => (
                <HotelCard key={hotel.id} {...hotel} />
            ))}

            {/* Pagination Placeholder */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex justify-end items-center gap-4 text-sm text-gray-500 mt-4">
                <span>Items per page: </span>
                <select className="border border-gray-300 rounded px-2 py-1">
                    <option>10</option>
                </select>
                <span>0 of 0</span>
                <div className="flex gap-2">
                    <button disabled className="text-gray-300">|&lt;</button>
                    <button disabled className="text-gray-300">&lt;</button>
                    <button disabled className="text-gray-300">&gt;</button>
                    <button disabled className="text-gray-300">&gt;|</button>
                </div>
            </div>
        </div>
    );
};

export default HotelList;
